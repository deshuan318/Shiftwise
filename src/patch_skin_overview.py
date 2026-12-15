import sys
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "getSkin" in s: print("Already patched."); sys.exit(0)
if "verix_dark" not in s: print("ABORT: run patch_themes_all.py first"); sys.exit(1)
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: print("ABORT: anchor count",n,"expected",cnt,"for",a[:80]); sys.exit(1)
    s=s.replace(a,b)

import re
idx=s.index("// UI Batch 1/2 look")
head=s[:idx]
last=list(re.finditer(r'^(?:import .*?;|\} from ".*?";)\s*$',head,re.M))[-1]
s=s[:last.end()]+'\nimport { getSkin } from "./skins/index.js";'+s[last.end():]

rep('text:"#F7F4EE", sub:"#A9B3AB", radius:18, orb:true,','text:"#F7F4EE", sub:"#A9B3AB", radius:18, orb:true, skin:"verix",')
rep('text:"#1C2B22", sub:"#5B6A5F", radius:18, orb:true,','text:"#1C2B22", sub:"#5B6A5F", radius:18, orb:true, skin:"verix",')
rep('  Object.assign(UI, UI_DEFAULT, T.ui || {});','  Object.assign(UI, UI_DEFAULT, T.ui || {});\n  const skin = getSkin(T);')

# data for the skin, built from numbers renderOverview already computed
rep('''    const items = ovItems && ovItems.week === payWeek ? ovItems : null;''','''    // Skin data (only built when the theme has a skin). The skin only displays these.
    let kpiData = null;
    if (skin?.OverviewKpis) {
      const trendPct = [], trendSales = [];
      try {
        for (let i = 9; i >= 0; i--) {
          const ws = addDays(payWeek, -7 * i);
          const sw = getSales("thisWeek", salesData, ws), lw = getLabor("thisWeek", salesData, employees, eDayH, ws);
          const rev = sw.total;
          if (rev > 0) {
            const lab = sw.days.reduce((a, d, j) => a + (d.revenue > 0 ? lw.days[j].labor : 0), 0);
            trendPct.push(Math.round(lab / rev * 1000) / 10); trendSales.push(Math.round(rev));
          }
        }
      } catch {}
      const pp2 = ovPayPunches && ovPayPunches.week === payWeek ? ovPayPunches : null;
      let actPay = null, actHrs = 0;
      if (pp2 && !pp2.loading && !pp2.error) {
        const by = {};
        pp2.rows.forEach(r => { if (!r.time) return; const ds = toLocalDateStr(new Date(r.time)); (by[`${r.empId}__${ds}`] ||= []).push(r); });
        actPay = 0;
        Object.entries(by).forEach(([key, list]) => {
          const emp = allEmployees.find(e => e.id === key.split("__")[0]);
          const h = calcActualHours([...list].sort((a, b) => new Date(a.time) - new Date(b.time)));
          actHrs += h; actPay += h * (parseFloat(emp?.hourlyRate) || 0);
        });
      }
      const isAct = payrollMode === "actual";
      const payVal = isAct ? actPay : payWeekLabor;
      const lpTone = shownPct == null ? null : shownPct > tgt + 5 ? "bad" : shownPct > tgt - 5 ? "warn" : "good";
      const prevPct = trendPct.length > 1 ? trendPct[trendPct.length - 2] : null;
      const wkDelta = shownPct != null && prevPct != null ? shownPct - prevPct : null;
      kpiData = {
        sales: {
          text: weekClosed && totalRevenue === 0 ? "Closed" : totalRevenue > 0 ? fmtMoney(totalRevenue) : "—",
          note: weekClosed && totalRevenue === 0 ? (lastSeasonSales > 0 ? `Last season: ${fmtMoney(lastSeasonSales)} total` : "Closed for the season")
            : salesDelta != null ? `${salesDelta >= 0 ? "▲" : "▼"} ${Math.abs(salesDelta).toFixed(1)}% vs. same days ${cmpLabel}`
            : totalRevenue > 0 ? `${wkSalesDays.length} day${wkSalesDays.length !== 1 ? "s" : ""} of sales` : "No sales recorded yet",
          trend: trendSales,
        },
        payroll: {
          mode: payrollMode, onMode: setPayrollMode, over: bgt > 0 && payVal != null && payVal > bgt,
          text: isAct && pp2?.loading ? "…" : payVal != null ? fmtMoney(payVal) : "—",
          note: isAct ? (pp2?.error ? "Couldn't load punches" : pp2?.loading || !pp2 ? "Loading punches…" : `${actHrs.toFixed(1)}h worked`)
            : weekClosed && pwHrs === 0 ? "No shifts while closed" : `${pwHrs.toFixed(1)}h · ${pwStaff} of ${employees.length} staff${bgt > 0 ? ` · budget ${fmtMoney(bgt)}` : ""}`,
        },
        laborPct: {
          mode: laborPctMode, onMode: setLaborPctMode, tone: lpTone, target: tgt, trend: trendPct,
          value: weekClosed && shownPct == null ? (lastSeasonPct != null ? lastSeasonPct.toFixed(1) : "—") : shownPct != null ? shownPct.toFixed(1) : "—",
          unit: (weekClosed && shownPct == null ? lastSeasonPct != null : shownPct != null) ? "%" : "",
          note: weekClosed && shownPct == null ? (lastSeasonPct != null ? `Last season's average · target ${tgt}%` : "Closed for the season")
            : shownPct != null ? `Target ${tgt}%${wkDelta != null ? ` · ${wkDelta >= 0 ? "▲" : "▼"} ${Math.abs(wkDelta).toFixed(1)} pts vs last week` : ""}`
            : laborPctMode === "projected" ? "Needs recent sales history" : "No sales recorded yet",
        },
        forecast: forecastReopen
          ? { label: "Forecast · first week open", text: forecastReopen.hasEnoughData ? fmtMoney(forecastReopen.total) : "—", note: forecastReopen.hasEnoughData ? "From last season" : "Not enough data" }
          : { label: "Forecast · next 7 days", text: forecastNext7.hasEnoughData ? fmtMoney(forecastNext7.total) : "—", note: forecastNext7.hasEnoughData ? `Suggested labor ${fmtMoney(forecastNext7.total * tgt / 100)}` : "No recent sales to forecast from" },
      };
    }
    const items = ovItems && ovItems.week === payWeek ? ovItems : null;''')

rep('''          {/* KPI cards */}
          <div className="ov-kpis">''','''          {/* KPI cards: the theme's skin draws them when it has one */}
          {skin?.OverviewKpis && kpiData ? <skin.OverviewKpis T={T} data={kpiData} /> : (
          <div className="ov-kpis">''')
rep('''            </div>
          </div>

          {/* Sales vs labor + top items */}''','''            </div>
          </div>
          )}

          {/* Sales vs labor + top items */}''')
open(p,"w").write(s); print("patched:",p)
