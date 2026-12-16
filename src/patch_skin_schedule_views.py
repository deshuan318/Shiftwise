#!/usr/bin/env python3
# Day view, Month view and the shift time card for the Verix skin.
# Usage: python3 src/patch_skin_schedule_views.py [src/App.jsx]   (needs the Schedule skin patches first)
import sys, re
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path).read()
if "vday-nav" in s:
    print("Already patched."); sys.exit(0)
if "skin?.schedule" not in s:
    print("ABORT: apply patch_skin_schedule.py first."); sys.exit(1)
S = "skin?.schedule"
K = "skin.schedule"

def region(a_mark, b_mark):
    a = s.index(a_mark); b = s.index(b_mark, a); return a, b

def run(a_mark, b_mark, edits):
    global s
    a, b = region(a_mark, b_mark)
    R = s[a:b]
    for old, new, count in edits:
        n = R.count(old)
        if n != count:
            print(f"ABORT: expected {count}, found {n} in [{a_mark[:25]}] for:\n  {old[:120]}"); sys.exit(1)
        R = R.replace(old, new)
    s = s[:a] + R + s[b:]

NAV_OLD = 'style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px 14px",fontWeight:700,fontSize:13,cursor:"pointer",color:T.text}}'
NAV_NEW = 'className={%s ? "vday-nav" : undefined} ' % S + NAV_OLD
STYLE_TAG = '{%s && <style>{%s.viewsCss(T)}</style>}' % (S, K)
FIRST_BAR = '<div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>'
CARD_OLD = '<div style={{background:T.surface,borderRadius:T.radius,boxShadow:T.shadowMd,overflow:"hidden"}}>'
CARD_NEW = '<div style={%s ? %s.dvCard(T) : {background:T.surface,borderRadius:T.radius,boxShadow:T.shadowMd,overflow:"hidden"}}>' % (S, K)

# ── Day view ──
run("{/* DAILY VIEW */}", "{/* MONTHLY VIEW */}", [
  (FIRST_BAR, STYLE_TAG + "\n                    " + FIRST_BAR, 1),
  (NAV_OLD, NAV_NEW, 2),
  ('<div style={{fontWeight:800,fontSize:18,color:T.text}}>{DAY_FULL[dayIdx]}</div>',
   '<div className="vday-t" style={{fontWeight:800,fontSize:18,color:T.text}}>{DAY_FULL[dayIdx]}</div>', 1),
  (CARD_OLD, CARD_NEW, 1),
  ('<div style={{background:T.dark,padding:"11px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>',
   '<div style={%s ? %s.dvHead(T) : {background:T.dark,padding:"11px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>' % (S, K), 1),
  ('<span style={{color:"#777",fontSize:10,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Employee</span>',
   '<span style={%s ? %s.dvLab(T) : {color:"#777",fontSize:10,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Employee</span>' % (S, K), 1),
  ('<span style={{color:"#777",fontSize:10,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Shift</span>',
   '<span style={%s ? %s.dvLab(T) : {color:"#777",fontSize:10,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Shift</span>' % (S, K), 1),
  ('<span style={{color:T.accent,fontSize:10,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Hours · Pay</span>',
   '<span style={%s ? {...%s.dvLab(T), color:%s.good(T)} : {color:T.accent,fontSize:10,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Hours · Pay</span>' % (S, K, K), 1),
  ('style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"11px 14px",borderBottom:i<employees.length-1?`1px solid ${T.border}`:"none",background:i%2===0?T.surface:T.bg}}>',
   'style={%s ? %s.dvRow(T, i>=employees.length-1) : {display:"flex",alignItems:"center",justifyContent:"space-between",padding:"11px 14px",borderBottom:i<employees.length-1?`1px solid ${T.border}`:"none",background:i%%2===0?T.surface:T.bg}}>' % (S, K), 1),
  ('<div style={{width:34,height:34,borderRadius:"50%",background:emp.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13,flexShrink:0}}>{emp.name?emp.name[0].toUpperCase():"?"}</div>',
   '<div style={%s ? %s.avatar(T,emp.color) : {width:34,height:34,borderRadius:"50%%",background:emp.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:13,flexShrink:0}}>{%s ? %s.initials(emp.name) : (emp.name?emp.name[0].toUpperCase():"?")}</div>' % (S, K, S, K), 1),
  ('<div style={{fontWeight:700,fontSize:13,color:T.text}}>{emp.name||"New"}</div>\n                                <div style={{fontSize:10,color:T.sub}}>${emp.hourlyRate||0}/hr</div>',
   '<div style={{fontWeight:700,fontSize:14,color:T.text}}>{emp.name||"New"}</div>\n                                {!%s && <div style={{fontSize:10,color:T.sub}}>${emp.hourlyRate||0}/hr</div>}' % S, 1),
  ('<div style={{display:"inline-flex",alignItems:"center",gap:6,background:emp.color+"18",borderRadius:8,padding:"6px 12px"}}>',
   '<div style={%s ? %s.dvChip(T, st.color) : {display:"inline-flex",alignItems:"center",gap:6,background:emp.color+"18",borderRadius:8,padding:"6px 12px"}}>' % (S, K), 1),
  ('<span style={{fontWeight:700,fontSize:12,color:emp.color}}>{st.label}</span>',
   '<span style={{fontWeight:700,fontSize:12,color:%s ? %s.tSub(T) : emp.color}}>{st.label}</span>' % (S, K), 1),
  ('style={{background:T.muted,border:`1.5px dashed ${T.border}`,borderRadius:8,padding:"7px 16px",fontSize:12,color:T.sub,cursor:"pointer",fontWeight:600}}>',
   'className={%s ? "vday-add" : undefined} style={{background:T.muted,border:`1.5px dashed ${T.border}`,borderRadius:8,padding:"7px 16px",fontSize:12,color:T.sub,cursor:"pointer",fontWeight:600}}>' % S, 1),
  ('<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px",background:T.dark,borderTop:`2px solid ${T.border}`}}>',
   '<div style={%s ? %s.dvFoot(T) : {display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px",background:T.dark,borderTop:`2px solid ${T.border}`}}>' % (S, K), 1),
  ('<span style={{color:"#777",fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em"}}>Day Total</span>',
   '<span style={%s ? %s.dvLab(T) : {color:"#777",fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em"}}>Day Total</span>' % (S, K), 1),
])

