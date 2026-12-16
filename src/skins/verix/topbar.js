// Top bar for the Verix skin: frosted bar, "V" tile, pill tabs with a glowing dot.
// App.jsx keeps the logic (tabs, business name, bell, weather, sign out) and
// asks this file only for styles. The bell, weather and sign-out buttons are
// restyled with the CSS below because their markup stays in App.jsx.
import { tok } from "./tokens.js";

const dark = T => tok(T).mode === "dark";

export default {
  css(T) {
    const k = tok(T), d = dark(T);
    const btn = d ? "rgba(247,244,238,0.06)" : "rgba(28,43,34,0.05)";
    const bd = d ? "rgba(247,244,238,0.14)" : "rgba(28,43,34,0.14)";
    return `
      .vtop .top-stats button{background:${btn} !important;border:1px solid ${bd} !important;color:${k.ink} !important;border-radius:12px !important}
      .vtop .top-stats button:hover{background:${d ? "rgba(247,244,238,0.12)" : "rgba(28,43,34,0.09)"} !important}
      ${d ? "" : `.vtop .top-stats svg[stroke="#FFFFFF"]{stroke:#1C2B22}`}
      .vtop .nav-tab-btn:hover{color:${k.ink} !important}
      .vtop .nav-tab-btn:focus{outline:none}
      .vtop .nav-tab-btn:focus-visible{outline:2px solid var(--vacc,#22C55E);outline-offset:2px}
      .vtop .biz-input{color:${k.ink} !important}
      .vtop .biz-input:focus{box-shadow:0 0 0 2px rgba(var(--vacc-rgb,34,197,94),.45);border-radius:8px}
      @media (prefers-reduced-motion:reduce){.vtop *{transition:none !important}}`;
  },
  bar(T) {
    const k = tok(T), d = dark(T);
    return {
      background: d ? "rgba(5,10,7,0.88)" : "rgba(247,244,238,0.9)",
      backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
      position: "sticky", top: 0, zIndex: 400, borderBottom: `1px solid ${k.line}`,
    };
  },
  logo(T) {
    const d = dark(T);
    return { width: 40, height: 40, borderRadius: 12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 19, fontWeight: 800, background: k.feat, color: d ? "var(--vhi,#6EE7B7)" : "#157A47",
      boxShadow: d ? "inset 0 1px 0 rgba(247,244,238,0.12)" : "inset 0 1px 0 rgba(255,255,255,0.9), 0 0 0 1px rgba(28,43,34,0.08)" };
  },
  tab(T, active) {
    const k = tok(T), d = dark(T);
    return {
      display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.15s",
      borderRadius: 999, padding: "9px 16px", fontWeight: 600, fontSize: 14.5,
      background: active ? (k.feat) : "transparent",
      color: active ? k.ink : k.sub,
      border: active ? `1px solid ${d ? "rgba(247,244,238,0.12)" : "rgba(28,43,34,0.12)"}` : "1px solid transparent",
    };
  },
  dot: { width: 6, height: 6, borderRadius: "50%", background: "var(--vacc,#22C55E)", boxShadow: "0 0 8px var(--vacc,#22C55E)", flexShrink: 0 },
};
