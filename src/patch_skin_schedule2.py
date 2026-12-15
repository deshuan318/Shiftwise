# Schedule skin, part 2: page title, pill controls, four tiles, simpler grid, labor cost row.
# Run patch_skin_schedule.py first (it prints "Already patched." if you already did).
import sys, re
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "schedule.title.wrap" in s: print("Already patched."); sys.exit(0)
if "skin?.schedule" not in s: print("ABORT: run patch_skin_schedule.py first"); sys.exit(1)
SK="skin?.schedule"
def rx(a):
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

# ---- title + controls ----
rep('<div className="controls-bar" style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap",padding:"0 0 12px"}}>',
'''<div className="controls-bar" style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap",padding:"0 0 12px"}}>
                  {%s && <div className="sw-title" style={skin.schedule.title.wrap}>
                    <div style={skin.schedule.title.kicker(T)}>Schedule</div>
                    <div style={skin.schedule.title.range(T)}>{activeWeek ? `${dl(weekDatesFromSunday(activeWeek)[0])} – ${dl(weekDatesFromSunday(activeWeek)[6])}` : "Select a week"}</div>
                    <input type="date" aria-label="Choose a week" value={activeWeek?toInputDate(weekDatesFromSunday(activeWeek)[0]):""} onChange={e=>{ const s=getSunday(e.target.value); setWk1Start(s); setActiveWeek(s); setPrintWeek(s); }}
                      style={{opacity:0,position:"absolute",inset:0,cursor:"pointer",width:"100%%",height:"100%%"}}/>
                  </div>}''' % SK)
rep('''<div style={{display:"flex",gap:5}}>
                      {[["daily","Day"],["weekly","Week"],["monthly","Month"]].map(([v,lbl])=>(
                        <Pill key={v} T={T} active={schedView===v} onClick={()=>setSchedView(v)}>{lbl}</Pill>
                      ))}''',
'''<div style={%s ? skin.schedule.seg(T) : {display:"flex",gap:5}}>
                      {[["daily","Day"],["weekly","Week"],["monthly","Month"]].map(([v,lbl])=> %s ? (
                        <button key={v} type="button" onClick={()=>setSchedView(v)} aria-pressed={schedView===v} style={skin.schedule.segBtn(T,schedView===v)}>{lbl}</button>
                      ) : (
                        <Pill key={v} T={T} active={schedView===v} onClick={()=>setSchedView(v)}>{lbl}</Pill>
                      ))}''' % (SK,SK))
_dp='<div style={{display:"flex",alignItems:"center",borderRadius:9,overflow:"hidden",border:`2px solid ${T.accent}`,boxShadow:`0 0 0 2px ${T.accent}28`}}>'
_c0=s.index('<div className="controls-bar"')   # the Schedule tab's own date bar is the first one after this
_k=s.index(_dp,_c0)
s=s[:_k]+_dp.replace('<div style=','<div className="sw-dpick" style=',1)+s[_k+len(_dp):]
rep('<button onClick={()=>setHistoryOpen(true)}','<button className="sw-ghost" onClick={()=>setHistoryOpen(true)}')
rep('<button onClick={()=>setActionsOpen(p=>!p)}','<button className="sw-ghost" onClick={()=>setActionsOpen(p=>!p)}')
rep('<button onClick={()=>{ if(window.confirm("Publish this schedule? It will be saved as a locked version in History.")) publishSchedule(); }}',
    '<button className="sw-pub" onClick={()=>{ if(window.confirm("Publish this schedule? It will be saved as a locked version in History.")) publishSchedule(); }}')

# ---- four tiles ----
rep('const otTone = overtime.length ? "bad" : "good";',
'''const otTone = overtime.length ? "bad" : "good";
                  const chk = (()=>{ if(!%s || !activeWeek) return null; try {
                    if(!Object.keys(businessHours||{}).length) return {unset:true,list:[]};
                    const list=[];
                    DAYS.forEach((day,di)=>{ const h=businessHours[di]; if(!h||h.closed) return;
                      const [oh,om]=h.open.split(":").map(Number), [ch,cm]=h.close.split(":").map(Number);
                      const openDec=oh+om/60, closeDec=ch+cm/60;
                      const ds=employees.map(e=>schedule?.[activeWeek]?.[e.id]?.[di]).filter(Boolean).sort((a,b)=>a.start-b.start);
                      if(!ds.length){ list.push({day,what:"no one scheduled"}); return; }
                      if(ds[0].start>openDec+0.25) list.push({day,what:"open uncovered"});
                      if(Math.max(...ds.map(x=>x.end))<closeDec-0.25) list.push({day,what:"close uncovered"});
                    });
                    return {unset:false,list};
                  } catch(e) { return {unset:true,list:[]}; } })();
                  const chkTone = !chk || chk.unset ? "none" : chk.list.length ? "warn" : "good";''' % SK)
rep('gridTemplateColumns:"minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)"',
    'gridTemplateColumns:%s ? "repeat(4,minmax(0,1fr))" : "minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)"' % SK)
rep('''<div style={det(otTone)}>{overtime.length===0 ? "No one over 40 hrs" : otNames}</div>
                      </div>''',
'''<div style={det(otTone)}>{overtime.length===0 ? "No one over 40 hrs" : otNames}</div>
                      </div>
                      {chk && <div style={tile(chkTone)} title={chk.list.map(g=>`${g.day}: ${g.what}`).join(", ")}>
                        <div style={lab(chkTone)}>Checks</div>
                        <div style={num(chkTone)}>{chk.unset ? "—" : chk.list.length===0 ? "All set" : `${chk.list.length} gap${chk.list.length===1?"":"s"}`}</div>
                        <div style={det(chkTone)}>{chk.unset ? "Set hours in Settings" : chk.list.length===0 ? "No coverage gaps" : `${chk.list[0].day} · ${chk.list[0].what}${chk.list.length>1?` +${chk.list.length-1}`:""}`}</div>
                      </div>}''')

