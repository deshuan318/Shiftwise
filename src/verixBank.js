// verixBank.js
// Verix question bank: deterministic chips and template answers (current + historic).
// Pure functions. No API calls, no database access, no React.
//
// Input is the "payload" object from the Verix build spec, already computed by the
// app's own functions (computePulse, Labor Cost & Efficiency, flag report, weather,
// price-change attribution). Anything missing is null/undefined and the chip either
// hides or answers with what exists. Nothing here guesses.
//
//   listChips(payload)         -> [{ id, group, kind, label }]
//   answerChip(payload, id)    -> { id, group, kind, label, text, tag, used } | null
//   buildInstances(payload)    -> all of the above with text, for tests

export const GROUNDING = {
  current: "Based on this week's numbers",
  historic: "Based on your saved history",
};

// ---------- formatting helpers ----------
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const has = (x) => x !== null && x !== undefined && !Number.isNaN(x);
const num = (x) => {
  const r = Math.round(x * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};
const money = (x) => "$" + Math.round(x).toLocaleString("en-US");
const price = (x) => "$" + Number(x).toFixed(2);
const dateLabel = (iso) => {
  const [, m, d] = String(iso).slice(0, 10).split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
};
const plural = (n, one, many) => (n === 1 ? one : many);
const signed = (x) => `${x > 0 ? "+" : x < 0 ? "-" : ""}${num(Math.abs(x))}%`;
const nm = (e) => (e && e.former ? "Former employee" : e && e.name) || "Someone";
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const avg = (arr) => sum(arr) / arr.length;
const byStartAsc = (a, b) => String(a.start).localeCompare(String(b.start));

// User-facing flag vocabulary only. No database words.
const FLAG_WORDS = {
  EARLY: ["early clock-in", "early clock-ins"],
  LATE: ["late clock-in", "late clock-ins"],
  NO_SHIFT: ["clock-in with no shift", "clock-ins with no shift"],
  EARLY_OUT: ["early clock-out", "early clock-outs"],
  ADJUSTMENT: ["time adjustment", "time adjustments"],
  noShows: ["no-show", "no-shows"],
};
const FLAG_KEYS = ["EARLY", "LATE", "NO_SHIFT", "EARLY_OUT", "ADJUSTMENT", "noShows"];
const flagTotal = (e) => sum(FLAG_KEYS.map((k) => e[k] || 0));
const flagBreakdown = (e) =>
  FLAG_KEYS.filter((k) => (e[k] || 0) > 0)
    .map((k) => `${e[k]} ${plural(e[k], FLAG_WORDS[k][0], FLAG_WORDS[k][1])}`)
    .join(", ");

const WEATHER_VERBS = {
  rainy: "rained",
  stormy: "stormed",
  snowy: "snowed",
  sunny: "was sunny",
  cloudy: "was cloudy",
};

const inSeasonWeeks = (h) =>
  ((h && h.weeks) || []).filter((w) => w.inSeason !== false).slice().sort(byStartAsc);

// ---------- instance builders ----------
// Each returns an array of { id, group, label, text, used } (empty = chip hidden).
// kind and tag are added by the caller.

function weekHow(p) {
  const w = p.week;
  if (!w || !has(w.pulse)) return [];
  let t = `Pulse came in at ${w.pulse}${w.label ? `, ${w.label}` : ""}.`;
  if (p.labor && has(p.labor.burnPct)) t += ` Budget burn is ${num(p.labor.burnPct)}%.`;
  if (has(w.priorPulse)) t += ` Last week was ${w.priorPulse}.`;
  return [{ id: "week.how", group: "Week health", label: "How'd we do this week?", text: t, used: ["week", "labor"] }];
}

function weekWhy(p) {
  const w = p.week;
  if (!w || !has(w.pulse) || !p.labor) return [];
  const moved = has(w.priorPulse) ? w.pulse - w.priorPulse : 0;
  const label =
    moved < 0 ? "Why did the score drop?" : moved > 0 ? "Why did the score rise?" : "What's behind this week's score?";
  const parts = [];
  if (w.topDriver) parts.push(`The biggest pull was ${w.topDriver}.`);
  if (has(p.labor.burnPct)) parts.push(`Budget burn ran ${num(p.labor.burnPct)}%.`);
  if (has(p.labor.revenuePerLaborHr)) parts.push(`Revenue per labor hour was ${money(p.labor.revenuePerLaborHr)}.`);
  if (!parts.length) return [];
  return [{ id: "week.why", group: "Week health", label, text: parts.join(" "), used: ["week", "labor"] }];
}

function laborTrack(p) {
  const l = p.labor;
  if (!l || !has(l.budget) || !has(l.actual) || !has(l.burnPct)) return [];
  return [
    {
      id: "labor.track",
      group: "Labor",
      label: "Are we on track for budget?",
      text: `Labor cost is ${money(l.actual)} against a ${money(l.budget)} budget (${num(l.burnPct)}%).`,
      used: ["labor"],
    },
  ];
}

function laborOverstaffed(p) {
  const l = p.labor;
  if (!l || !has(l.revenuePerLaborHr) || !l.byDay) return [];
  const days = l.byDay.filter((d) => has(d.rplh));
  if (days.length < 2) return [];
  const weakest = days.reduce((a, b) => (b.rplh < a.rplh ? b : a));
  return [
    {
      id: "labor.over",
      group: "Labor",
      label: `Are we overstaffed on ${weakest.day}?`,
      text: `${weakest.day} made ${money(weakest.rplh)} per labor hour against a ${money(l.revenuePerLaborHr)} weekly average.`,
      used: ["labor"],
    },
  ];
}

function laborHigh(p) {
  const l = p.labor;
  if (!l || !has(l.burnPct)) return [];
  const gap = Math.abs(l.burnPct - 100);
  let t =
    l.burnPct > 100
      ? `Labor ran ${num(gap)}% over budget.`
      : l.burnPct < 100
      ? `Labor is ${num(gap)}% under budget.`
      : "Labor is right on budget.";
  if (has(l.overtimeHours)) {
    if (l.overtimeHours === 0) t += " No overtime this week.";
    else {
      const otDays = (l.byDay || []).filter((d) => d.overtimeHours > 0).sort((a, b) => b.overtimeHours - a.overtimeHours);
      if (otDays.length) {
        const names = otDays.slice(0, 2).map((d) => d.day).join(" and ");
        t += ` Overtime came mostly on ${names} (${num(l.overtimeHours)} hours total).`;
      } else t += ` Overtime was ${num(l.overtimeHours)} hours.`;
    }
  }
  return [{ id: "labor.high", group: "Labor", label: "What drove labor cost this week?", text: t, used: ["labor"] }];
}

function peopleConvo(p) {
  const f = p.flags;
  if (!f || !Array.isArray(f.byEmployee)) return [];
  const flagged = f.byEmployee
    .map((e) => ({ e, n: flagTotal(e) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3);
  const parts = flagged.map((x) => `${nm(x.e)}: ${flagBreakdown(x.e)}.`);
  if (has(f.noShows) && f.noShows > 0 && !flagged.some((x) => (x.e.noShows || 0) > 0))
    parts.push(`${f.noShows} ${plural(f.noShows, "no-show", "no-shows")} this week.`);
  const text = parts.length ? parts.join(" ") : "No flags this week.";
  return [{ id: "people.convo", group: "People", label: "Who needs a conversation?", text, used: ["flags"] }];
}

function peopleHow(p) {
  const f = p.flags;
  if (!f || !Array.isArray(f.byEmployee)) return [];
  return f.byEmployee
    .filter((e) => !e.former && e.name)
    .slice(0, 8)
    .map((e) => {
      const n = flagTotal(e);
      let t = has(e.hours) ? `${e.name} worked ${num(e.hours)} hours` : `${e.name} has`;
      t += has(e.hours) ? ` with ${n} ${plural(n, "flag", "flags")}.` : ` ${n} ${plural(n, "flag", "flags")} this week.`;
      if (n > 0) t += ` ${flagBreakdown(e)}.`;
      if (e.shiftType) t += ` Most hours were ${e.shiftType}.`;
      return { id: `people.how:${e.name}`, group: "People", label: `How's ${e.name} doing?`, text: t, used: ["flags"] };
    });
}

function peopleCall(p) {
  if (!Array.isArray(p.coverage)) return [];
  return p.coverage
    .filter((c) => c.name && c.best && c.best.name)
    .slice(0, 8)
    .map((c) => ({
      id: `people.call:${c.name}`,
      group: "People",
      label: `Who should I call if ${c.name} no-shows?`,
      text: `Best match is ${c.best.name}, who has worked ${c.best.shifts} ${c.best.shiftType || "matching"} ${plural(c.best.shifts, "shift", "shifts")}.`,
      used: ["coverage"],
    }));
}

function outsideWeather(p) {
  if (!Array.isArray(p.weather)) return [];
  const byCond = {};
  p.weather.filter((d) => d.condition && has(d.salesVsNormalPct)).forEach((d) => {
    (byCond[d.condition] = byCond[d.condition] || []).push(d.salesVsNormalPct);
  });
  const conds = Object.entries(byCond)
    .map(([c, arr]) => ({ c, v: avg(arr) }))
    .sort((a, b) => Math.abs(b.v) - Math.abs(a.v))
    .slice(0, 2);
  if (!conds.length) return [];
  const text = conds
    .map((x) => `${x.c.charAt(0).toUpperCase() + x.c.slice(1)} days averaged ${num(Math.abs(x.v))}% ${x.v < 0 ? "below" : "above"} your normal sales.`)
    .join(" ");
  return [{ id: "outside.weather", group: "Outside factors", label: "Did the weather affect us?", text, used: ["weather"] }];
}

function outsidePrice(p) {
  if (!Array.isArray(p.priceChanges) || !p.priceChanges.length) return [];
  const latest = p.priceChanges.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  let t = `${latest.item} moved from ${price(latest.old)} to ${price(latest.new)} on ${dateLabel(latest.date)}.`;
  if (has(latest.revenueDeltaPct))
    t += ` Revenue per day went ${latest.revenueDeltaPct >= 0 ? "up" : "down"} ${num(Math.abs(latest.revenueDeltaPct))}%.`;
  return [{ id: "outside.price", group: "Outside factors", label: "Did the price change help or hurt?", text: t, used: ["priceChanges"] }];
}

function targetsBreakEven(p) {
  const b = p.breakEven;
  if (!b || !has(b.target) || !has(b.current)) return [];
  const diff = Math.abs(b.target - b.current);
  const t =
    b.current >= b.target
      ? `You need ${money(b.target)} this week to break even. You're at ${money(b.current)}, ${money(diff)} past it.`
      : `You need ${money(b.target)} this week to break even. You're at ${money(b.current)}, ${money(diff)} short.`;
  return [{ id: "targets.breakeven", group: "Targets", label: "What do we need to hit to break even?", text: t, used: ["breakEven"] }];
}

function forwardWatch(p) {
  // Deterministic priority order. First match wins.
  const f = p.flags || {};
  const l = p.labor || {};
  let t = null;
  if (has(f.noShows) && f.noShows > 0) t = `Watch no-shows: ${f.noShows} ${plural(f.noShows, "no-show", "no-shows")} this week.`;
  else if (has(l.burnPct) && l.burnPct > 100) t = `Watch labor cost: budget burn is ${num(l.burnPct)}%.`;
  else if (Array.isArray(f.byEmployee)) {
    const rep = f.byEmployee.filter((e) => (e.EARLY || 0) >= 3).sort((a, b) => b.EARLY - a.EARLY)[0];
    if (rep) t = `Watch ${nm(rep)}'s clock-ins: ${rep.EARLY} early clock-ins this week.`;
  }
  if (!t && has(p.week && p.week.priorPulse) && has(p.week.pulse) && p.week.pulse < p.week.priorPulse)
    t = `Watch your Pulse: it fell from ${p.week.priorPulse} to ${p.week.pulse}.`;
  if (!t) return [];
  return [{ id: "forward.watch", group: "Forward", label: "What should I watch going into next week?", text: t, used: ["flags", "labor", "week"] }];
}

// ----- historic -----
function histTrendPulse(p) {
  const w = inSeasonWeeks(p.history).filter((x) => has(x.pulse)).slice(-8);
  if (w.length < 2) return [];
  const last = w[w.length - 1].pulse;
  const diff = last - w[0].pulse;
  const hi = w.reduce((a, b) => (b.pulse >= a.pulse ? b : a));
  const lo = w.reduce((a, b) => (b.pulse < a.pulse ? b : a));
  const move = diff === 0 ? "unchanged" : `${diff > 0 ? "up" : "down"} ${Math.abs(diff)} ${plural(Math.abs(diff), "point", "points")}`;
  const text = `Pulse is ${last}, ${move} over the last ${w.length} weeks. The high was ${hi.pulse} (week of ${dateLabel(hi.start)}) and the low was ${lo.pulse} (week of ${dateLabel(lo.start)}).`;
  return [{ id: "hist.trend.pulse", group: "Trend", label: "How has our Pulse trended?", text, used: ["history"] }];
}

function histTrendLabor(p) {
  const w = inSeasonWeeks(p.history).filter((x) => has(x.laborPct)).slice(-8);
  if (w.length < 2) return [];
  let text;
  if (w.length >= 8) {
    const a = avg(w.slice(4).map((x) => x.laborPct));
    const b = avg(w.slice(0, 4).map((x) => x.laborPct));
    const d = a - b;
    text = `Labor averaged ${num(a)}% of sales over the last 4 weeks, against ${num(b)}% for the 4 before. That's ${d === 0 ? "flat" : `${d > 0 ? "up" : "down"} ${num(Math.abs(d))} points`}.`;
  } else {
    text = `Labor averaged ${num(avg(w.map((x) => x.laborPct)))}% of sales over the last ${w.length} weeks. There aren't enough weeks yet to compare against an earlier stretch.`;
  }
  return [{ id: "hist.trend.labor", group: "Trend", label: "Is labor cost trending up or down?", text, used: ["history"] }];
}

function histTrendBudget(p) {
  const w = inSeasonWeeks(p.history).filter((x) => has(x.burnPct)).slice(-12);
  if (!w.length) return [];
  const under = w.filter((x) => x.burnPct <= 100).length;
  const worst = w.reduce((a, b) => (b.burnPct >= a.burnPct ? b : a));
  const text = `${under} of the last ${w.length} ${plural(w.length, "week", "weeks")} came in at or under budget. The worst was ${num(worst.burnPct)}% (week of ${dateLabel(worst.start)}).`;
  return [{ id: "hist.trend.budget", group: "Trend", label: "How many weeks did we stay on budget?", text, used: ["history"] }];
}

function weekLine(w) {
  const bits = [`Pulse ${w.pulse}`];
  if (has(w.laborPct)) bits.push(`labor ${num(w.laborPct)}% of sales`);
  if (has(w.sales)) bits.push(`${money(w.sales)} in sales`);
  return bits.join(", ");
}

function histBestWorst(p) {
  const w = inSeasonWeeks(p.history).filter((x) => has(x.pulse));
  if (w.length < 2) return [];
  // Ties: the most recent week wins. Weeks are sorted oldest to newest, so >= / <= keeps the later one.
  const best = w.reduce((a, b) => (b.pulse >= a.pulse ? b : a));
  const worst = w.reduce((a, b) => (b.pulse <= a.pulse ? b : a));
  const tie = (target, pick) => {
    const other = w.filter((x) => x !== target && x.pulse === target.pulse);
    return other.length ? ` Tied with the week of ${dateLabel(other[other.length - 1].start)}.` : "";
  };
  return [
    {
      id: "hist.best",
      group: "Best and worst",
      label: "What was our best week?",
      text: `Your best week was the week of ${dateLabel(best.start)}: ${weekLine(best)}.${tie(best)}`,
      used: ["history"],
    },
    {
      id: "hist.worst",
      group: "Best and worst",
      label: "What was our worst week?",
      text: `Your toughest week was the week of ${dateLabel(worst.start)}: ${weekLine(worst)}.${tie(worst)}`,
      used: ["history"],
    },
  ];
}

function histCompareWeek(p) {
  const w = inSeasonWeeks(p.history);
  if (w.length < 2) return [];
  const [prev, cur] = w.slice(-2);
  const parts = [];
  if (has(cur.pulse) && has(prev.pulse)) parts.push(`Pulse is ${cur.pulse} against ${prev.pulse}.`);
  if (has(cur.burnPct) && has(prev.burnPct)) parts.push(`Burn is ${num(cur.burnPct)}% against ${num(prev.burnPct)}%.`);
  if (has(cur.rplh) && has(prev.rplh)) parts.push(`Revenue per labor hour is ${money(cur.rplh)} against ${money(prev.rplh)}.`);
  if (!parts.length) return [];
  return [{ id: "hist.compare.week", group: "Comparison", label: "How does this week compare to last week?", text: parts.join(" "), used: ["history"] }];
}

function histCompareYear(p) {
  const w = inSeasonWeeks(p.history);
  if (!w.length) return [];
  const ly = p.history.sameWeekLastYear;
  const cur = w[w.length - 1];
  let text;
  if (!ly || !has(ly.sales) || !has(cur.sales)) {
    text = `You have ${w.length} ${plural(w.length, "week", "weeks")} of history, so a year-ago comparison isn't available yet.`;
  } else {
    text = `This week made ${money(cur.sales)}. The same week last year made ${money(ly.sales)}.`;
    if (has(cur.laborPct) && has(ly.laborPct)) text += ` Labor was ${num(cur.laborPct)}% against ${num(ly.laborPct)}%.`;
  }
  return [{ id: "hist.compare.year", group: "Comparison", label: "How does this compare to the same week last year?", text, used: ["history"] }];
}

function histCompareSeason(p) {
  const s = p.history && p.history.seasons;
  if (!s || !s.current) return [];
  const line = (x) => {
    const bits = [];
    if (has(x.sales)) bits.push(money(x.sales));
    if (has(x.laborPct)) bits.push(`${num(x.laborPct)}% labor`);
    if (has(x.avgPulse)) bits.push(`average Pulse ${num(x.avgPulse)}`);
    return bits.join(", ");
  };
  let text = `This season: ${line(s.current)}.`;
  text += s.last ? ` Last season: ${line(s.last)}.` : " Last season isn't in your history yet.";
  return [{ id: "hist.compare.season", group: "Comparison", label: "How did this season compare to last season?", text, used: ["history"] }];
}

function histDays(p) {
  const d = ((p.history && p.history.byDayOfWeek) || []).filter((x) => has(x.avgSales));
  if (d.length < 2) return [];
  const strong = d.reduce((a, b) => (b.avgSales > a.avgSales ? b : a));
  const weak = d.reduce((a, b) => (b.avgSales < a.avgSales ? b : a));
  let t = `${strong.day} is your strongest: ${money(strong.avgSales)} in sales`;
  t += has(strong.avgRplh) ? ` and ${money(strong.avgRplh)} per labor hour on average.` : " on average.";
  t += ` ${weak.day} is the weakest at ${money(weak.avgSales)}.`;
  const out = [{ id: "hist.days.strong", group: "Day patterns", label: "Which day is our strongest?", text: t, used: ["history"] }];

  const ot = ((p.history && p.history.byDayOfWeek) || []).filter((x) => has(x.overtimeWeeks));
  if (ot.length) {
    const worst = ot.slice().sort((a, b) => b.overtimeWeeks - a.overtimeWeeks || (b.overtimeHours || 0) - (a.overtimeHours || 0))[0];
    const k = worst.weeksCounted || inSeasonWeeks(p.history).length;
    const text2 =
      worst.overtimeWeeks > 0
        ? `Overtime landed on ${worst.day} in ${worst.overtimeWeeks} of the last ${k} weeks, ${num(worst.overtimeHours || 0)} hours in total.`
        : `No overtime in the last ${k} weeks.`;
    out.push({ id: "hist.days.overtime", group: "Day patterns", label: "Which days run overtime most often?", text: text2, used: ["history"] });
  }
  return out;
}

function histPeople(p) {
  const h = p.history;
  if (!h) return [];
  const out = [];
  const fs = (h.flagsSeason || []).map((e) => ({ e, n: flagTotal(e) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  if (Array.isArray(h.flagsSeason)) {
    out.push({
      id: "hist.people.flags",
      group: "People",
      label: "Who has the most flags this season?",
      text: fs.length ? `${nm(fs[0].e)} leads with ${fs[0].n} ${plural(fs[0].n, "flag", "flags")}: ${flagBreakdown(fs[0].e)}.` : "No flags this season.",
      used: ["history"],
    });
  }
  const since = h.noShowsSince || (inSeasonWeeks(h)[0] || {}).start;
  if (Array.isArray(h.noShows) && since) {
    let text;
    if (!h.noShows.length) text = `No no-shows recorded since ${dateLabel(since)}.`;
    else {
      const counts = {};
      h.noShows.forEach((x) => {
        const k = nm(x);
        counts[k] = (counts[k] || 0) + 1;
      });
      const list = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ");
      const recent = h.noShows.map((x) => x.date).sort().slice(-1)[0];
      text = `${h.noShows.length} ${plural(h.noShows.length, "no-show", "no-shows")} since ${dateLabel(since)}: ${list}. Most recent was ${dateLabel(recent)}.`;
    }
    out.push({ id: "hist.people.noshows", group: "People", label: "How many no-shows have we had?", text, used: ["history"] });
  }
  (h.employees || [])
    .filter((e) => !e.former && e.name)
    .slice(0, 8)
    .forEach((e) => {
      const f = e.flags || 0;
      const ns = e.noShows || 0;
      let t = `${e.name} has worked ${num(e.totalHours || 0)} hours since ${dateLabel(e.firstPunch)}, with ${f} ${plural(f, "flag", "flags")} and ${ns} ${plural(ns, "no-show", "no-shows")}.`;
      if (e.topShiftType) t += ` Most hours were ${e.topShiftType}.`;
      out.push({ id: `hist.people.history:${e.name}`, group: "People", label: `What's ${e.name}'s history with us?`, text: t, used: ["history"] });
    });
  return out;
}

function histWeather(p) {
  const wd = p.history && p.history.weatherDays;
  if (!wd) return [];
  return Object.entries(wd)
    .filter(([, v]) => v && v.n > 0 && has(v.avgVsNormalPct))
    .map(([cond, v]) => {
      let t = `On ${v.n} ${cond} ${plural(v.n, "day", "days")}, sales averaged ${num(Math.abs(v.avgVsNormalPct))}% ${v.avgVsNormalPct < 0 ? "below" : "above"} normal.`;
      if (v.latest && v.latest.date) t += ` Most recent: ${dateLabel(v.latest.date)}, ${signed(v.latest.pct)}.`;
      return {
        id: `hist.weather:${cond}`,
        group: "Outside factors",
        label: `What happened the last times it ${WEATHER_VERBS[cond] || `was ${cond}`}?`,
        text: t,
        used: ["history"],
      };
    });
}

function histPrice(p) {
  const ph = (p.history && p.history.priceHistory) || [];
  if (!ph.length) return [];
  const sorted = ph.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const up = sorted.filter((x) => x.deltaPct > 0).length;
  const down = sorted.filter((x) => x.deltaPct < 0).length;
  const last = sorted[sorted.length - 1];
  let t = `${sorted.length} price ${plural(sorted.length, "change", "changes")} since ${dateLabel(sorted[0].date)}: ${up} lifted revenue and ${down} lowered it.`;
  t += ` Latest: ${last.item} to ${price(last.new)} on ${dateLabel(last.date)}${has(last.deltaPct) ? `, ${signed(last.deltaPct)}` : ""}.`;
  return [{ id: "hist.price", group: "Price", label: "How have our price changes done over time?", text: t, used: ["history"] }];
}

const CURRENT = [weekHow, weekWhy, laborTrack, laborOverstaffed, laborHigh, peopleConvo, peopleHow, peopleCall, outsideWeather, outsidePrice, targetsBreakEven, forwardWatch];
const HISTORIC = [histTrendPulse, histTrendLabor, histTrendBudget, histBestWorst, histCompareWeek, histCompareYear, histCompareSeason, histDays, histPeople, histWeather, histPrice];

export function buildInstances(payload) {
  const p = payload || {};
  const run = (fns, kind) =>
    fns.flatMap((fn) => {
      try {
        return fn(p).map((x) => ({ ...x, kind, tag: GROUNDING[kind] }));
      } catch (err) {
        // A malformed section hides its chips instead of breaking the whole bank.
        console.warn("verixBank: chip builder failed", fn.name, err && err.message);
        return [];
      }
    });
  return [...run(CURRENT, "current"), ...run(HISTORIC, "historic")];
}

export function listChips(payload) {
  return buildInstances(payload).map(({ id, group, kind, label }) => ({ id, group, kind, label }));
}

export function answerChip(payload, id) {
  return buildInstances(payload).find((x) => x.id === id) || null;
}
