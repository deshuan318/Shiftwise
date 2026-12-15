import sys, re
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "skin.schedule" in s or "skin?.schedule" in s: print("Already patched."); sys.exit(0)
if "getSkin" not in s: print("ABORT: run patch_skin_overview.py first"); sys.exit(1)
SK="skin?.schedule"
def rx(a):  # exact text, but any run of whitespace/newlines between lines matches
    parts=[re.escape(x.strip()) for x in a.strip().split("\n")]
    return r"\s*".join(parts)
def rep(a,b,text=None,count=1):
    global s
    t = s if text is None else text
    m=list(re.finditer(rx(a),t))
    if len(m)!=count: print("ABORT: anchor count",len(m),"expected",count,"for",a.strip()[:90]); sys.exit(1)
    out=t
    for mm in reversed(m): out=out[:mm.start()]+b+out[mm.end():]
    if text is None: s=out
    return out

# ---- sub-tabs, stat strip tiles ----
rep('''background:schedSubTab===v?T.dark:T.muted,
      color:schedSubTab===v?"white":T.sub,
      border:"none",borderRadius:8,padding:"8px 18px",
      fontWeight:700,fontSize:13,cursor:"pointer",transition:"all 0.15s"
    }}>{lbl}</button>''',
'''background:schedSubTab===v?T.dark:T.muted,
      color:schedSubTab===v?"white":T.sub,
      border:"none",borderRadius:8,padding:"8px 18px",
      fontWeight:700,fontSize:13,cursor:"pointer",transition:"all 0.15s",
      ...(%s ? %s.subTab(T, schedSubTab===v) : null)
    }}>{%s ? lbl.replace(/^\\S+\\s/, "") : lbl}</button>''' % (SK,SK.replace("?",""),SK))
rep('''const tile = tone => ({background:TONES[tone].bg,backgroundImage:TONES[tone].glow||"none",borderRadius:T.radius,padding:"12px 16px",position:"relative",minWidth:0,display:"flex",flexDirection:"column"});''',
'''const tile = (tone, first) => %s ? skin.schedule.tile(T, TONES[tone], first) : ({background:TONES[tone].bg,backgroundImage:TONES[tone].glow||"none",borderRadius:T.radius,padding:"12px 16px",position:"relative",minWidth:0,display:"flex",flexDirection:"column"});''' % SK)
rep('<div style={tile(budgetTone)}>','<div style={tile(budgetTone,true)}>')
rep('const num = tone => ({fontSize:24,lineHeight:"30px",height:30,fontWeight:800,marginTop:4,',
    'const num = tone => ({...(%s ? {fontSize:34,lineHeight:"40px",height:40} : {fontSize:24,lineHeight:"30px",height:30}),fontWeight:800,marginTop:4,' % SK)

# ---- alternate row colour (weekly grid and timesheet grid share this line) ----
rep('''<tr key={emp.id} style={{borderBottom:`1px solid ${T.border}`,background:ei%2===0?T.surface:"#FDFCFA"}}>''',
    '''<tr key={emp.id} style={%s ? skin.schedule.row(T,ei) : {borderBottom:`1px solid ${T.border}`,background:ei%%2===0?T.surface:"#FDFCFA"}}>''' % SK, count=2)

# ---- page wrapper class + css ----
rep('''{tab==="grid" && (
            <div>
              {/* Schedule / Timesheet sub-tabs */}''',
'''{tab==="grid" && (
            <div className={%s ? "vsch" : undefined}>
              {%s && <style>{skin.schedule.css(T)}</style>}
              {/* Schedule / Timesheet sub-tabs */}''' % (SK,SK))

# ---- weekly grid: only inside its own region ----
a=s.index('{activeWeek && <div className="grid-scroll" style={{borderRadius:T.radius,boxShadow:T.shadowMd}}>')
b=s.index('{activeWeek && <div style={{marginTop:8,fontSize:11,color:T.sub,textAlign:"center"}}>Tap')
R=s[a:b]
R=rep('<div className="grid-scroll" style={{borderRadius:T.radius,boxShadow:T.shadowMd}}>',
      '<div className="grid-scroll" style={{borderRadius:T.radius,boxShadow:T.shadowMd,...(%s ? skin.schedule.wrap(T) : null)}}>' % SK, R)