# ── Month view ──
run("{/* MONTHLY VIEW */}", "{/* WEEKLY VIEW */}", [
  (FIRST_BAR, STYLE_TAG + "\n                    " + FIRST_BAR, 1),
  (NAV_OLD, NAV_NEW, 2),
  ('<div style={{fontWeight:800,fontSize:18,color:T.text}}>{monthName}</div>',
   '<div className="vday-t" style={{fontWeight:800,fontSize:18,color:T.text}}>{monthName}</div>', 1),
  (CARD_OLD, CARD_NEW, 1),
  ('<div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",background:T.dark}}>',
   '<div style={%s ? %s.mcHead(T) : {display:"grid",gridTemplateColumns:"repeat(7,1fr)",background:T.dark}}>' % (S, K), 1),
  ('<div key={d} style={{padding:"8px 4px",textAlign:"center",fontSize:10,fontWeight:700,color:"#777",letterSpacing:"0.08em"}}>{d}</div>',
   '<div key={d} style={%s ? %s.mcHeadCell(T) : {padding:"8px 4px",textAlign:"center",fontSize:10,fontWeight:700,color:"#777",letterSpacing:"0.08em"}}>{d}</div>' % (S, K), 1),
  ('<div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,background:T.border}}>',
   '<div style={%s ? %s.mcGrid(T) : {display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,background:T.border}}>' % (S, K), 1),
  ('<div key={"pad"+i} style={{background:T.bg,minHeight:80}}/>',
   '<div key={"pad"+i} style={%s ? %s.mcPad(T) : {background:T.bg,minHeight:80}}/>' % (S, K), 1),
  ('style={{background:isActive?T.accent+"18":T.surface,minHeight:80,padding:"6px 8px",cursor:"pointer",border:isToday?`2px solid ${T.accent}`:"none",transition:"background 0.1s",position:"relative"}}>',
   'style={%s ? %s.mcCell(T,{today:isToday,active:isActive}) : {background:isActive?T.accent+"18":T.surface,minHeight:80,padding:"6px 8px",cursor:"pointer",border:isToday?`2px solid ${T.accent}`:"none",transition:"background 0.1s",position:"relative"}}>' % (S, K), 1),
  ('<div style={{fontWeight:isToday?800:600,fontSize:13,color:isToday?T.accent:T.text,marginBottom:4}}>{dayNum}</div>',
   '<div style={%s ? %s.mcNum(T,isToday) : {fontWeight:isToday?800:600,fontSize:13,color:isToday?T.accent:T.text,marginBottom:4}}>{dayNum}</div>' % (S, K), 1),
])

