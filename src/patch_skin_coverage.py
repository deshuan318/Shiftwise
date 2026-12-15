# Coverage tab skin. Run after patch_skin_overview.py (needs getSkin). Only touches the Coverage tab.
import sys, re
p=sys.argv[1] if len(sys.argv)>1 else "src/App.jsx"
s=open(p).read()
if "skin.coverage" in s or "skin?.coverage" in s: print("Already patched."); sys.exit(0)
if "getSkin" not in s: print("ABORT: run patch_skin_overview.py first"); sys.exit(1)
CV="skin?.coverage"
def rx(a): return r"\s*".join(re.escape(x.strip()) for x in a.strip().split("\n"))
def rep(a,b,text,count=1):
    m=list(re.finditer(rx(a),text))
    if (count is None and not m) or (count is not None and len(m)!=count):
        print("ABORT: anchor count",len(m),"expected",count,"for",a.strip()[:90]); sys.exit(1)
    out=text
    for mm in reversed(m): out=out[:mm.start()]+b+out[mm.end():]
    return out
a=s.index('{tab==="coverage" && (()=>{'); b=s.index('{tab==="insights"',a)
R=s[a:b]
# wrapper + css
R=rep('''return (
              <div style={{display:"flex", flexDirection:"column", gap:12}}>''',
'''return (
              <div className={%s ? "vcov" : undefined} style={{display:"flex", flexDirection:"column", gap:12}}>
                {%s && <style>{skin.coverage.css(T)}</style>}''' % (CV,CV), R)
# header: title + week buttons (the original week bar is hidden by css in the skin)
R=rep('''<div>
                  <h2 style={{margin:"0 0 4px", fontSize:20, fontWeight:800, color:T.text}}>Coverage</h2>
                  <p style={{margin:0, fontSize:12, color:T.sub}}>Live schedule vs reality — manage callouts, open shifts, and replacements.</p>
                </div>''',
'''{%s ? (
                  <div className="vcov-head" style={{display:"flex", alignItems:"center", gap:10, flexWrap:"nowrap"}}>
                    <div style={skin.coverage.title.wrap}>
                      <div style={skin.coverage.title.kicker(T)}>Coverage</div>
                      <div style={skin.coverage.title.range(T)}>{covWkLabel}</div>
                      <input type="date" aria-label="Choose a week" value={coverageWeek} onChange={e=>{ const w=getSunday(e.target.value); setCoverageWeek(w); setCoverageDay(w); }}
                        style={{opacity:0, position:"absolute", inset:0, cursor:"pointer", width:"100%%", height:"100%%"}}/>
                    </div>
                    <div style={{flex:1}}/>
                    <button className="vcov-circ" aria-label="Previous week" onClick={()=>{ const w=getSunday(addDays(coverageWeek,-7)); setCoverageWeek(w); setCoverageDay(covWkDates[0]); }}>‹</button>
                    <button className="vcov-pill" onClick={()=>{ setCoverageWeek(getSunday(todayStr)); setCoverageDay(todayStr); }} disabled={isCurrentWeek} aria-disabled={isCurrentWeek}>Today</button>
                    <button className="vcov-circ" aria-label="Next week" onClick={()=>{ const w=getSunday(addDays(coverageWeek,7)); setCoverageWeek(w); setCoverageDay(w); }}>›</button>
                  </div>
                ) : (
                <div>
                  <h2 style={{margin:"0 0 4px", fontSize:20, fontWeight:800, color:T.text}}>Coverage</h2>
                  <p style={{margin:0, fontSize:12, color:T.sub}}>Live schedule vs reality — manage callouts, open shifts, and replacements.</p>
                </div>
                )}''' % CV, R)
# day cards
R=rep('''<div style={{display:"flex", gap:6, flexWrap:"wrap"}}>
                  {covWkDates.map((d,i) => {
                    const isSelected = d === covDayStr;''',
'''{%s ? (
                <div className="vcov-days" style={skin.coverage.days()}>
                  {covWkDates.map((d,i) => {
                    const isSelected = d === covDayStr, isTod = d === todayStr;
                    const emps = employees.map(e=>schedule?.[coverageWeek]?.[e.id]?.[i]).filter(Boolean).sort((x,y)=>x.start-y.start);
                    const nOpen = openShifts.filter(o=>o.status==="open" && o.weekKey===coverageWeek && o.dayIdx===i).length;
                    const bh = (businessHours||{})[i];
                    let tone="none", text="No shifts";
                    try {
                      if (nOpen) { tone="warn"; text="◆ "+nOpen+" open"; }
                      else if (!emps.length) { text = bh && !bh.closed ? "▲ No cover" : "No shifts"; if (bh && !bh.closed) tone="warn"; }
                      else if (!bh || bh.closed) { text = emps.length+" scheduled"; }
                      else {
                        const [oh,om]=bh.open.split(":").map(Number), [ch,cm]=bh.close.split(":").map(Number);
                        if (emps[0].start > oh+om/60+0.25) { tone="warn"; text="▲ Gap at open"; }
                        else if (Math.max(...emps.map(x=>x.end)) < ch+cm/60-0.25) { tone="warn"; text="▲ Gap at close"; }
                        else { tone="good"; text="✓ Covered"; }
                      }
                    } catch(e) { text = emps.length+" scheduled"; }
                    return (
                      <button key={d} onClick={()=>setCoverageDay(d)} aria-pressed={isSelected} style={skin.coverage.day(T,isSelected)}>
                        <div style={skin.coverage.dayName(T,isSelected)}>{DAYS[i].toUpperCase()}</div>
                        <div style={skin.coverage.dayNum()}>{new Date(d+"T00:00:00").getDate()}{isTod && <span aria-hidden="true" style={skin.coverage.dot}/>}</div>
                        <div style={skin.coverage.dayStat(T,tone)}>{text}</div>
                      </button>
                    );
                  })}
                </div>
                ) : (
                <div style={{display:"flex", gap:6, flexWrap:"wrap"}}>
                  {covWkDates.map((d,i) => {
                    const isSelected = d === covDayStr;''' % CV, R)
