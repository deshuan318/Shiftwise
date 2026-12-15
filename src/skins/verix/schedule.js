// Schedule tab styles for the Verix skin. App.jsx keeps all the logic (drag, edit, copy,
// budget, publish); this file only answers "what should this part look like".
import { tok } from "./tokens.js";

const tint = (hex, a) => (/^#[0-9a-f]{6}$/i.test(hex || "") ? hex + a : hex || "#22C55E");

export default {
  css(T) {
    const k = tok(T), d = k.mode === "dark";
    return `
      .vsch .sched-table thead th{border-bottom:1px solid ${k.line}}
      .vsch .sched-table tfoot td{border-top:1px solid ${k.line}}
      .vsch .add-shift-btn{color:${k.sub} !important;border-radius:12px !important}
      .vsch .add-shift-btn:hover{border-color:rgba(34,197,94,.7) !important;background:rgba(34,197,94,.08) !important;color:${k.good} !important}
      .vsch .shift-badge:hover{filter:brightness(${d ? 1.18 : 0.97})}
      @media (prefers-reduced-motion:reduce){.vsch *{transition:none !important}}`;
  },
  subTab(T, on) {
    const k = tok(T), d = k.mode === "dark";
    return { borderRadius: 999, padding: "8px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all .15s",
      background: on ? (d ? "#1C2B22" : "#E4F0E6") : "transparent", color: on ? k.ink : k.sub,
      border: `1px solid ${on ? (d ? "rgba(247,244,238,.12)" : "rgba(28,43,34,.12)") : "transparent"}` };
  },
  tile(T, tone, first) {
    const k = tok(T);
    return { background: k.surf, border: `1px solid ${k.line}`, boxShadow: k.edge, borderRadius: 18, padding: "14px 18px",
      backgroundImage: first ? `radial-gradient(120% 150% at 0% 0%, rgba(34,197,94,${(k.glow * 0.55).toFixed(2)}) 0%, rgba(34,197,94,0) 62%)` : "none",
      position: "relative", minWidth: 0, display: "flex", flexDirection: "column" };
  },
  wrap(T) { const k = tok(T); return { borderRadius: 20, background: k.surf, border: `1px solid ${k.line}`, boxShadow: k.edge }; },
  table() { return { borderCollapse: "collapse", width: "100%", background: "transparent", minWidth: 760, tableLayout: "fixed" }; },
  thEmp(T) { return { padding: "15px 16px", textAlign: "left", color: tok(T).sub, fontSize: 11, fontWeight: 800, letterSpacing: "0.1em" }; },
  th(T, today) { return { padding: "12px 6px", textAlign: "center", background: today ? "rgba(34,197,94,.12)" : "transparent", borderRadius: today ? "14px 14px 0 0" : 0 }; },
  dayName(T, today) { const k = tok(T); return { fontSize: 11, fontWeight: 800, letterSpacing: "0.09em", textTransform: "uppercase", color: today ? k.good : k.sub }; },
  dayDate(T, today) { const k = tok(T); return { fontSize: 14, fontWeight: 700, marginTop: 2, color: today ? k.good : k.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }; },
  dayH(T) { return { fontSize: 11, color: tok(T).sub, fontWeight: 600, marginTop: 2 }; },
  dot: { width: 6, height: 6, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 8px #22C55E", flexShrink: 0 },
  thHrs(T) { return { padding: "12px 8px", textAlign: "center", color: tok(T).sub, fontSize: 11, fontWeight: 800, letterSpacing: "0.1em" }; },
  alt(T) { return tok(T).mode === "dark" ? "rgba(247,244,238,0.03)" : "rgba(28,43,34,0.035)"; },
  row(T, i) { const k = tok(T); return { borderBottom: `1px solid ${k.line}`, background: i % 2 ? this.alt(T) : "transparent" }; },
  shift(T, color, dragging) {
    const k = tok(T), c = color || "#22C55E";
    return { background: tint(c, k.mode === "dark" ? "30" : "26"), color: k.ink, borderRadius: 12, padding: "8px 10px", cursor: "grab",
      fontSize: 11, lineHeight: 1.35, transition: "opacity .12s, filter .12s", opacity: dragging ? 0.4 : 1, minHeight: 48,
      display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", textAlign: "left", boxShadow: `inset 3px 0 0 ${c}` };
  },
  time: { fontWeight: 800, fontSize: 13, order: 1 },
  chip(T) { return { order: 2, fontSize: 10.5, fontWeight: 600, color: tok(T).sub, marginTop: 1 }; },
  hrsLine(T) { return { order: 3, fontWeight: 700, fontSize: 11, color: tok(T).sub, marginTop: 2 }; },
  warn(T) { return tok(T).warn; },
  legend(T) { return { display: "flex", gap: 20, flexWrap: "wrap", padding: "12px 4px 0", fontSize: 12.5, color: tok(T).sub, fontWeight: 600 }; },
};
