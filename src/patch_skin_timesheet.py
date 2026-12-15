# Timesheet skin. Run after patch_skin_schedule.py (part 1). Only touches the Timesheet sub-tab.
import sys, re
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "ts-head" in s: print("Already patched."); sys.exit(0)
if "skin?.schedule" not in s: print("ABORT: run patch_skin_schedule.py first"); sys.exit(1)
SK="skin?.schedule"
def rx(a):
    return r"\s*".join(re.escape(x.strip()) for x in a.strip().split("\n"))
def rep(a,b,text,count=1):
    m=list(re.finditer(rx(a),text))
    if len(m)!=count: print("ABORT: anchor count",len(m),"expected",count,"for",a.strip()[:90]); sys.exit(1)
    out=text
    for mm in reversed(m): out=out[:mm.start()]+b+out[mm.end():]
    return out
a=s.index("// ── MAIN RENDER ──"); b=s.index("{/* Timesheet History */}",a)
R=s[a:b]
# header: title + week picker + action buttons
R=rep('<div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",marginBottom:14}}>',
'''<div className={%s ? "ts-head" : undefined} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",marginBottom:14}}>
      {%s && <div className="sw-title" style={skin.schedule.title.wrap}>
        <div style={skin.schedule.title.kicker(T)}>Timesheet</div>
        <div style={skin.schedule.title.range(T)}>{tsWkLabel}</div>
        <input type="date" aria-label="Choose a week" value={tsWeekStart} onChange={e=>setTsWeekStart(getSunday(e.target.value))}
          style={{opacity:0,position:"absolute",inset:0,cursor:"pointer",width:"100%%",height:"100%%"}}/>
      </div>}''' % (SK,SK), R)
R=rep('<div style={{display:"flex",alignItems:"center",borderRadius:9,overflow:"hidden",border:`2px solid ${T.accent}`,boxShadow:`0 0 0 2px ${T.accent}28`}}>',
      '<div className="sw-dpick" style={{display:"flex",alignItems:"center",borderRadius:9,overflow:"hidden",border:`2px solid ${T.accent}`,boxShadow:`0 0 0 2px ${T.accent}28`}}>', R)
R=rep('<div style={{background:T.surface,borderRadius:T.radius,padding:"8px 14px",fontSize:12,border:`1px solid ${T.border}`,display:"flex",gap:12,alignItems:"center"}}>',
      '<div className="ts-sum" style={{background:T.surface,borderRadius:T.radius,padding:"8px 14px",fontSize:12,border:`1px solid ${T.border}`,display:"flex",gap:12,alignItems:"center"}}>', R)
R=rep('<span style={{color:"#4CAF7D",fontWeight:700}}>{totalApprovedHrs.toFixed(1)}h</span>',
      '<span style={{color:%s ? skin.schedule.good(T) : "#4CAF7D",fontWeight:700}}>{totalApprovedHrs.toFixed(1)}h</span>' % SK, R)
R=rep('''<button onClick={async ()=>{
            const updates = {};''','''<button className="ts-approve" onClick={async ()=>{
            const updates = {};''', R)
R=rep('<button onClick={()=>exportTimesheetCSV(tsWkDates, tsWkLabel)}','<button className="sw-ghost" onClick={()=>exportTimesheetCSV(tsWkDates, tsWkLabel)}', R)
R=rep('<button onClick={lockAndSave}','<button className="sw-pub" onClick={lockAndSave}', R)
# grid
R=rep('<div className="grid-scroll" style={{borderRadius:T.radius,boxShadow:T.shadowMd,marginBottom:14}}>',
      '<div className="grid-scroll" style={{borderRadius:T.radius,boxShadow:T.shadowMd,marginBottom:14,...(%s ? skin.schedule.wrap(T) : null)}}>' % SK, R)
R=rep('style={{borderCollapse:"collapse",width:"100%",background:T.surface,minWidth:760,tableLayout:"fixed"}}',
      'style={%s ? skin.schedule.table() : {borderCollapse:"collapse",width:"100%%",background:T.surface,minWidth:760,tableLayout:"fixed"}}' % SK, R)
R=rep('<tr style={{background:T.dark}}>','<tr style={{background:%s ? "transparent" : T.dark}}>' % SK, R, count=2)
R=rep('''<th style={{padding:"13px 16px",textAlign:"left",color:"#777",fontSize:11,fontWeight:700,letterSpacing:"0.08em"}}>EMPLOYEE</th>''',
      '''<th style={%s ? skin.schedule.thEmp(T) : {padding:"13px 16px",textAlign:"left",color:"#777",fontSize:11,fontWeight:700,letterSpacing:"0.08em"}}>{%s ? "" : "EMPLOYEE"}</th>''' % (SK,SK), R)