R=rep('''{isTod && !isSelected && <span style={{fontSize:9, marginLeft:3}}>●</span>}
                      </button>
                    );
                  })}
                </div>''','''{isTod && !isSelected && <span style={{fontSize:9, marginLeft:3}}>●</span>}
                      </button>
                    );
                  })}
                </div>
                )}''', R)
# status tiles
R=rep('{ label:"On Shift Now",  value:activeCount, color:"#4CAF7D", icon:"✅" },',
      '{ label:"On Shift Now",  value:activeCount, color:"#4CAF7D", icon:"✅", tone:"good", det: todayShifts.filter(x=>x.status==="active").map(x=>String(x.emp.name||"").split(" ")[0]).slice(0,3).join(", ") || (todayShifts.length ? "Nobody clocked in" : "No shifts") },', R)
R=rep('{ label:"Late / No Show",value:lateCount,   color:"#E8A93A", icon:"⏰" },',
      '{ label:"Late / No Show",value:lateCount,   color:"#E8A93A", icon:"⏰", tone:lateCount?"warn":"none", det:(()=>{ const x=todayShifts.find(y=>y.status==="late"); return x ? `▲ ${String(x.emp.name||"").split(" ")[0]} · ${Math.round((nowDec - x.shift.start)*60)}m late` : "No one late"; })() },', R)
R=rep('{ label:"Open Shifts",   value:openCount,   color:UI.bad, icon:"🔴" },',
      '{ label:"Open Shifts",   value:openCount,   color:UI.bad, icon:"🔴", tone:openCount?"warn":"none", det:(()=>{ const x=todayShifts.find(y=>y.status==="open"); return x ? `◆ ${String(x.emp.name||"").split(" ")[0]} · ${fmt(x.shift.start)} – ${fmt(x.shift.end)}` : openCount ? "On other days" : "None open"; })() },', R)
R=rep('<div style={{display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10}}>','<div className="vcov-tiles" style={{display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:%s ? 12 : 10}}>' % CV, R)
R=rep('''].map(s => (
                    <div key={s.label} style={{background:T.surface, borderRadius:T.radius, boxShadow:T.shadow, padding:"11px 14px", borderLeft:`4px solid ${s.color}`}}>
                      <div style={{fontSize:10, fontWeight:700, color:T.sub, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4}}>{s.label}</div>
                      <div style={{fontSize:28, fontWeight:900, color:s.value>0?s.color:T.sub, lineHeight:1}}>{s.value}</div>
                    </div>
                  ))}''',
'''].map((s,si) => %s ? (
                    <div key={s.label} style={skin.coverage.tile(T,s.tone,si===0)}>
                      <div style={skin.coverage.tileLabel(T,s.tone)}>{s.label}</div>
                      <div style={skin.coverage.tileNum()}>{s.value}</div>
                      <div style={skin.coverage.tileDet(T,s.tone)}>{s.det}</div>
                    </div>
                  ) : (
                    <div key={s.label} style={{background:T.surface, borderRadius:T.radius, boxShadow:T.shadow, padding:"11px 14px", borderLeft:`4px solid ${s.color}`}}>
                      <div style={{fontSize:10, fontWeight:700, color:T.sub, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4}}>{s.label}</div>
                      <div style={{fontSize:28, fontWeight:900, color:s.value>0?s.color:T.sub, lineHeight:1}}>{s.value}</div>
                    </div>
                  ))}''' % CV, R)
# cards + headers
R=rep('<div style={{background:T.surface, borderRadius:T.radius, boxShadow:T.shadow, overflow:"hidden"}}>',
      '<div style={%s ? skin.coverage.card(T) : {background:T.surface, borderRadius:T.radius, boxShadow:T.shadow, overflow:"hidden"}}>' % CV, R, count=None)
R=rep('<div style={{background:T.dark, padding:"11px 18px", display:"flex", alignItems:"center", justifyContent:"space-between"}}>',
      '<div className={%s ? "vcov-ch" : undefined} style={{background:T.dark, padding:"11px 18px", display:"flex", alignItems:"center", justifyContent:"space-between"}}>' % CV, R, count=None)