# ── Shift time card ──
run("function TimePickerModal() {", "timePickerImpl.current = TimePickerModal;", [
  ('className="time-picker-overlay" style=', 'className={"time-picker-overlay"+(%s ? " vtp" : "")} style=' % S, 1),
  ('<style>{`\n          @media (pointer: fine) {', '{%s && <style>{%s.tpCss(T)}</style>}\n        <style>{`\n          @media (pointer: fine) {' % (S, K), 1),
  ('<button onClick={()=>setOpenCell(null)} style={{background:T.muted,border:"none",borderRadius:"50%",width:34,height:34,',
   '<button className={%s ? "vtp-x" : undefined} onClick={()=>setOpenCell(null)} style={{background:T.muted,border:"none",borderRadius:"50%%",width:34,height:34,' % S, 1),
  ('<div style={{display:"flex",alignItems:"center",border:`2px solid ${filled?emp.color:T.border}`,',
   '<div className={%s ? "vtp-fld"+(filled?" f":"") : undefined} style={{display:"flex",alignItems:"center",border:`2px solid ${filled?emp.color:T.border}`,' % S, 1),
  ('<button type="button"\n                      onClick={e=>{\n                        e.stopPropagation();',
   '<button type="button" className={%s ? "vtp-ap" : undefined}\n                      onClick={e=>{\n                        e.stopPropagation();' % S, 1),
  ('<div style={{background:T.muted,borderRadius:10,padding:"10px 14px",marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:canSave?1:0,',
   '<div className={%s ? "vtp-sum" : undefined} style={{background:T.muted,borderRadius:10,padding:"10px 14px",marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:canSave?1:0,' % S, 1),
  ('<div style={{fontWeight:800,fontSize:30,color:emp.color,lineHeight:1}}>{h}h</div>',
   '<div className={%s ? "vtp-h" : undefined} style={{fontWeight:800,fontSize:30,color:emp.color,lineHeight:1}}>{h}h</div>' % S, 1),
  ('<button key={st.id} onClick={()=>setDraft(d=>{', '<button key={st.id} className={%s ? "vtp-chip"+(selected?" on":"") : undefined} onClick={()=>setDraft(d=>{' % S, 1),
  ('})} style={{\n                    background:selected?st.color:T.muted,', '})} style={{\n                    "--c":st.color, background:selected?st.color:T.muted,', 1),
  ('<button key={di}\n                      disabled={!isAvail}',
   '<button key={di} className={%s ? "vtp-day"+(isSelected?" on":(alreadyHasShift?" has":"")) : undefined}\n                      disabled={!isAvail}' % S, 1),
  ('<strong style={{color:emp.color}}>', '<strong style={{color:%s ? %s.tInk(T) : emp.color}}>' % (S, K), 1),
  ('{existing&&<button onClick={remove} style=', '{existing&&<button className={%s ? "vtp-rm" : undefined} onClick={remove} style=' % S, 1),
  ('<button onClick={save} disabled={!canSave} style=', '<button className={%s ? "vtp-save" : undefined} onClick={save} disabled={!canSave} style=' % S, 1),
])
# modal avatar (multi-line)
a, b = region("function TimePickerModal() {", "timePickerImpl.current = TimePickerModal;")
R = s[a:b]
pat = re.compile(r'<div style=\{\{width:38,height:38,borderRadius:"50%",background:emp\.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:15,flexShrink:0\}\}>\s*\{emp\.name\?emp\.name\[0\]\.toUpperCase\(\):"\?"\}\s*</div>')
m = pat.search(R)
if not m: print("ABORT: modal avatar"); sys.exit(1)
orig = m.group(0)
new = '<div style={%s ? %s.avatar(T,emp.color) : {width:38,height:38,borderRadius:"50%%",background:emp.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:800,fontSize:15,flexShrink:0}}>{%s ? %s.initials(emp.name) : (emp.name?emp.name[0].toUpperCase():"?")}</div>' % (S, K, S, K)
R = R.replace(orig, new)
s = s[:a] + R + s[b:]
open(path, "w").write(s)
print("patched:", path)
