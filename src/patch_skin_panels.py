import sys
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "panelData" in s: print("Already patched."); sys.exit(0)
if "getSkin" not in s: print("ABORT: run patch_skin_overview.py first"); sys.exit(1)
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: print("ABORT: anchor count",n,"expected",cnt,"for",a[:80]); sys.exit(1)
    s=s.replace(a,b)
rep('''    const maxItem = items?.rows?.length ? Math.max(...items.rows.map(r => r.sales)) : 0;''','''    const maxItem = items?.rows?.length ? Math.max(...items.rows.map(r => r.sales)) : 0;
    let panelData = null;
    if (skin?.OverviewPanels) {
      panelData = {
        chart: { empty: totalRevenue === 0 && payWeekLabor === 0, days: chartData.map(d => ({ day: d.day, sales: d.Sales, labor: d.Labor })) },
        items: !items || items.loading ? { state: "loading" }
          : items.error ? { state: "error", onRetry: () => loadOverviewItems(payWeek) }
          : !items.rows.length ? { state: "empty", emptyText: squareConnected ? "No item sales this week." : "Item sales appear after you connect Square and sync." }
          : { state: "ok", onAll: () => setDashSub("reports"), rows: items.rows.map(r => ({ key: r.key, name: r.name, salesText: fmtMoney(r.sales), units: Math.round(r.units), pct: maxItem ? r.sales / maxItem * 100 : 0 })) },
        hours: hoursData.map(h => ({ name: h.name, hours: h.hours, over: h.hours > 40 })),
        daily: {
          onView: () => { setDdCashDay(null); setDdCashDraft(""); setDashSub("daily"); },
          rows: salesWk.days.map((d, i) => {
            const labor = laborWk.days[i].labor;
            const pc = d.revenue > 0 ? labor / d.revenue * 100 : null;
            return { day: DAYS[i], salesText: d.revenue > 0 ? fmtMoney(d.revenue) : "—", laborText: labor > 0 ? fmtMoney(labor) : "—",
              pctText: pc != null ? `${pc.toFixed(0)}%` : "—", tone: pc == null ? null : pc > tgt + 5 ? "bad" : pc > tgt - 5 ? "warn" : "good" };
          }),
        },
      };
    }''')
rep('''          {/* Sales vs labor + top items */}
          <div className="ov-row-2-1">''','''          {skin?.OverviewPanels && panelData ? <skin.OverviewPanels T={T} data={panelData} /> : (<>
          {/* Sales vs labor + top items */}
          <div className="ov-row-2-1">''')
rep('''          {/* Break-even — UI Batch 9: hidden until opened */}''','''          </>)}

          {/* Break-even — UI Batch 9: hidden until opened */}''')
open(p,"w").write(s); print("patched:",p)