R=rep('style={{borderCollapse:"collapse",width:"100%",background:T.surface,minWidth:760,tableLayout:"fixed"}}',
      'style={%s ? skin.schedule.table() : {borderCollapse:"collapse",width:"100%%",background:T.surface,minWidth:760,tableLayout:"fixed"}}' % SK, R)
R=rep('<tr style={{background:T.dark}}>','<tr style={{background:%s ? "transparent" : T.dark}}>' % SK, R, count=2)
R=rep('''<th style={{padding:"13px 16px",textAlign:"left",color:"#777",fontSize:11,fontWeight:700,letterSpacing:"0.08em"}}>EMPLOYEE</th>''',
      '''<th style={%s ? skin.schedule.thEmp(T) : {padding:"13px 16px",textAlign:"left",color:"#777",fontSize:11,fontWeight:700,letterSpacing:"0.08em"}}>EMPLOYEE</th>''' % SK, R)
R=rep('''<th key={d} style={{padding:"12px 6px",textAlign:"center",color:"white",fontSize:13,fontWeight:700,background:isToday?T.accent:"transparent",borderRadius:isToday?"8px 8px 0 0":0}}>
                              <div>{d}</div>
                              <div style={{fontSize:10,color:isToday?"rgba(255,255,255,0.85)":"#777",fontWeight:isToday?700:400,marginTop:2}}>{isToday?"Today":activeWkObj?dl(activeWkObj.dates[i]):""}</div>
                              {dh>0&&<div style={{fontSize:10,color:T.accent,fontWeight:700,marginTop:2}}>{dh}h</div>}''',
'''<th key={d} style={%s ? skin.schedule.th(T,isToday) : {padding:"12px 6px",textAlign:"center",color:"white",fontSize:13,fontWeight:700,background:isToday?T.accent:"transparent",borderRadius:isToday?"8px 8px 0 0":0}}>
                              <div style={%s ? skin.schedule.dayName(T,isToday) : undefined}>{d}</div>
                              <div style={%s ? skin.schedule.dayDate(T,isToday) : {fontSize:10,color:isToday?"rgba(255,255,255,0.85)":"#777",fontWeight:isToday?700:400,marginTop:2}}>{%s && isToday && <span aria-hidden="true" style={skin.schedule.dot}/>}{isToday?"Today":activeWkObj?dl(activeWkObj.dates[i]):""}</div>
                              {dh>0&&<div style={%s ? skin.schedule.dayH(T) : {fontSize:10,color:T.accent,fontWeight:700,marginTop:2}}>{dh}h</div>}''' % (SK,SK,SK,SK,SK), R)
R=rep('''<th style={{padding:"12px 8px",textAlign:"center",color:T.accent,fontSize:11,fontWeight:700,letterSpacing:"0.06em"}}>HRS</th>''',
      '''<th style={%s ? skin.schedule.thHrs(T) : {padding:"12px 8px",textAlign:"center",color:T.accent,fontSize:11,fontWeight:700,letterSpacing:"0.06em"}}>HRS</th>''' % SK, R)
R=rep('''style={{background:emp.color,color:"white",borderRadius:10,padding:"8px 6px",cursor:"grab",fontSize:11,lineHeight:1.4,transition:"opacity 0.12s",opacity:draggedShift?.empId===emp.id&&draggedShift?.dayIdx===di?0.4:1,minHeight:46,display:"flex",flexDirection:"column",justifyContent:"center"}}>''',
      '''style={%s ? skin.schedule.shift(T, st.color, draggedShift?.empId===emp.id&&draggedShift?.dayIdx===di) : {background:emp.color,color:"white",borderRadius:10,padding:"8px 6px",cursor:"grab",fontSize:11,lineHeight:1.4,transition:"opacity 0.12s",opacity:draggedShift?.empId===emp.id&&draggedShift?.dayIdx===di?0.4:1,minHeight:46,display:"flex",flexDirection:"column",justifyContent:"center"}}>''' % SK, R)