R=rep('<div style={{background:T.dark, padding:"11px 18px"}}>','<div className={%s ? "vcov-ch" : undefined} style={{background:T.dark, padding:"11px 18px"}}>' % CV, R, count=None)
# rows
R=rep('<div style={{display:"flex", alignItems:"center", gap:12, padding:"13px 18px", background:status==="open"?"#FDECEA20":status==="active"?"#F0FFF420":"transparent"}}>',
      '<div style={%s ? skin.coverage.row(T,status) : {display:"flex", alignItems:"center", gap:12, padding:"13px 18px", background:status==="open"?"#FDECEA20":status==="active"?"#F0FFF420":"transparent"}}>' % CV, R)
R=rep('''<div style={{width:40, height:40, borderRadius:"50%", background:emp.color, display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:800, fontSize:15, flexShrink:0}}>
                            {emp.name?emp.name[0].toUpperCase():"?"}''',
'''<div style={%s ? skin.coverage.avatar(T,emp.color) : {width:40, height:40, borderRadius:"50%%", background:emp.color, display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:800, fontSize:15, flexShrink:0}}>
                            {%s ? skin.coverage.initials(emp.name) : (emp.name?emp.name[0].toUpperCase():"?")}''' % (CV,CV), R)
R=rep('<span style={{fontWeight:700, fontSize:13, color:T.text}}>{emp.name}</span>','<span style={{fontWeight:%s?600:700, fontSize:%s?16:13, color:T.text}}>{emp.name}</span>' % (CV,CV), R, count=None)
R=rep('''<span style={{background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.color}30`, borderRadius:6, padding:"2px 8px", fontSize:10, fontWeight:700}}>
                                {cfg.icon} {cfg.label}''',
'''<span style={%s ? skin.coverage.chip(T,status) : {background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.color}30`, borderRadius:6, padding:"2px 8px", fontSize:10, fontWeight:700}}>
                                {%s ? `${skin.coverage.mark(status)} ${cfg.label}` : `${cfg.icon} ${cfg.label}`}''' % (CV,CV), R)
R=rep('color:delta<-0.25?"#C0392B":delta>0.25?"#E8A93A":"#4CAF7D"','color:%s ? skin.coverage.delta(T,delta) : (delta<-0.25?"#C0392B":delta>0.25?"#E8A93A":"#4CAF7D")' % CV, R)
R=rep('''<button onClick={()=>{
                                const reason = window.prompt(''','''<button className={%s ? "vcov-btn vcov-w" : undefined} onClick={()=>{
                                const reason = window.prompt(''' % CV, R)
R=rep('<button onClick={()=>cancelOpen(openEntry.id)}','<button className={%s ? "vcov-btn" : undefined} onClick={()=>cancelOpen(openEntry.id)}' % CV, R)
# replacements panel
R=rep('<div style={{background:UI.warnBg, borderTop:`1px solid #E8A93A20`, padding:"10px 15px"}}>','<div className={%s ? "vcov-sug" : undefined} style={{background:UI.warnBg, borderTop:`1px solid #E8A93A20`, padding:"10px 15px"}}>' % CV, R)
R=rep('<div key={c.emp.id} style={{display:"flex", alignItems:"center", gap:10, background:UI.card, borderRadius:9, padding:"10px 14px", border:`1px solid ${ci===0?"#E8A93A":"#E8E4DF"}`}}>',
      '<div key={c.emp.id} className={%s ? (ci===0 ? "vcov-cand best" : "vcov-cand") : undefined} style={{display:"flex", alignItems:"center", gap:10, background:UI.card, borderRadius:9, padding:"10px 14px", border:`1px solid ${ci===0?"#E8A93A":"#E8E4DF"}`}}>' % CV, R)
R=rep('{ci===0 && <span style={{background:"#E8A93A", color:"white"','{ci===0 && <span className={%s ? "vcov-best" : undefined} style={{background:"#E8A93A", color:"white"' % CV, R)
R=rep('<button onClick={()=>markClaimed(openEntry.id, c.emp.id)}','<button className={%s ? (ci===0 ? "vcov-btn vcov-p" : "vcov-btn") : undefined} onClick={()=>markClaimed(openEntry.id, c.emp.id)}' % CV, R)
R=rep('"#2E7D57"','(%s ? skin.coverage.good(T) : "#2E7D57")' % CV, R, count=None)
R=rep('"#8A5A00"','(%s ? skin.coverage.warn(T) : "#8A5A00")' % CV, R, count=None)
# open shifts this period
R=rep('''<button onClick={()=>{
                                  const top = candidates[0];''','''<button className={%s ? "vcov-btn vcov-p" : undefined} onClick={()=>{
                                  const top = candidates[0];''' % CV, R)
R=rep('{openEntry?.reason && <span style={{color:UI.bad}}>','{openEntry?.reason && <span style={{color:%s ? skin.coverage.warn(T) : UI.bad}}>' % CV, R)
R=rep('<button onClick={()=>cancelOpen(o.id)}','<button className={%s ? "vcov-btn" : undefined} onClick={()=>cancelOpen(o.id)}' % CV, R)
s=s[:a]+R+s[b:]
open(p,"w").write(s); print("patched:",p)
