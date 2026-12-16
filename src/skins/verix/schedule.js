// Schedule tab styles for the Verix skin. App.jsx keeps all the logic (drag, edit, copy,
// budget, publish); this file only answers "what should this part look like".
import { tok } from "./tokens.js";

const ink = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return "#FFFFFF"; const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#0B1410" : "#FFFFFF"; };
const tint = (hex, a) => (/^#[0-9a-f]{6}$/i.test(hex || "") ? hex + a : hex || "var(--vacc,#22C55E)");

export default {
  css(T) {
    const k = tok(T), d = k.mode === "dark";
    return `
      .vsch .sched-table thead th{border-bottom:1px solid ${k.line}}
      .vsch .sched-table tfoot td{border-top:1px solid ${k.line}}
      .vsch .add-shift-btn{color:${k.sub} !important;border-radius:12px !important}
      .vsch .add-shift-btn:hover{border-color:rgba(var(--vacc-rgb,34,197,94),.7) !important;background:rgba(var(--vacc-rgb,34,197,94),.08) !important;color:${k.hi} !important}
      .vsch .shift-badge:hover{filter:brightness(${d ? 1.18 : 0.97})}
      .vsch .controls-bar{align-items:center;padding:0 0 16px !important;gap:10px !important}
      .vsch .controls-bar > *{order:5}
      .vsch .controls-bar > .sw-title{order:0}
      .vsch .controls-bar > :nth-child(4){order:1}
      .vsch .controls-bar > :nth-child(2){order:2}
      .vsch .controls-bar > :nth-child(3){order:3}
      .vsch .sw-datebar{background:transparent !important;border:none !important;box-shadow:none !important;padding:0 !important;gap:8px !important}
      .vsch .sw-dpick{display:none !important}
      .vsch .sw-datebar button{background:transparent !important;border:1px solid ${k.mode === "dark" ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)"} !important;color:${k.ink} !important;border-radius:999px !important;height:40px !important;min-width:40px;padding:0 16px !important;opacity:1 !important;font-size:13.5px !important;font-weight:700 !important}
      .vsch .sw-datebar button:first-child,.vsch .sw-datebar button:nth-child(3){width:40px;padding:0 !important}
      .vsch .sw-datebar button:disabled{color:${k.sub} !important}
      .vsch .sw-ghost{background:transparent !important;border:1px solid ${k.mode === "dark" ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)"} !important;color:${k.ink} !important;border-radius:999px !important;height:42px !important;padding:0 18px !important;font-size:13.5px !important}
      .vsch .sw-ghost:hover{background:${k.faint} !important}
      .vsch .sw-pub{background:var(--vacc,#22C55E) !important;color:${k.onAccent} !important;border-radius:999px !important;height:42px !important;padding:0 22px !important;font-size:13.5px !important;box-shadow:0 0 22px rgba(var(--vacc-rgb,34,197,94),.35)}
      .vsch .add-shift-btn{font-size:0 !important;border-color:transparent !important}
      .vsch .add-shift-btn::after{content:"\\00B7";font-size:24px;line-height:1;color:${k.sub}}
      .vsch .add-shift-btn:hover::after{content:"+";color:${k.hi}}
      .vsch .vsch-x{opacity:0;transition:opacity .12s}
      .vsch .vsch-sh:hover .vsch-x,.vsch .vsch-x:focus{opacity:1}
      @media (hover:none){.vsch .vsch-x{opacity:.85}}
      .vsch .ts-head{justify-content:flex-start !important;gap:10px !important;padding-bottom:6px}
      .vsch .ts-head > .sw-title{margin-right:auto !important}
      .vsch .ts-sum{background:transparent !important;border:1px solid ${k.mode === "dark" ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)"} !important;border-radius:999px !important;padding:9px 16px !important}
      .vsch .ts-approve{background:transparent !important;color:${k.hi} !important;border:1px solid ${k.hi}77 !important;border-radius:999px !important;height:42px !important;padding:0 18px !important;font-size:13.5px !important}
      .vsch .ts-approve:hover{background:${k.faint} !important}
      @media (prefers-reduced-motion:reduce){.vsch *{transition:none !important}}`;
  },
  subTab(T, on) {
    const k = tok(T), d = k.mode === "dark";
    return { borderRadius: 999, padding: "8px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all .15s",
      background: on ? (k.feat) : "transparent", color: on ? k.ink : k.sub,
      border: `1px solid ${on ? (d ? "rgba(247,244,238,.12)" : "rgba(28,43,34,.12)") : "transparent"}` };
  },
  tile(T, tone, first) {
    const k = tok(T);
    return { background: k.surf, border: `1px solid ${k.line}`, boxShadow: k.edge, borderRadius: 18, padding: "14px 18px",
      backgroundImage: first ? `radial-gradient(120% 150% at 0% 0%, rgba(var(--vacc-rgb,34,197,94),${(k.glow * 0.55).toFixed(2)}) 0%, rgba(var(--vacc-rgb,34,197,94),0) 62%)` : "none",
      position: "relative", minWidth: 0, display: "flex", flexDirection: "column" };
  },
  wrap(T) { const k = tok(T); return { borderRadius: 20, background: k.surf, border: `1px solid ${k.line}`, boxShadow: k.edge, padding: "6px 14px 8px" }; },
  table() { return { borderCollapse: "collapse", width: "100%", background: "transparent", minWidth: 760, tableLayout: "fixed" }; },
  thEmp(T) { return { padding: "15px 16px", textAlign: "left", color: tok(T).sub, fontSize: 11, fontWeight: 800, letterSpacing: "0.1em" }; },
  th(T, today) { return { padding: "12px 6px", textAlign: "center", background: today ? "rgba(var(--vacc-rgb,34,197,94),.12)" : "transparent", borderRadius: today ? "14px 14px 0 0" : 0 }; },
  dayName(T, today) { const k = tok(T); return { fontSize: 11, fontWeight: 800, letterSpacing: "0.09em", textTransform: "uppercase", color: today ? k.hi : k.sub }; },
  dayDate(T, today) { const k = tok(T); return { fontSize: 14, fontWeight: 700, marginTop: 2, color: today ? k.hi : k.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }; },
  dayH(T) { return { fontSize: 11, color: tok(T).sub, fontWeight: 600, marginTop: 2 }; },
  dot: { width: 6, height: 6, borderRadius: "50%", background: "var(--vacc,#22C55E)", boxShadow: "0 0 8px var(--vacc,#22C55E)", flexShrink: 0 },
  thHrs(T) { return { padding: "12px 8px", textAlign: "center", color: tok(T).sub, fontSize: 11, fontWeight: 800, letterSpacing: "0.1em" }; },
  alt(T) { return tok(T).mode === "dark" ? "rgba(247,244,238,0.03)" : "rgba(28,43,34,0.035)"; },
  row(T, i) { const k = tok(T); return { borderBottom: `1px solid ${k.line}`, background: "transparent" }; },
  shift(T, color, dragging, empColor) {
    const k = tok(T), c = color || "var(--vacc,#22C55E)", tintC = c; // block follows the shift type; the employee colour lives on the avatar
    return { background: tint(tintC, k.mode === "dark" ? "26" : "22"), color: k.ink, borderRadius: 10, padding: "8px 10px", cursor: "grab",
      fontSize: 11, lineHeight: 1.35, transition: "opacity .12s, filter .12s", opacity: dragging ? 0.4 : 1, minHeight: 48,
      display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", textAlign: "left", boxShadow: `inset 4px 0 0 ${c}` };
  },
  time: { fontWeight: 800, fontSize: 14, order: 1 },
  chip(T) { return { order: 2, fontSize: 10.5, fontWeight: 600, color: tok(T).sub, marginTop: 1 }; },
  hrsLine(T) { return { order: 3, fontWeight: 700, fontSize: 11, color: tok(T).sub, marginTop: 2 }; },
  // ── Day view, Month view and the shift time card ──
  tInk(T) { return tok(T).ink; },
  tSub(T) { return tok(T).sub; },
  tLine(T) { return tok(T).line; },
  dvCard(T) { const k = tok(T); return { borderRadius: 20, background: k.surf, border: `1px solid ${k.line}`, boxShadow: k.edge, overflow: "hidden" }; },
  dvHead(T) { return { padding: "15px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${tok(T).line}` }; },
  dvLab(T) { return { color: tok(T).sub, fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }; },
  dvRow(T, last) { return { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: last ? "none" : `1px solid ${tok(T).line}`, background: "transparent" }; },
  dvFoot(T) { const k = tok(T); return { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", background: k.feat, borderTop: `1px solid ${k.line}` }; },
  dvChip(T, color) { return { ...this.shift(T, color, false), display: "inline-flex", flexDirection: "row", alignItems: "center", gap: 10, padding: "10px 18px", minHeight: 0, cursor: "default", fontSize: 13 }; },
  mcHead(T) { return { display: "grid", gridTemplateColumns: "repeat(7,1fr)", borderBottom: `1px solid ${tok(T).line}` }; },
  mcHeadCell(T) { return { padding: "13px 4px", textAlign: "center", fontSize: 11, fontWeight: 800, color: tok(T).sub, letterSpacing: "0.1em", textTransform: "uppercase" }; },
  mcGrid(T) { return { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, background: tok(T).line }; },
  mcPad(T) { const k = tok(T), t = k.mode === "dark" ? `rgba(${k.bgRgb},.55)` : "rgba(28,43,34,.045)"; return { background: `linear-gradient(${t},${t}), ${k.surf}`, minHeight: 96 }; },
  mcCell(T, o) { const k = tok(T);
    return { background: o.active ? k.feat : k.surf, minHeight: 96, padding: "10px 12px", cursor: "pointer", border: "none", transition: "background .12s", position: "relative",
      boxShadow: o.today ? "inset 0 0 0 2px var(--vacc,#22C55E), 0 0 22px rgba(var(--vacc-rgb,34,197,94),.18)" : "none" }; },
  mcNum(T, today) { const k = tok(T); return { fontWeight: today ? 800 : 700, fontSize: 14, color: today ? k.hi : k.ink, marginBottom: 6 }; },
  tpCss(T) {
    const k = tok(T), d = k.mode === "dark";
    const bd = d ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)";
    const fld = d ? `rgba(${k.bgRgb},.6)` : "rgba(247,244,238,.7)";
    return `
      .vtp{background:${d ? `rgba(${k.bgRgb},.78)` : "rgba(28,43,34,.38)"} !important;backdrop-filter:blur(6px)}
      .vtp .time-picker-sheet{background:${k.surf} !important;border:1px solid ${k.line} !important;box-shadow:0 30px 80px rgba(0,0,0,${d ? ".55" : ".22"}),0 0 0 1px rgba(var(--vacc-rgb,34,197,94),.08) !important;border-radius:22px !important;color-scheme:${d ? "dark" : "light"}}
      @media (pointer:coarse){.vtp .time-picker-sheet{border-radius:22px 22px 0 0 !important}}
      .vtp button:focus{outline:none}.vtp button:focus-visible,.vtp input:focus-visible,.vtp textarea:focus-visible{outline:2px solid var(--vacc,#22C55E);outline-offset:2px}
      .vtp .vtp-x{width:36px !important;height:36px !important;border-radius:50% !important;background:transparent !important;border:1px solid ${bd} !important;color:${k.ink} !important}
      .vtp .vtp-x:hover{background:${k.faint} !important}
      .vtp .vtp-fld{border:1px solid ${bd} !important;background:${fld} !important;border-radius:999px !important}
      .vtp .vtp-fld.f{border-color:rgba(var(--vacc-rgb,34,197,94),.7) !important;box-shadow:0 0 0 3px rgba(var(--vacc-rgb,34,197,94),.12)}
      .vtp .vtp-fld input{color:${k.ink} !important}
      .vtp .vtp-ap{background:var(--vacc,#22C55E) !important;color:${k.onAccent} !important}
      .vtp .vtp-sum{background:${k.faint} !important;border:1px solid ${k.line};border-radius:16px !important}
      .vtp .vtp-h{color:${k.hi} !important}
      .vtp .vtp-chip{background:transparent !important;border:1px solid ${bd} !important;color:${k.sub} !important;border-radius:999px !important;box-shadow:none !important;padding:7px 15px !important}
      .vtp .vtp-chip:hover{background:${k.faint} !important}
      .vtp .vtp-chip.on{background:color-mix(in srgb,var(--c) 24%,transparent) !important;border-color:var(--c) !important;color:${k.ink} !important}
      .vtp textarea{border:1px solid ${bd} !important;background:${fld} !important;color:${k.ink} !important;border-radius:14px !important;box-sizing:border-box}
      .vtp textarea:focus{border-color:rgba(var(--vacc-rgb,34,197,94),.7) !important;box-shadow:0 0 0 3px rgba(var(--vacc-rgb,34,197,94),.12)}
      .vtp .sw-apply-days{background:${k.faint} !important;border:1px solid ${k.line} !important;border-radius:16px !important}
      .vtp .vtp-day{width:38px !important;height:38px !important;border-radius:50% !important;background:transparent !important;border:1px solid ${bd} !important;color:${k.sub} !important}
      .vtp .vtp-day:hover:not(:disabled){background:${k.faint} !important}
      .vtp .vtp-day.has{border-color:${k.warn} !important;color:${k.warn} !important}
      .vtp .vtp-day.on{background:var(--vacc,#22C55E) !important;border-color:transparent !important;color:${k.onAccent} !important}
      .vtp .vtp-save{background:var(--vacc,#22C55E) !important;color:${k.onAccent} !important;border-radius:999px !important;box-shadow:0 0 22px rgba(var(--vacc-rgb,34,197,94),.32)}
      .vtp .vtp-save:disabled{background:${k.faint} !important;color:${k.sub} !important;box-shadow:none}
      .vtp .vtp-rm{background:transparent !important;color:${d ? "#F87171" : "#B42318"} !important;border:1px solid ${d ? "rgba(248,113,113,.45)" : "rgba(180,35,24,.4)"} !important;border-radius:999px !important}
      @media (prefers-reduced-motion:reduce){.vtp *{transition:none !important}}`;
  },
  viewsCss(T) {
    const k = tok(T), d = k.mode === "dark";
    const bd = d ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)";
    return `
      .vsch .vday-nav{background:transparent !important;border:1px solid ${bd} !important;color:${k.ink} !important;border-radius:999px !important;height:40px;padding:0 18px !important}
      .vsch .vday-nav:hover{background:${k.faint} !important}
      .vsch .vday-t{font-size:24px !important;letter-spacing:-.4px;color:${k.ink} !important}
      .vsch .vday-add{background:transparent !important;border:1px dashed ${bd} !important;color:${k.sub} !important;border-radius:999px !important;padding:8px 18px !important}
      .vsch .vday-add:hover{border-color:rgba(var(--vacc-rgb,34,197,94),.7) !important;background:rgba(var(--vacc-rgb,34,197,94),.08) !important;color:${k.hi} !important}`;
  },
  title: {
    wrap: { position: "relative", marginRight: 12, minWidth: 0 },
    kicker(T) { return { fontSize: 13, color: tok(T).sub, fontWeight: 600 }; },
    range(T) { return { fontSize: 30, fontWeight: 800, letterSpacing: -0.5, color: tok(T).ink, lineHeight: 1.15, whiteSpace: "nowrap" }; },
  },
  seg(T) { const k = tok(T); return { display: "inline-flex", gap: 2, padding: 3, borderRadius: 999, background: k.surf, border: `1px solid ${k.line}` }; },
  segBtn(T, on) { const k = tok(T), d = k.mode === "dark";
    return { border: "none", cursor: "pointer", borderRadius: 999, padding: "9px 18px", fontSize: 13.5, fontWeight: 700,
      background: on ? (k.feat) : "transparent", color: on ? k.ink : k.sub }; },
  avatar(T, color) { const k = tok(T), d = k.mode === "dark", has = /^#[0-9a-f]{6}$/i.test(color || "");
    return { width: 38, height: 38, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
      background: has ? color : (k.feat), color: has ? ink(color) : k.hi, fontWeight: 800, fontSize: 12, letterSpacing: 0.3,
      boxShadow: d ? "inset 0 1px 0 rgba(255,255,255,.18), 0 0 0 1px rgba(247,244,238,.10)" : "0 0 0 1px rgba(28,43,34,.10)" }; },
  initials(name) { const w = String(name || "?").trim().split(/\s+/); return ((w[0] || "?")[0] + (w.length > 1 ? w[w.length - 1][0] : (w[0][1] || ""))).toUpperCase(); },
  dayNum(T, today) { const k = tok(T); return { fontSize: 22, fontWeight: 700, marginTop: 1, color: today ? k.hi : k.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, lineHeight: 1.2 }; },
  costLabel(T) { return { padding: "14px 16px", color: tok(T).sub, fontWeight: 800, fontSize: 11, letterSpacing: "0.08em", lineHeight: 1.7 }; },
  cost(T) { return { fontWeight: 800, fontSize: 15, color: tok(T).ink, fontVariantNumeric: "tabular-nums" }; },
  bar(T, pct, low) { const k = tok(T);
    return { track: { height: 4, borderRadius: 2, background: k.faint, margin: "7px 8px 6px", overflow: "hidden" },
             fill: { height: "100%", width: Math.max(0, Math.min(100, pct)) + "%", borderRadius: 2, background: low ? k.warn : k.lineStroke } }; },
  perHr(T, low) { const k = tok(T); return { fontSize: 12.5, fontWeight: low ? 700 : 500, color: low ? k.warn : k.sub, fontVariantNumeric: "tabular-nums" }; },
  good(T) { return tok(T).hi; },
  statusColor(T, status, onClock) { const d = tok(T).mode === "dark";
    if (onClock || status === "approved") return d ? "var(--vhi,#6EE7B7)" : "#157A47";
    if (status === "reviewed") return d ? "#7FB2FF" : "#1D5FD0";
    if (status === "rejected") return d ? "#F87171" : "#B42318";
    return tok(T).warn; },
  tsPunch(T, status, flagColor, onClock) { const k = tok(T), c = this.statusColor(T, status, onClock);
    return { background: tint(c, k.mode === "dark" ? "1F" : "1A"), color: k.ink, borderRadius: 10, padding: "8px 8px 8px 12px", fontSize: 11, lineHeight: 1.4,
      opacity: status === "rejected" ? 0.6 : 1, boxShadow: `inset 4px 0 0 ${c}` + (flagColor ? `, 0 0 0 1.5px ${flagColor}` : "") }; },
  tsChip(T, status, onClock) { return { fontSize: 10, fontWeight: 800, letterSpacing: "0.07em", color: this.statusColor(T, status, onClock), marginBottom: 3, whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }; },
  warn(T) { return tok(T).warn; },
  legend(T) { return { display: "flex", gap: 20, flexWrap: "wrap", padding: "12px 4px 0", fontSize: 12.5, color: tok(T).sub, fontWeight: 600 }; },
};
