#!/usr/bin/env python3
# Settings tab skin. Usage: python3 src/patch_skin_settings.py [src/App.jsx]
import sys, re
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path).read()
if "skin?.settings" in s:
    print("Already patched."); sys.exit(0)
V = "skin?.settings"

# 1. Card gets a class so the skin can restyle it (no visual change otherwise)
old = '<div style={{ background:T.surface, borderRadius:T.radius, boxShadow:T.shadow, overflow:"visible", ...style }}>'
if s.count(old) != 1: print("ABORT: Card anchor", s.count(old)); sys.exit(1)
s = s.replace(old, '<div className="sw-card" style={{ background:T.surface, borderRadius:T.radius, boxShadow:T.shadow, overflow:"visible", ...style }}>')

a = s.index('{tab==="settings" && (()=>{')
m = re.compile(r"\n          \}\)\(\)\}\n").search(s, a)
b = m.end()
R = s[a:b]

def rep(old, new, count=1):
    global R
    n = R.count(old)
    if n != count:
        print(f"ABORT: expected {count}, found {n} for:\n  {old[:110]}"); sys.exit(1)
    R = R.replace(old, new)

_o = '<div style={{paddingBottom:20}}>'
_i = R.index(_o)
R = R[:_i] + '<div className={%s ? "vset" : undefined} style={{paddingBottom:20}}>\n                {%s && <style>{skin.settings.css(T)}</style>}' % (V, V) + R[_i+len(_o):]
rep('<h2 style={{margin:"0 0 2px", fontSize:22, fontWeight:800, color:T.text}}>Settings</h2>',
    '<h2 className="vset-h" style={{margin:"0 0 2px", fontSize:22, fontWeight:800, color:T.text}}>Settings</h2>')
rep('<button key={s.id} onClick={()=>{ setSettingsSection(s.id); setSettingsFolder(null); }}',
    '<button key={s.id} className={%s ? "vset-cat"+(on?" on":"") : undefined} onClick={()=>{ setSettingsSection(s.id); setSettingsFolder(null); }}' % V)
rep('<span style={{width:32,height:32,borderRadius:8,background:on?"rgba(255,255,255,0.18)":T.muted,',
    '<span className={%s ? "vset-ic" : undefined} style={{width:32,height:32,borderRadius:8,background:on?"rgba(255,255,255,0.18)":T.muted,' % V)
rep('flexShrink:0}}>{s.icon}</span>', 'flexShrink:0}}>{%s ? skin.settings.icon(s.id, s.icon) : s.icon}</span>' % V)
rep('<button key={f.id} onClick={()=>{ if (!settingsSection',
    '<button key={f.id} className={%s ? "vset-fol"+(on?" on":"") : undefined} onClick={()=>{ if (!settingsSection' % V)
rep('{curSec !== "roster" && <h3 style={{', '{curSec !== "roster" && <h3 className="vset-h3" style={{')
# appearance: theme cards
R, n = re.subn(r'(<div) (style=\{\{display:"flex",flexDirection:"column",gap:10\}\}>)(\s*\{Object\.values\(THEMES\))',
               lambda mm: '<div className={%s ? "vset-themes" : undefined} %s%s' % (V, mm.group(2), mm.group(3)), R)
if n != 1: print("ABORT: themes list", n); sys.exit(1)
rep('<div key={theme.id} onClick={() => setThemeId(theme.id)}',
    '<div key={theme.id} className={%s ? "vset-theme"+(isActive?" on":"") : undefined} onClick={() => setThemeId(theme.id)}' % V)
rep('<div style={{fontSize:13, fontWeight:800, color:T.text, marginBottom:4, paddingLeft:2}}>Appearance</div>',
    '{!%s && <div style={{fontSize:13, fontWeight:800, color:T.text, marginBottom:4, paddingLeft:2}}>Appearance</div>}' % V)
# season notice
rep('background:si.open?T.accent+"12":"#F6EEE3",border:`1px solid ${si.open?T.accent+"40":"#E8D6BD"}`',
    'background:si.open?T.accent+"12":(%s ? skin.settings.warnBg(T) : "#F6EEE3"),border:`1px solid ${si.open?T.accent+"40":(%s ? skin.settings.warnLn(T) : "#E8D6BD")}`' % (V, V))
# hours toggle
rep('background:h.closed?"#E0DAD2":"#4CAF7D",border:"none"',
    'background:%s ? skin.settings.toggle(T,h.closed) : (h.closed?"#E0DAD2":"#4CAF7D"),border:"none"' % V)
rep('background:"white",transition:"left 0.2s"',
    'background:%s ? (h.closed ? T.sub : skin.settings.knob(T)) : "white",transition:"left 0.2s"' % V)
# import backup label (blue -> ghost)
rep('<label style={{display:"block",width:"100%",background:"#EBF5FF",color:"#3A9BE8",border:"1.5px solid #3A9BE830",',
    '<label style={{display:"block",width:"100%%",...(%s ? skin.settings.ghostFile(T) : {background:"#EBF5FF",color:"#3A9BE8",border:"1.5px solid #3A9BE830"}),' % V)
# print preview stays paper
rep('<div style={{background:"#F4F5F2",margin:"-16px"', '<div className="vset-keep" style={{background:"#F4F5F2",margin:"-16px"')
R = R.replace('"#2D6A4F"', '(%s ? skin.settings.good(T) : "#2D6A4F")' % V)
R = R.replace('"#A93226"', '(%s ? skin.settings.bad(T) : "#A93226")' % V)
s = s[:a] + R + s[b:]
open(path, "w").write(s)
print("patched:", path)
