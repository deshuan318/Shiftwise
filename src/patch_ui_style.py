#!/usr/bin/env python3
# Layout style (Verix / Classic) as its own choice in Settings > Appearance, separate from colours.
# Usage: python3 src/patch_ui_style.py [src/App.jsx]
import sys
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path).read()
if "setUiStyle" in s:
    print("Already patched."); sys.exit(0)

def one(old, new):
    global s
    n = s.count(old)
    if n != 1: print(f"ABORT: expected 1, found {n} for:\n  {old[:100]}"); sys.exit(1)
    s = s.replace(old, new)

one('import { getSkin } from "./skins/index.js";', 'import { getSkin, setSkinMode } from "./skins/index.js";')
one("  const T = THEMES[themeId] || THEMES.fieldwork;\n",
    '  const [uiStyle, setUiStyle] = useState(() => { try { return localStorage.getItem("sw_ui") === "classic" ? "classic" : "verix"; } catch { return "verix"; } });\n'
    "  const T = THEMES[themeId] || THEMES.fieldwork;\n")
one("  const skin = getSkin(T);", "  setSkinMode(uiStyle);\n  const skin = getSkin(T);")
one('    try { localStorage.setItem("sw_theme", themeId); } catch {}\n  }, [themeId]);\n',
    '    try { localStorage.setItem("sw_theme", themeId); } catch {}\n  }, [themeId]);\n  useEffect(() => {\n    try { localStorage.setItem("sw_ui", uiStyle); } catch {}\n  }, [uiStyle]);\n')
one('<div style={{fontSize:12, color:T.sub, marginBottom:12, paddingLeft:2}}>Choose a color scheme.</div>',
'''<div style={{fontSize:12, color:T.sub, marginBottom:8, paddingLeft:2, fontWeight:700}}>Layout</div>
                      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:10,marginBottom:22}}>
                        {[["verix","Verix","New layout: glass cards, pill tabs, cleaner schedule."],["classic","Classic","The original layout."]].map(([id,nm,ds])=>{
                          const on = uiStyle === id;
                          return (
                            <div key={id} role="button" tabIndex={0} aria-pressed={on} className={skin?.settings ? "vset-lay"+(on?" on":"") : undefined}
                              onClick={()=>setUiStyle(id)} onKeyDown={e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); setUiStyle(id); } }}
                              style={{cursor:"pointer",borderRadius:T.radius,padding:"12px 14px",border:`2px solid ${on?T.accent:T.border}`,background:T.surface,boxShadow:on?`0 0 0 3px ${T.accent}28`:"none"}}>
                              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                                <span style={{fontWeight:800,fontSize:13,color:T.text}}>{nm}</span>
                                {on && <span style={{fontSize:11,fontWeight:800,color:T.accent}}>● Active</span>}
                              </div>
                              <div style={{fontSize:11,color:T.sub,marginTop:4}}>{ds}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div style={{fontSize:12, color:T.sub, marginBottom:8, paddingLeft:2, fontWeight:700}}>Colors</div>''')
open(path, "w").write(s)
print("patched:", path)
