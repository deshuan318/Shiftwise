import sys
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "onInk" in s: print("Already patched."); sys.exit(0)
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: print("ABORT: anchor count",n,"expected",cnt,"for",a[:80]); sys.exit(1)
    s=s.replace(a,b)
rep('seg:"rgba(255,255,255,0.7)",\n  tones:{ good:','seg:"rgba(255,255,255,0.7)", onInk:"white",\n  tones:{ good:')
rep('seg:"rgba(247,244,238,0.08)",','seg:"rgba(247,244,238,0.08)", onInk:"#050A07",')
rep('payrollMode === m ? "white" : C.sub','payrollMode === m ? UI.onInk : C.sub')
rep('laborPctMode === m ? "white" : C.sub','laborPctMode === m ? UI.onInk : C.sub')
# the white frame around Overview: follow the theme, and disappear when a skin draws its own cards
rep('<div className="ov-main ov-frame">','<div className="ov-main ov-frame" style={skin?.OverviewKpis ? { background: "transparent", border: "none", boxShadow: "none", padding: 0 } : { background: UI.card, borderColor: UI.line }}>')
open(p,"w").write(s); print("patched:",p)
