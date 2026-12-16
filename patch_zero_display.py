#!/usr/bin/env python3
"""Zero Display batch (Dec 2026): real zeros show as $0 / 0h / 0%,
"—" only where a value can't be calculated. Run from ~/Desktop/shiftwise."""
import sys, pathlib

def patch(path, pairs):
    p = pathlib.Path(path); s = p.read_text()
    for old, new, count in pairs:
        n = s.count(old)
        if n != count:
            sys.exit(f"ABORT {path}: expected {count} of anchor, found {n}:\n{old[:120]}")
        s = s.replace(old, new)
    p.write_text(s); print(f"patched {path} ({len(pairs)} edits)")

patch("src/App.jsx", [
  # 1. Dashboard "Sales this week" (Verix + classic): $0 instead of blank when open
  ('totalRevenue === 0 ? "Closed" : totalRevenue > 0 ? fmtMoney(totalRevenue) : "—"',
   'totalRevenue === 0 ? "Closed" : fmtMoney(totalRevenue)', 2),
  # 2. Daily breakdown rows (Verix panel)
  ('salesText: d.revenue > 0 ? fmtMoney(d.revenue) : "—", laborText: labor > 0 ? fmtMoney(labor) : "—",',
   'salesText: fmtMoney(d.revenue || 0), laborText: fmtMoney(labor || 0),', 1),
  # 3. Daily breakdown rows (classic)
  ('{d.revenue > 0 ? fmtMoney(d.revenue) : "—"}</span>', '{fmtMoney(d.revenue || 0)}</span>', 1),
  ('{labor > 0 ? fmtMoney(labor) : "—"}</span>', '{fmtMoney(labor || 0)}</span>', 1),
  # 4. Sales & Labor expanded view
  ('const money = n => n > 0 ? fmtMoney(n) : "—";', 'const money = n => fmtMoney(n || 0);', 1),
  ('const hrsTxt = h => h > 0 ? `${Math.round(h * 10) / 10}h` : "—";',
   'const hrsTxt = h => `${Math.round((h || 0) * 10) / 10}h`;', 1),
  ('lineHeight: 1.1 }}>{wk.total > 0 ? fmtMoney(wk.total) : "—"}</div>',
   'lineHeight: 1.1 }}>{fmtMoney(wk.total || 0)}</div>', 1),
  # 5. Staffing table: scheduled 0h
  ('{d.scheduled > 0 ? `${d.scheduled}h` : "—"}', '{`${d.scheduled || 0}h`}', 1),
  # 6. Timesheet: employee week total + daily totals
  ('</> : <span style={{color:T.border,fontSize:11}}>—</span>}',
   '</> : <div style={{fontWeight:800,fontSize:15,color:T.sub}}>0h</div>}', 1),
  ('</>:<span style={{color:UI.text}}>—</span>}',
   '</>:<><div style={{color:T.sub,fontSize:13}}>0h</div><div style={{color:T.sub,fontSize:11,fontWeight:700,marginTop:1}}>$0</div></>}', 2),
  # 7. Schedule (Verix skin) labor cost row
  ('</> : <span style={{color:T.sub}}>—</span>}', '</> : <div style={sk.cost(T)}>$0</div>}', 1),
  # 8. Print/roster schedule: employee week hours + daily totals
  ('{wH>0?wH+"h":"—"}', '{(wH||0)+"h"}', 1),
  ('):<span style={{color:"#CCC",fontSize:11}}>—</span>}',
   '):<span style={{color:"#999",fontWeight:800,fontSize:13}}>0h</span>}', 1),
  # 9. Pulse history: unchanged score shows 0, not blank
  ('{delta>0?`+${delta}`:delta<0?`${delta}`:"—"}', '{delta>0?`+${delta}`:delta<0?`${delta}`:"0"}', 1),
  # 10. Coverage actual-vs-scheduled: show 0.0h difference too
  ('{delta !== 0 && <span style={{fontSize:10, color:barColor, fontWeight:700}}>',
   '{<span style={{fontSize:10, color:barColor, fontWeight:700}}>', 1),
  # 11. Report Builder: no fake 0 where there's nothing to divide by
  ('laborcost__actual: totalRev > 0 ? Math.round((b.pay/totalRev)*1000)/10 : 0,\n          laborcost__rplh: b.hrs > 0 ? Math.round((totalRev/b.hrs)*100)/100 : 0,',
   'laborcost__actual: totalRev > 0 ? Math.round((b.pay/totalRev)*1000)/10 : null,\n          laborcost__rplh: b.hrs > 0 ? Math.round((totalRev/b.hrs)*100)/100 : null,', 1),
  ('.sort((a,b) => b.laborcost__actual - a.laborcost__actual);',
   '.sort((a,b) => (b.laborcost__actual ?? -1) - (a.laborcost__actual ?? -1));', 1),
  ('laborcost__actual: rev > 0 ? Math.round((pay/rev)*1000)/10 : 0,\n        laborcost__rplh: hrs > 0 ? Math.round((rev/hrs)*100)/100 : 0,',
   'laborcost__actual: rev > 0 ? Math.round((pay/rev)*1000)/10 : null,\n        laborcost__rplh: hrs > 0 ? Math.round((rev/hrs)*100)/100 : null,', 1),
  ('revenue__avgTicket: b.txns>0 ? Math.round((b.revenue/b.txns)*100)/100 : 0,',
   'revenue__avgTicket: b.txns>0 ? Math.round((b.revenue/b.txns)*100)/100 : null,', 1),
])

patch("src/skins/verix/OverviewPanels.jsx", [
  # 12. Sales & labor chart: $0 days get a value label instead of nothing
  ('{c.days.map((d, i) => d.sales != null && d.sales > 0 && (',
   '{c.days.map((d, i) => d.sales != null && d.sales <= 0 && (\n        <text key={"z" + d.day} x={cx(i)} y={y(0) - 24} textAnchor="middle" fontSize="11" fontWeight="700" fill={k.sub} style={{ fontVariantNumeric: "tabular-nums" }}>$0</text>\n      ))}\n      {c.days.map((d, i) => d.sales != null && d.sales > 0 && (', 1),
  ('{c.days.map((d, i) => d.labor > 0 && (', '{c.days.map((d, i) => d.labor != null && (', 1),
  ('{`$${Math.round(d.labor).toLocaleString()}`}', '{`$${Math.round(d.labor || 0).toLocaleString()}`}', 1),
  ('color: r.salesText === "—" ? k.sub', 'color: r.salesText === "$0" ? k.sub', 1),
  ('color: r.laborText === "—" ? k.sub', 'color: r.laborText === "$0" ? k.sub', 1),
])
print("Verify: grep -c 'sk.cost(T)}>\\$0' src/App.jsx  -> 1")
