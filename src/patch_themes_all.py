import sys,re
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "verix_dark" in s: print("Already patched."); sys.exit(0)
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: print("ABORT: anchor count",n,"expected",cnt,"for",a[:70]); sys.exit(1)
    s=s.replace(a,b)

# ---------- 1. themes
DARK_UI='''ui:{ ink:"#F7F4EE", sub:"#A9B3AB", line:"rgba(247,244,238,0.10)", panel:"#0D1711", card:"#0D1711", soft:"#101C15", track:"#243329",
      text:"#F7F4EE", heading:"#6EE7B7", up:"#6EE7B7", down:"#F08A7E", bad:"#F08A7E", badText:"#F5A39A",
      badBg:"rgba(240,138,126,0.14)", warnBg:"rgba(242,184,102,0.14)", goodBg:"rgba(34,197,94,0.14)", infoBg:"rgba(110,168,232,0.14)", seg:"rgba(247,244,238,0.08)",
      pastels:["#14241B","#16241C","#132A1D","#1D2517"],
      tones:{ good:{bg:"rgba(34,197,94,0.12)",lab:"#6EE7B7",num:"#F7F4EE",glow:"radial-gradient(260px 150px at 100% 115%, rgba(34,197,94,0.30), rgba(34,197,94,0) 70%)"},
              warn:{bg:"rgba(242,184,102,0.12)",lab:"#F2B866",num:"#F7F4EE",glow:"radial-gradient(260px 150px at 100% 115%, rgba(242,184,102,0.22), rgba(242,184,102,0) 70%)"},
              bad:{bg:"rgba(240,138,126,0.13)",lab:"#F5A39A",num:"#F7F4EE",glow:"radial-gradient(260px 150px at 100% 115%, rgba(240,138,126,0.24), rgba(240,138,126,0) 70%)"} } },
    cpal:{ blue:"#14241B", lav:"#16241C", mint:"#16301F", sand:"#1D2517", panel:"#0D1711", ink:"#F7F4EE", sub:"#A9B3AB", line:"rgba(247,244,238,0.10)" },
    kpiGlow:"radial-gradient(420px 240px at 95% 115%, rgba(34,197,94,0.34), rgba(34,197,94,0) 70%)",
    navCss:".bottom-nav{background:#0A120D !important;border-top:1px solid rgba(247,244,238,0.10) !important}.bottom-nav button{color:rgba(247,244,238,0.55) !important}.bottom-nav button.active{color:#22C55E !important}",'''
LIGHT_UI='''ui:{ card:"#FFFDF8", panel:"#FFFDF8", soft:"#F4F1EA", heading:"#1B4332",
      pastels:["#E4F0E6","#EAF1E4","#E4F3EC","#F1EEDF"],
      tones:{ good:{bg:"#E4F3E8",lab:"#157A47",num:"#0F3B25",glow:"radial-gradient(260px 150px at 100% 115%, rgba(34,197,94,0.28), rgba(34,197,94,0) 70%)"},
              warn:{bg:"#F6EAD3",lab:"#8A4B1E",num:"#412402",glow:"radial-gradient(260px 150px at 100% 115%, rgba(232,169,58,0.28), rgba(232,169,58,0) 70%)"},
              bad:{bg:"#F7E1DB",lab:"#A32D2D",num:"#501313",glow:"radial-gradient(260px 150px at 100% 115%, rgba(192,57,43,0.18), rgba(192,57,43,0) 70%)"} } },
    cpal:{ blue:"#E4F0E6", lav:"#EAF1E4", mint:"#DDEFE2", sand:"#F1EEDF", panel:"#FFFDF8" },
    kpiGlow:"radial-gradient(420px 240px at 95% 115%, rgba(34,197,94,0.30), rgba(34,197,94,0) 70%)",'''
