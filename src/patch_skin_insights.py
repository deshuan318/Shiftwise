#!/usr/bin/env python3
# Insights tab skin. Usage: python3 src/patch_skin_insights.py [src/App.jsx]
import sys
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path).read()
if "skin?.insights" in s:
    print("Already patched."); sys.exit(0)
a = s.index('{tab==="insights" && (()=>{')
b = s.index("{/* TEAM / RECOGNITION */}", a)
R = s[a:b]
I = "skin?.insights"

def rep(old, new, count=1):
    global R
    n = R.count(old)
    if n != count:
        print(f"ABORT: expected {count} match(es), found {n} for:\n  {old[:110]}"); sys.exit(1)
    R = R.replace(old, new)

def first(old, new):
    global R
    i = R.index(old); R = R[:i] + new + R[i+len(old):]

# wrapper + style tag
first('<div style={{display:"flex", flexDirection:"column", gap:12}}>',
      '<div className={%s ? "vins" : undefined} style={{display:"flex", flexDirection:"column", gap:12}}>\n                {%s && <style>{skin.insights.css(T)}</style>}' % (I, I))
# score colours
rep('const scoreColor = v => v >= 75 ? "#4CAF7D" : v >= 50 ? "#E8A93A" : "#C0392B";',
    'const scoreColor = v => %s ? skin.insights.scoreColor(T,v) : (v >= 75 ? "#4CAF7D" : v >= 50 ? "#E8A93A" : "#C0392B");' % I)
rep('const scoreBg    = v => v >= 75 ? "#F0FFF4" : v >= 50 ? "#FEF3E2" : "#FDECEA";',
    'const scoreBg    = v => %s ? skin.insights.scoreBg(T,v) : (v >= 75 ? "#F0FFF4" : v >= 50 ? "#FEF3E2" : "#FDECEA");' % I)
# header
rep('<h2 style={{margin:"0 0 4px", fontSize:20, fontWeight:800, color:T.text}}>Business Insights</h2>',
    '<h2 className="vins-h" style={{margin:"0 0 4px", fontSize:20, fontWeight:800, color:T.text}}>Business Insights</h2>')
rep('<button onClick={()=>setInsightsPanel(p=>p==="notif"?null:"notif")}',
    '<button className={%s ? "vins-ic"+(insightsPanel==="notif"?" on":"") : undefined} onClick={()=>setInsightsPanel(p=>p==="notif"?null:"notif")}' % I)
rep('<button onClick={generateInsight} disabled={insightLoading}',
    '<button className={%s ? "vins-gen" : undefined} onClick={generateInsight} disabled={insightLoading}' % I)
rep('<><span>🧠</span> {insight', '<>{!%s && <span>🧠</span>} {insight' % I)
rep('<button onClick={()=>setInsightsPanel(p=>p==="history"?null:"history")}',
    '<button className={%s ? "vins-pill"+(insightsPanel==="history"?" on":"") : undefined} onClick={()=>setInsightsPanel(p=>p==="history"?null:"history")}' % I)
rep('📈 History\n', '{%s ? "" : "📈 "}History\n' % I)
rep('<button onClick={()=>{ const next = insightsPanel!=="prices";',
    '<button className={%s ? "vins-pill"+(insightsPanel==="prices"?" on":"") : undefined} onClick={()=>{ const next = insightsPanel!=="prices";' % I)
rep('💲 Price Changes{priceData', '{%s ? "" : "💲 "}Price Changes{priceData' % I)
# history panel
rep('<Card T={T} style={{padding:"13px 17px"}}>', '<Card T={T} style={%s ? skin.insights.panel(T) : {padding:"13px 17px"}}>' % I)
rep('<span>📈 Score History</span>', '<span>{%s ? "" : "📈 "}Score History</span>' % I)
rep('const color = h.score>=75?"#4CAF7D":h.score>=50?"#E8A93A":h.score>=30?"#C0392B":"#7B0000";',
    'const color = %s ? skin.insights.scoreColor(T,h.score) : (h.score>=75?"#4CAF7D":h.score>=50?"#E8A93A":h.score>=30?"#C0392B":"#7B0000");' % I)