# ---- weekly grid (own region) ----
a=s.index('{activeWeek && <div className="grid-scroll"')
b=s.index('{%s && activeWeek && <div style={skin.schedule.legend(T)}>' % SK)
R=s[a:b]
R=rep('}}>EMPLOYEE</th>','}}>{%s ? "" : "EMPLOYEE"}</th>' % SK, R)
R=rep('skin.schedule.dayDate(T,isToday)','skin.schedule.dayNum(T,isToday)', R)
R=rep('{%s && isToday && <span aria-hidden="true" style={skin.schedule.dot}/>}{isToday?"Today":activeWkObj?dl(activeWkObj.dates[i]):""}' % SK,
      '{%s ? (activeWkObj ? String(dl(activeWkObj.dates[i])).split(" ").pop() : "") : (isToday?"Today":activeWkObj?dl(activeWkObj.dates[i]):"")}{%s && isToday && <span aria-hidden="true" style={skin.schedule.dot}/>}' % (SK,SK), R)
R=rep('{dh>0&&<div style={%s ? skin.schedule.dayH(T)' % SK, '{dh>0&&!%s&&<div style={%s ? skin.schedule.dayH(T)' % (SK,SK), R)
R=rep('''<div style={{width:34,height:34,borderRadius:"50%",background:emp.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13,flexShrink:0}}>{emp.name?emp.name[0].toUpperCase():"?"}</div>''',
      '''<div style={%s ? skin.schedule.avatar(T) : {width:34,height:34,borderRadius:"50%%",background:emp.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13,flexShrink:0}}>{%s ? skin.schedule.initials(emp.name) : (emp.name?emp.name[0].toUpperCase():"?")}</div>''' % (SK,SK), R)
R=rep('style={{fontWeight:700,fontSize:13,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",color:T.text}}>{emp.name||"New"}',
      'style={{fontWeight:%s?600:700,fontSize:%s?16:13,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",color:T.text}}>{emp.name||"New"}' % (SK,SK), R)
R=rep('{emp.role&&<div style={{fontSize:11,color:T.sub,whiteSpace:"nowrap"','{emp.role&&!%s&&<div style={{fontSize:11,color:T.sub,whiteSpace:"nowrap"' % SK, R)
R=rep('''<div style={{position:"relative"}}
                                      draggable''','''<div className="vsch-sh" style={{position:"relative"}}
                                      draggable''', R)
R=rep('<button onClick={()=>{setShift(activeWeek,emp.id,di,null);setOpenCell(null);}}','<button className="vsch-x" aria-label="Remove shift" onClick={()=>{setShift(activeWeek,emp.id,di,null);setOpenCell(null);}}', R)
R=rep('<div style={%s ? skin.schedule.hrsLine(T) : {fontWeight:800,fontSize:13,marginTop:3}}>{h}h</div>' % SK,
      '{!%s && <div style={{fontWeight:800,fontSize:13,marginTop:3}}>{h}h</div>}' % SK, R)
R=rep('<div style={{fontSize:11,color:T.accent,fontWeight:700,marginTop:2}}>${wP.toFixed(0)}</div>',
      '{!%s && <div style={{fontSize:11,color:T.accent,fontWeight:700,marginTop:2}}>${wP.toFixed(0)}</div>}' % SK, R)
R=rep('<tfoot>','''<tfoot>
                      {%s && (()=>{
                        const be=computeBreakEven(activeWeek), sk=skin.schedule;
                        const dp=DAYS.map((_,i)=>employees.reduce((t,e)=>t+eDayP(activeWeek,e,i),0));
                        const dh=DAYS.map((_,i)=>employees.reduce((t,e)=>t+eDayH(activeWeek,e.id,i),0));
                        const maxP=Math.max(...dp,1);
                        // sales per labor hour uses actual sales only; "low" = under 75%% of this week's own average
                        const per=DAYS.map((_,i)=>{ const d=be.days[i]; return d && !d.closed && d.isActual && d.sales>0 && dh[i]>0 ? d.sales/dh[i] : null; });
                        const known=per.filter(v=>v!=null), avg=known.length>=3 ? known.reduce((x,y)=>x+y,0)/known.length : null;
                        return (<tr>
                          <td style={sk.costLabel(T)}>LABOR COST<br/>SALES / LABOR HR</td>
                          {DAYS.map((_,i)=>{ const low=avg!=null && per[i]!=null && per[i]<avg*0.75; const bar=sk.bar(T,dp[i]/maxP*100,low);
                            return (<td key={i} style={{padding:"12px 6px",textAlign:"center",verticalAlign:"top"}}>
                              {dp[i]>0 ? <><div style={sk.cost(T)}>${dp[i].toFixed(0)}</div><div style={bar.track}><div style={bar.fill}/></div><div style={sk.perHr(T,low)}>{per[i]!=null ? `$${per[i].toFixed(2)}${low?" low":""}` : "—"}</div></> : <span style={{color:T.sub}}>—</span>}
                            </td>); })}
                          <td/>
                        </tr>);
                      })()}
                      {!%s && <>''' % (SK,SK), R)
R=rep('</tfoot>','</>}</tfoot>', R)
s=s[:a]+R+s[b:]
open(p,"w").write(s); print("patched:",p)