NEW='''  verix_dark: {
    id:"verix_dark", name:"Verix Dark", tagline:"Near-black + Emerald",
    desc:"Cinematic and focused. Light is kept for key numbers and Verix.",
    preview: { bg:"#050A07", accent:"#22C55E", dark:"#1C2B22" },
    bg:"#050A07", surface:"#0D1711", dark:"#1C2B22",
    accent:"#22C55E", muted:"#16241B", border:"rgba(247,244,238,0.10)",
    text:"#F7F4EE", sub:"#A9B3AB", radius:18, orb:true,
    bgImage:"radial-gradient(900px 520px at 85% -10%, rgba(34,197,94,0.10), rgba(34,197,94,0) 70%)",
    shadow:"inset 0 1px 0 rgba(247,244,238,0.08), 0 8px 24px rgba(0,0,0,0.45)", shadowMd:"inset 0 1px 0 rgba(247,244,238,0.09), 0 14px 36px rgba(0,0,0,0.55)",
    '''+DARK_UI+'''
  },
  verix_light: {
    id:"verix_light", name:"Verix Light", tagline:"Cream + Emerald",
    desc:"The same look on a light canvas.",
    preview: { bg:"#F7F4EE", accent:"#22C55E", dark:"#1C2B22" },
    bg:"#F7F4EE", surface:"#FFFDF8", dark:"#1C2B22",
    accent:"#157A47", muted:"#E9F2EA", border:"rgba(28,43,34,0.10)",
    text:"#1C2B22", sub:"#5B6A5F", radius:18, orb:true,
    bgImage:"radial-gradient(900px 520px at 85% -10%, rgba(34,197,94,0.12), rgba(34,197,94,0) 70%)",
    shadow:"inset 0 1px 0 rgba(255,255,255,0.9), 0 6px 20px rgba(28,43,34,0.08)", shadowMd:"0 12px 32px rgba(28,43,34,0.14)",
    '''+LIGHT_UI+'''
  },
'''
rep('''    shadow:"0 1px 6px rgba(0,0,0,0.07)", shadowMd:"0 4px 16px rgba(0,0,0,0.10)",
  },
};

// UI Batch 27''','''    shadow:"0 1px 6px rgba(0,0,0,0.07)", shadowMd:"0 4px 16px rgba(0,0,0,0.10)",
  },
'''+NEW+'''};

// UI Batch 27''')

# ---------- 2. theme-aware UI object
rep('''  up: "#1F6B48", down: "#A93226",
};''','''  up: "#1F6B48", down: "#A93226",
  card:"#FFFFFF", soft:"#F7F7F5", track:"#E8E6E1", text:"#1C1C1C", heading:"#1B4332",
  bad:"#C0392B", badText:"#991B1B", badBg:"#FDECEA", warnBg:"#FEF3E2", goodBg:"#E8F4EE", infoBg:"#EBF5FF", seg:"rgba(255,255,255,0.7)",
  tones:{ good:{bg:"#EAF3DE",lab:"#3B6D11",num:"#173404"}, warn:{bg:"#FAEEDA",lab:"#854F0B",num:"#412402"}, bad:{bg:"#FCEBEB",lab:"#A32D2D",num:"#501313"} },
};
const UI_DEFAULT = { ...UI };''')
rep('  const T = THEMES[themeId] || THEMES.fieldwork;','  const T = THEMES[themeId] || THEMES.fieldwork;\n  Object.assign(UI, UI_DEFAULT, T.ui || {});')
rep('<div style={{minHeight:"100vh",width:"100%",background:T.bg,color:T.text}}>\n      <style>{CSS}</style>','<div style={{minHeight:"100vh",width:"100%",background:T.bg,backgroundImage:T.bgImage||"none",backgroundAttachment:"fixed",color:T.text}}>\n      <style>{CSS}</style>\n      {T.navCss && <style>{T.navCss}</style>}')
rep('const wet = themeId === "commander" ?','const wet = (themeId === "commander" || themeId === "verix_dark") ?')

