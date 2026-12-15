// verixPayload.js — turns data the app already holds into the payload verixBank.js reads.
// Pure: no React, no network, no database. App.jsx loads the rows and passes them in.
// Anything that can't be computed from the inputs is left out, and the matching chips hide.

const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const round1 = (n) => Math.round(n * 10) / 10;
const dateOf = (s) => new Date(`${s}T12:00:00`);
const addDays = (s, n) => { const d = dateOf(s); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const sundayOf = (s) => addDays(s, -dateOf(s).getDay());

/**
 * inputs:
 *  asOf            "YYYY-MM-DD" (demo anchor or today)
 *  snapshot        buildBusinessSnapshot() result (weeks[0] is the current week)
 *  pulse           { value, label } for the current week, or null
 *  pulseHistory    [{weekStart, score, label}] any order
 *  salesData       [{date, revenue}] daily totals
 *  employees       all employees incl. former: [{id,name,status}]
 *  punches         [{empId, empName, time, flags[]}] (as loaded in App)
 *  noShows         attendance_events NO_SHOW rows [{employee_id, employee_name, event_date}]
 *  weatherRows     daily_weather rows [{weather_date, condition}]
 *  priceChanges    evaluatePriceChange results [{name,date,oldPrice,newPrice,rev:{pct},tooEarly}]
 *  breakEven       {target, current} weekly sales figures, or null
 *  coverage        [{name, best:{name,shifts,shiftType}}] or null
 *  punchDate       optional (time) => local "YYYY-MM-DD" for a punch; default is the first 10 characters
 *  isOpenDay       optional (dateStr) => bool for seasonal businesses
 */
export function buildVerixPayload(i) {
  const out = { asOf: i.asOf };
  const wk0 = i.snapshot?.weeks?.[0];
  const hist = [...(i.pulseHistory || [])].sort((a, b) => String(a.weekStart).localeCompare(String(b.weekStart)));
  const thisStart = wk0?.startDate || sundayOf(i.asOf);
  const prior = [...hist].reverse().find((h) => h.weekStart < thisStart);

  if (wk0) {
    out.week = {
      start: thisStart,
      pulse: i.pulse?.value ?? null,
      label: i.pulse?.label ?? null,
      priorPulse: prior?.score ?? null,
    };
    const burn = i.snapshot.budgetBurn;
    const byDay = (wk0.dailyTotals || [])
      .filter((d) => d.revenuePerLaborHour != null)
      .map((d) => ({ day: d.day, rplh: d.revenuePerLaborHour }));
    out.labor = {
      budget: burn?.budget ?? wk0.budget ?? null,
      actual: wk0.totalEstimatedPay ?? null, // scheduled labor, same basis as Budget Burn in the app
      burnPct: burn?.pct ?? null,
      overtimeHours: round1((i.snapshot.overtimeAlerts || []).reduce((s, o) => s + Math.max(0, o.hours - 40), 0)),
      revenuePerLaborHr: wk0.revenuePerLaborHour ?? null,
      byDay,
    };
  }

  // Flags this week, per employee. Punch flags by punched time; no-shows from attendance_events.
  const nameById = {}, formerById = {};
  (i.employees || []).forEach((e) => { nameById[e.id] = e.name; formerById[e.id] = e.status === "inactive"; });
  const weekEnd = addDays(thisStart, 6);
  const inWeek = (d) => d >= thisStart && d <= weekEnd;
  const by = {};
  const row = (id, name) => (by[id] ||= { name: formerById[id] ? "Former employee" : (name || nameById[id] || "Unknown"), EARLY: 0, LATE: 0, NO_SHIFT: 0, EARLY_OUT: 0, ADJUSTMENT: 0, noShows: 0, former: !!formerById[id] });
  (i.punches || []).forEach((p) => {
    if (!p.time || !(p.flags || []).length) return;
    const d = i.punchDate ? i.punchDate(p.time) : String(p.time).slice(0, 10);
    if (!inWeek(d)) return;
    p.flags.forEach((f) => { const r = row(p.empId, p.empName); if (r[f] !== undefined) r[f]++; });
  });
  (i.noShows || []).forEach((n) => { if (inWeek(n.event_date)) row(n.employee_id, n.employee_name).noShows++; });
  const byEmployee = Object.values(by);
  out.flags = { byEmployee, noShows: byEmployee.reduce((s, e) => s + e.noShows, 0) };

  if (i.coverage) out.coverage = i.coverage;
  if (i.breakEven) out.breakEven = i.breakEven;

  // Weather: sales on that day vs the average for the same weekday.
  if (i.weatherRows?.length && i.salesData?.length) {
    const rev = {}; i.salesData.forEach((d) => { rev[d.date] = (rev[d.date] || 0) + (Number(d.revenue) || 0); });
    const dowAvg = {};
    Object.entries(rev).filter(([, v]) => v > 0).forEach(([d, v]) => { (dowAvg[dateOf(d).getDay()] ||= []).push(v); });
    const avgOf = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const open = i.isOpenDay || (() => true);
    out.weather = i.weatherRows
      .filter((w) => w.condition && rev[w.weather_date] > 0 && open(w.weather_date) && (dowAvg[dateOf(w.weather_date).getDay()] || []).length >= 4)
      .map((w) => ({ date: w.weather_date, condition: w.condition,
        salesVsNormalPct: Math.round((rev[w.weather_date] / avgOf(dowAvg[dateOf(w.weather_date).getDay()]) - 1) * 100) }));
  }

  const pc = (i.priceChanges || []).filter((c) => !c.tooEarly && c.rev?.pct != null);
  if (pc.length) out.priceChanges = pc.map((c) => ({ item: c.name, date: c.date, old: c.oldPrice, new: c.newPrice, revenueDeltaPct: Math.round(c.rev.pct) }));

  // History: one entry per saved Pulse week, sales from daily totals. Labor figures are only
  // included when the caller supplies them per week (i.weekLabor[start] = {laborPct,burnPct,rplh}).
  if (hist.length) {
    const salesByWeek = {};
    (i.salesData || []).forEach((d) => { const w = sundayOf(d.date); salesByWeek[w] = (salesByWeek[w] || 0) + (Number(d.revenue) || 0); });
    const open = i.isOpenDay;
    out.history = {
      weeks: hist.map((h) => {
        const l = i.weekLabor?.[h.weekStart] || {};
        const inSeason = open ? [0, 1, 2, 3, 4, 5, 6].some((n) => open(addDays(h.weekStart, n))) : true;
        return { start: h.weekStart, pulse: h.score, label: h.label, sales: salesByWeek[h.weekStart] != null ? Math.round(salesByWeek[h.weekStart]) : undefined,
          laborPct: l.laborPct, burnPct: l.burnPct, rplh: l.rplh, inSeason };
      }),
      noShows: (i.noShowsAll || i.noShows || []).map((n) => ({ name: formerById[n.employee_id] ? "Former employee" : (n.employee_name || nameById[n.employee_id]), date: n.event_date, former: !!formerById[n.employee_id] })),
    };
    const sameWeek = hist.find((h) => h.weekStart === addDays(thisStart, -364));
    if (sameWeek) out.history.sameWeekLastYear = { start: sameWeek.weekStart, pulse: sameWeek.score, label: sameWeek.label };
  }
  return out;
}
