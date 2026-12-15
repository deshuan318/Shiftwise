import sys
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "skin.topBar" in s or "skin?.topBar" in s: print("Already patched."); sys.exit(0)
if "getSkin" not in s: print("ABORT: run patch_skin_overview.py first"); sys.exit(1)
def rep(a,b):
    global s
    n=s.count(a)
    if n!=1: print("ABORT: anchor count",n,"for",a[:80]); sys.exit(1)
    s=s.replace(a,b)
TB="skin?.topBar"
rep('''        <div style={{background:T.dark,position:"sticky",top:0,zIndex:400,borderBottom:"1px solid #2A2A2A"}}>''',
'''        <div className={%s ? "vtop" : undefined} style={%s ? skin.topBar.bar(T) : {background:T.dark,position:"sticky",top:0,zIndex:400,borderBottom:"1px solid #2A2A2A"}}>
          {%s && <style>{skin.topBar.css(T)}</style>}''' % (TB,TB,TB))
rep('''<div style={{width:40,height:40,background:T.accent,borderRadius:11,display:"flex",alignItems:"center",justifyContent:"center",fontSize:21,flexShrink:0}}>📅</div>''',
'''<div style={%s ? skin.topBar.logo(T) : {width:40,height:40,background:T.accent,borderRadius:11,display:"flex",alignItems:"center",justifyContent:"center",fontSize:21,flexShrink:0}}>{%s ? "V" : "📅"}</div>''' % (TB,TB))
rep('''style={{background:"transparent",border:"none",color:"white",fontSize:19,fontWeight:700,outline:"none",width:210}}''',
'''style={{background:"transparent",border:"none",color:"white",fontSize:19,fontWeight:700,outline:"none",width:210}}''')
rep('''                <button key={t.key} onClick={()=>setTab(t.key)} className="nav-tab-btn" style={{
                  background:tab===t.key?T.accent:"transparent",
                  color:tab===t.key?"white":"#888",
                  border:"none",borderRadius:10,padding:"10px 16px",
                  cursor:"pointer",fontWeight:600,fontSize:14.5,whiteSpace:"nowrap",transition:"all 0.15s"
                }}>{t.icon} {t.label}</button>''',
'''                <button key={t.key} onClick={()=>setTab(t.key)} className="nav-tab-btn" aria-current={tab===t.key ? "page" : undefined} style={%s ? skin.topBar.tab(T, tab===t.key) : {
                  background:tab===t.key?T.accent:"transparent",
                  color:tab===t.key?"white":"#888",
                  border:"none",borderRadius:10,padding:"10px 16px",
                  cursor:"pointer",fontWeight:600,fontSize:14.5,whiteSpace:"nowrap",transition:"all 0.15s"
                }}>{%s ? (tab===t.key && <span aria-hidden="true" style={skin.topBar.dot}/>) : t.icon} {t.label}</button>''' % (TB,TB))
open(p,"w").write(s); print("patched:",p)