R=rep('''<div style={{background:"rgba(255,255,255,0.22)",borderRadius:4,padding:"2px 6px",fontSize:9,fontWeight:800,marginBottom:4,letterSpacing:"0.05em",color:"white"}}>
                                          {types.length>1?`${st.label} +${types.length-1}`:st.label.toUpperCase()}''',
'''<div style={%s ? skin.schedule.chip(T) : {background:"rgba(255,255,255,0.22)",borderRadius:4,padding:"2px 6px",fontSize:9,fontWeight:800,marginBottom:4,letterSpacing:"0.05em",color:"white"}}>
                                          {types.length>1?`${st.label} +${types.length-1}`:(%s ? st.label : st.label.toUpperCase())}''' % (SK,SK), R)
R=rep('''<div style={{fontWeight:800,fontSize:12}}>{fmt(shift.start)}</div>
                                        <div style={{opacity:0.85,fontSize:11}}>–{fmt(shift.end)}</div>
                                        <div style={{fontWeight:800,fontSize:13,marginTop:3}}>{h}h</div>''',
'''{%s ? <div style={skin.schedule.time}>{fmt(shift.start)}–{fmt(shift.end)}</div> : <>
                                        <div style={{fontWeight:800,fontSize:12}}>{fmt(shift.start)}</div>
                                        <div style={{opacity:0.85,fontSize:11}}>–{fmt(shift.end)}</div></>}
                                        <div style={%s ? skin.schedule.hrsLine(T) : {fontWeight:800,fontSize:13,marginTop:3}}>{h}h</div>''' % (SK,SK), R)
R=rep('''<div style={{fontWeight:800,fontSize:15,color:overAvail||wH>40?"#C0392B":T.text}}>{wH}h</div>''',
      '''<div style={{fontWeight:800,fontSize:15,color:overAvail||wH>40?(%s ? skin.schedule.warn(T) : "#C0392B"):T.text}}>{wH}h</div>''' % SK, R)
R=rep('''{!overAvail&&wH>40&&<div style={{fontSize:9,color:UI.bad,fontWeight:700,marginTop:2}}>OT</div>}''',
      '''{!overAvail&&wH>40&&<div style={{fontSize:9,color:%s ? skin.schedule.warn(T) : UI.bad,fontWeight:%s ? 800 : 700,marginTop:2}}>{%s ? "OVERTIME" : "OT"}</div>}''' % (SK,SK,SK), R)
R=rep('''{avail>0&&<div style={{fontSize:10,color:overAvail?"#C0392B":wH>=avail*0.85?"#E8A93A":T.sub,fontWeight:600,marginTop:1}}>/{avail}h</div>}''',
      '''{avail>0&&<div style={{fontSize:10,color:overAvail?(%s ? skin.schedule.warn(T) : "#C0392B"):wH>=avail*0.85?"#E8A93A":T.sub,fontWeight:600,marginTop:1}}>/{avail}h</div>}''' % SK, R)
R=rep('''<td style={{padding:"13px 16px",color:"#777",fontWeight:700,fontSize:11,letterSpacing:"0.06em"}}>TOTALS</td>''',
      '''<td style={{padding:"13px 16px",color:%s ? skin.schedule.thEmp(T).color : "#777",fontWeight:700,fontSize:11,letterSpacing:"0.06em"}}>TOTALS</td>''' % SK, R)
s=s[:a]+R+s[b:]
# legend before the hint line
rep('{activeWeek && <div style={{marginTop:8,fontSize:11,color:T.sub,textAlign:"center"}}>Tap',
    '''{%s && activeWeek && <div style={skin.schedule.legend(T)}>{SHIFT_TYPES.map(st=><span key={st.id} style={{display:"inline-flex",alignItems:"center",gap:7}}><span aria-hidden="true" style={{width:4,height:14,borderRadius:2,background:st.color}}/>{st.label}</span>)}</div>}
                {activeWeek && <div style={{marginTop:8,fontSize:11,color:T.sub,textAlign:"center"}}>Tap''' % SK)
open(p,"w").write(s); print("patched:",p)