R=rep('''<th key={dateStr} style={{padding:"12px 6px",textAlign:"center",color:"white",fontSize:13,fontWeight:700,background:isToday?T.accent:"transparent",borderRadius:isToday?"8px 8px 0 0":0}}>
                    <div>{DAYS[i]}</div>
                    <div style={{fontSize:10,color:isToday?"rgba(255,255,255,0.85)":"#777",fontWeight:isToday?700:400,marginTop:2}}>{isToday?"Today":dl(new Date(dateStr+"T00:00:00"))}</div>
                    {dayTotal>0&&<div style={{fontSize:10,color:isToday?"white":T.accent,fontWeight:700,marginTop:2}}>{parseFloat(dayTotal.toFixed(1))}h</div>}''',
'''<th key={dateStr} style={%s ? skin.schedule.th(T,isToday) : {padding:"12px 6px",textAlign:"center",color:"white",fontSize:13,fontWeight:700,background:isToday?T.accent:"transparent",borderRadius:isToday?"8px 8px 0 0":0}}>
                    <div style={%s ? skin.schedule.dayName(T,isToday) : undefined}>{DAYS[i]}</div>
                    <div style={%s ? skin.schedule.dayNum(T,isToday) : {fontSize:10,color:isToday?"rgba(255,255,255,0.85)":"#777",fontWeight:isToday?700:400,marginTop:2}}>{%s ? new Date(dateStr+"T00:00:00").getDate() : (isToday?"Today":dl(new Date(dateStr+"T00:00:00")))}{%s && isToday && <span aria-hidden="true" style={skin.schedule.dot}/>}</div>
                    {dayTotal>0&&<div style={%s ? skin.schedule.dayH(T) : {fontSize:10,color:isToday?"white":T.accent,fontWeight:700,marginTop:2}}>{parseFloat(dayTotal.toFixed(1))}h</div>}''' % (SK,SK,SK,SK,SK,SK), R)
R=rep('''<th style={{padding:"12px 8px",textAlign:"center",color:T.accent,fontSize:11,fontWeight:700,letterSpacing:"0.06em"}}>ACTUAL</th>''',
      '''<th style={%s ? skin.schedule.thHrs(T) : {padding:"12px 8px",textAlign:"center",color:T.accent,fontSize:11,fontWeight:700,letterSpacing:"0.06em"}}>ACTUAL</th>''' % SK, R)
R=rep('''<div style={{width:34,height:34,borderRadius:"50%",background:emp.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13,flexShrink:0}}>{emp.name?emp.name[0].toUpperCase():"?"}</div>''',
      '''<div style={%s ? skin.schedule.avatar(T,emp.color) : {width:34,height:34,borderRadius:"50%%",background:emp.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13,flexShrink:0}}>{%s ? skin.schedule.initials(emp.name) : (emp.name?emp.name[0].toUpperCase():"?")}</div>''' % (SK,SK), R)
R=rep('style={{fontWeight:700,fontSize:13,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",color:T.text}}>{emp.name||"New"}',
      'style={{fontWeight:%s?600:700,fontSize:%s?16:13,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",color:T.text}}>{emp.name||"New"}' % (SK,SK), R)
R=rep('{emp.role&&<div style={{fontSize:11,color:T.sub,whiteSpace:"nowrap"','{emp.role&&!%s&&<div style={{fontSize:11,color:T.sub,whiteSpace:"nowrap"' % SK, R)
# punch blocks
R=rep('''style={{...boxBase,background:emp.color,color:"white",padding:"8px 6px",fontSize:11,lineHeight:1.4,opacity:status==="rejected"?0.55:1,boxShadow:flagColor?`0 0 0 2.5px ${flagColor}`:"none"}}>''',
      '''style={{...boxBase,...(%s ? skin.schedule.tsPunch(T,status,flagColor,onClock) : {background:emp.color,color:"white",padding:"8px 6px",fontSize:11,lineHeight:1.4,opacity:status==="rejected"?0.55:1,boxShadow:flagColor?`0 0 0 2.5px ${flagColor}`:"none"})}}>''' % SK, R)
R=rep('''{chip&&<div style={{background:"rgba(255,255,255,0.22)",borderRadius:4,padding:"2px 6px",fontSize:9,fontWeight:800,marginBottom:4,letterSpacing:"0.05em",whiteSpace:"nowrap",maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis"}}>{chip}</div>}''',
      '''{chip&&<div style={%s ? skin.schedule.tsChip(T,status,onClock) : {background:"rgba(255,255,255,0.22)",borderRadius:4,padding:"2px 6px",fontSize:9,fontWeight:800,marginBottom:4,letterSpacing:"0.05em",whiteSpace:"nowrap",maxWidth:"100%%",overflow:"hidden",textOverflow:"ellipsis"}}>{chip}</div>}''' % SK, R)
R=rep('border:"1.5px dashed #E8A93A",background:UI.warnBg,color:"#9A6510"','border:"1.5px dashed #E8A93A",background:UI.warnBg,color:%s ? skin.schedule.warn(T) : "#9A6510"' % SK, R)
R=rep('<div style={{fontWeight:800,fontSize:15,color:totalActual>40?"#C0392B":T.text}}>','<div style={{fontWeight:800,fontSize:15,color:totalActual>40?(%s ? skin.schedule.warn(T) : "#C0392B"):T.text}}>' % SK, R)
R=rep('{totalActual>40&&<div style={{fontSize:9,color:UI.bad,fontWeight:700,marginTop:2}}>OT</div>}',
      '{totalActual>40&&<div style={{fontSize:9,color:%s ? skin.schedule.warn(T) : UI.bad,fontWeight:%s ? 800 : 700,marginTop:2}}>{%s ? "OVERTIME" : "OT"}</div>}' % (SK,SK,SK), R)
R=rep('<td style={{padding:"13px 16px",color:"#777",fontWeight:700,fontSize:11,letterSpacing:"0.06em"}}>TOTALS</td>',
      '<td style={{padding:"13px 16px",color:%s ? skin.schedule.thEmp(T).color : "#777",fontWeight:700,fontSize:11,letterSpacing:"0.06em"}}>TOTALS</td>' % SK, R)
s=s[:a]+R+s[b:]
open(p,"w").write(s); print("patched:",p)