# ---------- 3. Overview palette, KPI glow, tones
rep('panel:"#F7F8F6", ink:"#1C2B22", sub:"#5E6B63", line:"#E6E8E4" };','panel:"#F7F8F6", ink:"#1C2B22", sub:"#5E6B63", line:"#E6E8E4", ...(T.cpal || {}) };')
rep('const kpi = bg => ({ background: bg, borderRadius: 18,','const kpi = bg => ({ background: bg, backgroundImage: (T.kpiGlow && bg === C.mint) ? T.kpiGlow : "none", borderRadius: 18,')
rep('''                  const TONES = {
                    good:{bg:"#EAF3DE",lab:"#3B6D11",num:"#173404"},
                    warn:{bg:"#FAEEDA",lab:"#854F0B",num:"#412402"},
                    bad:{bg:"#FCEBEB",lab:"#A32D2D",num:"#501313"},
                    none:{bg:T.muted,lab:T.sub,num:T.text},
                  };''','''                  const TONES = { ...UI.tones, none:{bg:T.muted,lab:T.sub,num:T.text} };''')
rep('const tile = tone => ({background:TONES[tone].bg,borderRadius:T.radius,','const tile = tone => ({background:TONES[tone].bg,backgroundImage:TONES[tone].glow||"none",borderRadius:T.radius,')

# ---------- 4. replace fixed light colors (skip the print views)
lines=s.split("\n")
pr=[i for i,l in enumerate(lines) if "ref={printRef}" in l]
lo,hi=(pr[0]-10,pr[-1]+215) if pr else (-1,-1)
MAP_BG={"#FFFFFF":"card","#fff":"card","white":"card","#FDECEA":"badBg","#FEF3E2":"warnBg","#FDF5E6":"warnBg","#F6EEE3":"warnBg","#F3EBDA":"warnBg",
 "#E8F4EE":"goodBg","#F0FFF4":"goodBg","#E8F5E9":"goodBg","#EAF4EF":"goodBg","#EEF3EF":"goodBg","#DCE8DF":"goodBg","#EBF5FF":"infoBg",
 "#F7F7F5":"soft","#FAFAFA":"soft","#FDFCFA":"soft","#F7F8F6":"soft","#FFFCF5":"soft",
 "#E8E6E1":"track","#E0DAD2":"track","#F0EEE9":"track","#F2F0EA":"track"}
MAP_COLOR={"#1A1A18":"text","#1C1C1C":"text","#3A3A3A":"text","#1B4332":"heading","#234733":"heading","#991B1B":"badText","#C0392B":"bad"}
BORDERS=["#E8E6E1","#E8E4DF","#E6E8E4","#DDD8CE","#E0E3E7","#E4E0DA","#DAD7D0","#E6E3DC","#ECE9E1","#E8D6BD"]
n_sub=0
t0=next(i for i,l in enumerate(lines) if l.startswith("const THEMES = {"))
t1=next(i for i,l in enumerate(lines) if l.startswith("// UI Batch 27"))
for i,l in enumerate(lines):
    if lo<=i<=hi or t0<=i<=t1: continue
    if i<t0: continue  # module-level constants above the themes stay as they are
    o=l
    if "width:22,height:22" in l or "width:16,height:16" in l: pass  # toggle knobs stay white
    else:
        for k,v in MAP_BG.items():
            l=re.sub(r'(\bbackground\s*:\s*)"'+re.escape(k)+r'"',r'\1UI.'+v,l,flags=re.I)
    for k,v in MAP_COLOR.items():
        l=re.sub(r'(\bcolor\s*:\s*)"'+re.escape(k)+r'"',r'\1UI.'+v,l,flags=re.I)
    for k in BORDERS:
        l=re.sub(r'(\b(?:border|borderTop|borderBottom|borderLeft|borderRight)\s*:\s*)"([^"`$\n]*?)'+re.escape(k)+r'\b([^"`$\n]*?)"',lambda m:m.group(1)+"`"+m.group(2)+"${UI.line}"+m.group(3)+"`",l,flags=re.I)
    l=l.replace('background: "rgba(255,255,255,0.7)"','background: UI.seg')
    if l!=o: n_sub+=1
    lines[i]=l
s="\n".join(lines)
open(p,"w").write(s); print("patched:",p,"| lines changed:",n_sub)
