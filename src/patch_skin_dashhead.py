#!/usr/bin/env python3
# Dashboard: Overview heading and Overview / Report Builder tabs match the other pages.
# Usage: python3 src/patch_skin_dashhead.py [src/App.jsx]   (needs the Schedule and Coverage skin patches)
import sys
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path).read()
if "dashhead:v1" in s:
    print("Already patched."); sys.exit(0)
if "skin?.coverage" not in s or "skin?.schedule" not in s:
    print("ABORT: apply the Schedule and Coverage skin patches first."); sys.exit(1)

def one(old, new, after=None):
    global s
    start = s.index(after) if after else 0
    i = s.find(old, start)
    if i < 0 or (not after and s.count(old) != 1):
        print(f"ABORT: anchor not found/unique:\n  {old[:110]}"); sys.exit(1)
    s = s[:start] + s[start:i] + new + s[i+len(old):] if False else s[:i] + new + s[i+len(old):]

# 1. sub-tabs
one('transition:"all 0.15s",minHeight:40\n                  }}>{lbl}</button>',
    'transition:"all 0.15s",minHeight:40,\n                    ...(skin?.schedule ? skin.schedule.subTab(T, dashSub===v || (v==="overview" && dashSub==="daily")) : null)\n                  }}>{lbl}</button>')

# 2. heading block
H = '<div className="ov-wrap">'
one('<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>\n            <div>\n              <h1 style={{ fontSize: 20, fontWeight: 800, color: C.ink, margin: 0, lineHeight: 1.2 }}>Overview</h1>\n              <div style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>{biz} · {pwLabel}</div>\n            </div>',
    '<div /*dashhead:v1*/ className={skin?.coverage ? "vcov" : undefined} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>\n'
    '            {skin?.coverage && <style>{skin.coverage.css(T)}</style>}\n'
    '            {skin?.coverage ? (\n'
    '              <div style={skin.coverage.title.wrap}>\n'
    '                <div style={skin.coverage.title.kicker(T)}>Overview</div>\n'
    '                <div style={skin.coverage.title.range(T)}>{pwLabel}</div>\n'
    '                <input type="date" aria-label="Choose a week" value={payWeek} onChange={e=>{ if (e.target.value) setPayWeek(getSunday(e.target.value)); }}\n'
    '                  style={{opacity:0, position:"absolute", inset:0, cursor:"pointer", width:"100%", height:"100%"}}/>\n'
    '              </div>\n'
    '            ) : (\n'
    '            <div>\n              <h1 style={{ fontSize: 20, fontWeight: 800, color: C.ink, margin: 0, lineHeight: 1.2 }}>Overview</h1>\n              <div style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>{biz} · {pwLabel}</div>\n            </div>\n            )}',
    after=H)

# 3. week buttons in the same style as Coverage
one('<div className="sw-datebar" style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel,',
    '{skin?.coverage && <>\n'
    '                <button className="vcov-circ" aria-label="Previous week" onClick={() => setPayWeek(getSunday(addDays(payWeek, -7)))}>‹</button>\n'
    '                <button className="vcov-pill" onClick={() => setPayWeek(paySun)} disabled={payWeek === paySun} aria-disabled={payWeek === paySun}>Today</button>\n'
    '                <button className="vcov-circ" aria-label="Next week" onClick={() => setPayWeek(getSunday(addDays(payWeek, 7)))}>›</button>\n'
    '              </>}\n'
    '              <div className="sw-datebar" style={{ display: "flex", alignItems: "center", gap: 6, background: C.panel,',
    after=H)
open(path, "w").write(s)
print("patched:", path)
