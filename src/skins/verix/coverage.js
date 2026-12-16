// Coverage tab styles for the Verix skin. App.jsx keeps every handler and calculation;
// this file only decides what things look like.
import { tok } from "./tokens.js";
import schedule from "./schedule.js";

const MARK = { active: "●", scheduled: "○", completed: "✓", late: "▲", missed: "▲", open: "◆", claimed: "◆" };

export default {
  initials: schedule.initials,
  avatar: (T, color, size = 42) => ({ ...schedule.avatar(T, color), width: size, height: size, fontSize: size > 36 ? 13 : 12 }),
  mark: s => MARK[s] || "○",
  good: T => tok(T).good,
  warn: T => tok(T).warn,
  css(T) {
    const k = tok(T), d = k.mode === "dark";
    const bd = d ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)";
    return `
      .vcov .sw-datebar{display:none !important}
      .vcov .vcov-circ{width:40px;height:40px;border-radius:50%;border:1px solid ${bd};background:transparent;color:${k.ink};font-size:16px;font-weight:700;cursor:pointer}
      .vcov .vcov-pill{height:40px;padding:0 18px;border-radius:999px;border:1px solid ${bd};background:transparent;color:${k.ink};font-size:13.5px;font-weight:700;cursor:pointer}
      .vcov .vcov-pill:disabled{color:${k.sub};cursor:default}
      .vcov .vcov-btn{background:transparent !important;color:${k.ink} !important;border:1px solid ${bd} !important;border-radius:999px !important;padding:9px 16px !important;font-size:13px !important;font-weight:700 !important}
      .vcov .vcov-btn:hover{background:${k.faint} !important}
      .vcov .vcov-w{color:${k.warn} !important;border-color:${d ? "rgba(242,184,102,.45)" : "rgba(138,75,30,.4)"} !important}
      .vcov .vcov-p{background:var(--vacc,#22C55E) !important;color:${k.onAccent} !important;border-color:transparent !important;box-shadow:0 0 18px rgba(var(--vacc-rgb,34,197,94),.35)}
      .vcov .vcov-ch{background:transparent !important;border-bottom:1px solid ${k.line};padding:16px 20px !important}
      .vcov .vcov-ch span{color:${k.sub} !important;font-size:12.5px !important;font-weight:600 !important}
      .vcov .vcov-ch span:first-child,.vcov .vcov-ch > div > span:first-child{color:${k.ink} !important;font-size:16px !important;font-weight:800 !important}
      .vcov .vcov-sug{background:${k.warnBg} !important;border-top:1px solid ${k.line} !important;padding:6px 20px 16px 76px !important}
      .vcov .vcov-sug > div:first-child{color:${k.warn} !important;letter-spacing:.09em !important}
      .vcov .vcov-cand{background:${k.surf} !important;border:1px solid ${k.line} !important;border-radius:14px !important}
      .vcov .vcov-cand.best{border-color:${d ? "rgba(242,184,102,.55)" : "rgba(138,75,30,.45)"} !important}
      .vcov .vcov-best{background:transparent !important;color:${k.warn} !important;padding:0 !important;font-size:10.5px !important;letter-spacing:.06em}
      @media (max-width:700px){.vcov .vcov-head{gap:6px !important}.vcov .vcov-head > div:first-child{margin-right:0 !important;min-width:0}.vcov .vcov-head > div:first-child > div:nth-child(2){font-size:22px !important}.vcov .vcov-circ{width:36px;height:36px;flex:none}.vcov .vcov-pill{padding:0 12px;height:36px}.vcov .vcov-sug{padding-left:20px !important}.vcov .vcov-days{display:flex !important;overflow-x:auto}.vcov .vcov-days > button{min-width:76px}.vcov .vcov-tiles{grid-template-columns:1fr !important}}
      @media (prefers-reduced-motion:reduce){.vcov *{transition:none !important}}`;
  },
  title: schedule.title,
  days() { return { display: "grid", gridTemplateColumns: "repeat(7,minmax(0,1fr))", gap: 10 }; },
  day(T, sel) { const k = tok(T);
    return { background: sel ? k.feat : k.surf, border: `1px solid ${sel ? "rgba(var(--vacc-rgb,34,197,94),.5)" : k.line}`, borderRadius: 16, padding: "11px 8px 10px", textAlign: "center", cursor: "pointer", color: k.ink,
      boxShadow: sel ? `0 0 0 3px rgba(var(--vacc-rgb,34,197,94),.12), 0 0 40px rgba(var(--vacc-rgb,34,197,94),.14), ${k.edge}` : k.edge, transition: "all .15s" }; },
  dayName(T, sel) { const k = tok(T); return { fontSize: 11, fontWeight: 800, letterSpacing: "0.09em", color: sel ? k.hi : k.sub }; },
  dayNum() { return { fontSize: 22, fontWeight: 700, marginTop: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: 6 }; },
  dayStat(T, tone) { const k = tok(T); return { fontSize: 11.5, marginTop: 3, fontWeight: 600, color: tone === "good" ? k.good : tone === "warn" ? k.warn : k.sub }; },
  dot: { width: 6, height: 6, borderRadius: "50%", background: "var(--vacc,#22C55E)", boxShadow: "0 0 8px var(--vacc,#22C55E)" },
  tile(T, tone, featured) { const k = tok(T);
    return { background: k.surf, border: `1px solid ${k.line}`, boxShadow: k.edge, borderRadius: 18, padding: "14px 18px", minWidth: 0,
      backgroundImage: featured ? `radial-gradient(120% 150% at 0% 0%, rgba(var(--vacc-rgb,34,197,94),${(k.glow * 0.55).toFixed(2)}) 0%, rgba(var(--vacc-rgb,34,197,94),0) 62%)` : "none" }; },
  tileLabel(T, tone) { const k = tok(T); return { fontSize: 11, fontWeight: 800, letterSpacing: "0.07em", textTransform: "uppercase", color: tone === "good" ? k.good : tone === "warn" ? k.warn : k.sub }; },
  tileNum() { return { fontSize: 36, fontWeight: 800, lineHeight: "44px", marginTop: 2 }; },
  tileDet(T, tone) { const k = tok(T); return { fontSize: 12.5, fontWeight: 500, color: tone === "good" ? k.good : tone === "warn" ? k.warn : k.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }; },
  card(T) { const k = tok(T); return { background: k.surf, border: `1px solid ${k.line}`, borderRadius: 20, boxShadow: k.edge, overflow: "hidden" }; },
  row(T, status) { const k = tok(T), d = k.mode === "dark";
    const c = status === "active" || status === "completed" ? "#22C55E" : status === "scheduled" ? (d ? "#7FB2FF" : "#1D5FD0") : (status === "late" || status === "open" || status === "missed" || status === "claimed") ? k.warn : "transparent";
    return { display: "flex", alignItems: "center", gap: 14, padding: "14px 20px", position: "relative", boxShadow: `inset 3px 0 0 ${c}`,
      background: status === "open" ? k.warnBg : "transparent" }; },
  chip(T, status) { const k = tok(T), d = k.mode === "dark";
    const c = status === "active" || status === "completed" ? k.good : status === "scheduled" ? (d ? "#7FB2FF" : "#1D5FD0") : k.warn;
    return { color: c, fontSize: 12.5, fontWeight: 800, letterSpacing: "0.02em", background: "transparent", border: "none", padding: 0 }; },
  delta(T, delta) { const k = tok(T); return delta < -0.25 ? (k.mode === "dark" ? "#F87171" : "#B42318") : delta > 0.25 ? k.warn : k.good; },
  legend(T) { return { display: "flex", gap: 20, flexWrap: "wrap", padding: "0 4px", fontSize: 12.5, color: tok(T).sub, fontWeight: 600 }; },
};
