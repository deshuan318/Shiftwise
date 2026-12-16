#!/usr/bin/env python3
"""Labor % with no schedule: show "—" (never last season's % or a fake 0%).
Last season's average moves into the small note. Run from ~/Desktop/shiftwise."""
import sys, pathlib

def patch(path, pairs):
    p = pathlib.Path(path); s = p.read_text()
    for old, new, count in pairs:
        n = s.count(old)
        if n != count:
            sys.exit(f"ABORT {path}: expected {count} of anchor, found {n}:\n{old[:120]}")
        s = s.replace(old, new)
    p.write_text(s); print(f"patched {path} ({len(pairs)} edits)")

NOTE = ('(weekClosed ? (lastSeasonPct != null ? `Closed · last season averaged ${lastSeasonPct.toFixed(1)}%` '
        ': "Closed for the season") : "No schedule set this week")')

patch("src/App.jsx", [
  # 1. No scheduled labor this week -> no labor % at all
  ('const shownPct = laborPctMode === "projected" ? projPct : actualPct;',
   'const noSchedule = !(payWeekLabor > 0);\n    const shownPct = noSchedule ? null : laborPctMode === "projected" ? projPct : actualPct;', 1),
  # 2. Verix hero tile value / unit / note
  ('value: weekClosed && shownPct == null ? (lastSeasonPct',
   'value: noSchedule ? "—" : weekClosed && shownPct == null ? (lastSeasonPct', 1),
  ('unit: (weekClosed && shownPct == null ? lastSeasonPct != null : shownPct != null) ? "%" : "",',
   'unit: noSchedule ? "" : (weekClosed && shownPct == null ? lastSeasonPct != null : shownPct != null) ? "%" : "",', 1),
  ('note: weekClosed && shownPct == null ? (lastSeasonPct != null ? `Last season\'s average · target ${tgt}%`',
   f'note: noSchedule ? {NOTE} : weekClosed && shownPct == null ? (lastSeasonPct != null ? `Last season\'s average · target ${{tgt}}%`', 1),
  # 3. Classic dashboard tile
  ('{weekClosed && shownPct == null ? (<>\n                <span style={kpiValue}>{lastSeasonPct',
   '{noSchedule ? (<>\n                <span style={kpiValue}>—</span>\n                <span style={{ fontSize: 11.5, color: C.sub }}>{' + NOTE + '}</span>\n              </>) : weekClosed && shownPct == null ? (<>\n                <span style={kpiValue}>{lastSeasonPct', 1),
])
print("Verify: grep -c 'No schedule set this week' src/App.jsx  -> 2")