rep('background:isCurrent?bg:T.muted', 'background:isCurrent?(%s ? color+"1A" : bg):T.muted' % I)
rep('<span style={{fontSize:16,fontWeight:900,color:"white",lineHeight:1}}>{h.score}</span>',
    '<span style={{fontSize:16,fontWeight:900,color:(%s && isCurrent) ? skin.insights.onScore(T) : "white",lineHeight:1}}>{h.score}</span>' % I)
rep('color:color,background:bg,border:`1px solid ${color}30`', 'color:color,background:%s ? "transparent" : bg,border:`1px solid ${color}30`' % I)
# notification panel
rep('<Card T={T} style={{padding:"14px 16px",border:`1.5px solid ${T.accent}28`,background:T.accent+"08"}}>',
    '<Card T={T} style={%s ? skin.insights.panel(T) : {padding:"14px 16px",border:`1.5px solid ${T.accent}28`,background:T.accent+"08"}}>' % I)
rep('🔔 Pulse Notifications</div>', '{%s ? "" : "🔔 "}Pulse Notifications</div>' % I)
rep('<button onClick={()=>setInsightsPanel(null)} style=', '<button className={%s ? "vins-x" : undefined} onClick={()=>setInsightsPanel(null)} style=' % I)
rep('<button key={opt.k} onClick={()=>{ setNotifFreq(opt.k);',
    '<button key={opt.k} className={%s ? "vins-opt"+(notifFreq===opt.k?" on":"") : undefined} onClick={()=>{ setNotifFreq(opt.k);' % I)
rep('<button key={day} onClick={()=>{ setNotifDay(day);',
    '<button key={day} className={%s ? "vins-opt"+(notifDay===day?" on":"") : undefined} onClick={()=>{ setNotifDay(day);' % I)
rep('<div style={{background:"#F5EEFF",borderRadius:9,padding:"10px 14px",border:"1px solid #9B59B630"}}>',
    '<div style={%s ? skin.insights.soon(T).box : {background:"#F5EEFF",borderRadius:9,padding:"10px 14px",border:"1px solid #9B59B630"}}>' % I)
rep('<div style={{fontSize:11,fontWeight:700,color:"#9B59B6",marginBottom:3}}>📧 Email & SMS Digest — Coming Soon</div>',
    '<div style={{fontSize:11,fontWeight:700,color:%s ? skin.insights.soon(T).title : "#9B59B6",marginBottom:3}}>{%s ? "" : "📧 "}Email & SMS Digest — Coming Soon</div>' % (I, I))
rep('color:"#7D4B9E",lineHeight:1.5}}>Get your Weekly Pulse', 'color:%s ? skin.insights.soon(T).text : "#7D4B9E",lineHeight:1.5}}>Get your Weekly Pulse' % I)
# results
rep('background:T.dark,', 'background:%s ? skin.insights.band(T) : T.dark,' % I, 2)
rep('color:"#666", letterSpacing:"0.1em"', 'color:%s ? skin.insights.sub(T) : "#666", letterSpacing:"0.1em"' % I)
rep('fontSize:17, fontWeight:800, color:"white", lineHeight:1.4}}>{insight.headline}',
    'fontSize:17, fontWeight:800, color:%s ? skin.insights.ink(T) : "white", lineHeight:1.4}}>{insight.headline}' % I)
rep('<span style={{color:"white", fontWeight:800, fontSize:14}}>Action Items</span>',
    '<span style={{color:%s ? skin.insights.ink(T) : "white", fontWeight:800, fontSize:14}}>Action Items</span>' % I)
rep('background: insight.score.label===s.label ? s.bg : "transparent"',
    'background: insight.score.label===s.label ? (%s ? s.color+"1F" : s.bg) : "transparent"' % I)
rep('background:"#E4EFFB", color:"#1D4F86"',
    'background:%s ? skin.insights.faint(T) : "#E4EFFB", color:%s ? skin.insights.ink(T) : "#1D4F86"' % (I, I))
R = R.replace('"#2D6A4F"', '(%s ? skin.insights.good(T) : "#2D6A4F")' % I)
R = R.replace('"#E8F5E9"', '(%s ? "rgba(34,197,94,.16)" : "#E8F5E9")' % I)
R = R.replace('"#EBF5FF"', '(%s ? skin.insights.faint(T) : "#EBF5FF")' % I)
R = R.replace('"#185FA5"', '(%s ? skin.insights.ink(T) : "#185FA5")' % I)
s = s[:a] + R + s[b:]
open(path, "w").write(s)
print("patched:", path)
