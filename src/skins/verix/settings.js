// Settings tab styles for the Verix skin. App.jsx keeps every handler and calculation;
// this file only decides what things look like. Most of it is scoped CSS under .vset.
import { tok } from "./tokens.js";

const ICON = { general: "◧", roster: "☻", kiosk: "⌗", print: "⎙", data: "⛁", audit: "☰" };

export default {
  icon: (id, fallback) => ICON[id] || fallback,
  good: T => tok(T).good,
  bad: T => (tok(T).mode === "dark" ? "#F87171" : "#B42318"),
  warnBg: T => tok(T).warnBg,
  warnLn: T => tok(T).warnLn,
  toggle: (T, off) => (off ? tok(T).faint : "var(--vacc,#22C55E)"),
  knob: T => (tok(T).mode === "dark" ? "#04140A" : "#FFFFFF"),
  ghostFile: T => { const k = tok(T);
    return { background: "transparent", color: k.ink, border: `1px solid ${k.mode === "dark" ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)"}` }; },
  css(T) {
    const k = tok(T), d = k.mode === "dark";
    const bd = d ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)";
    const fld = d ? `rgba(${k.bgRgb},.6)` : "rgba(247,244,238,.7)";
    const pr = d ? "rgb(34, 197, 94)" : "rgb(21, 122, 71)";
    return `
      .vset button:focus{outline:none}
      .vset button:focus-visible,.vset input:focus-visible,.vset select:focus-visible{outline:2px solid var(--vacc,#22C55E) !important;outline-offset:2px}
      .vset .vset-h{font-size:30px !important;letter-spacing:-.5px;color:${k.ink} !important}
      .vset .sw-settings{background:${k.surf} !important;border:1px solid ${k.line} !important;border-radius:22px !important;box-shadow:${k.edge} !important;min-height:560px !important}
      .vset .sw-set-col1,.vset .sw-set-col2{padding:14px !important;border-right:1px solid ${k.line} !important}
      .vset .sw-set-col2{background:${d ? `rgba(${k.bgRgb},.35)` : "rgba(28,43,34,.03)"} !important}
      .vset .sw-set-col3{padding:22px 26px !important}
      .vset .vset-cat,.vset .vset-fol{border:1px solid transparent !important;border-radius:14px !important;background:transparent !important;color:${k.ink} !important;position:relative}
      .vset .vset-cat:hover,.vset .vset-fol:hover{background:${k.faint} !important}
      .vset .vset-cat.on,.vset .vset-fol.on{background:${k.feat} !important;border-color:rgba(var(--vacc-rgb,34,197,94),.45) !important;box-shadow:0 0 28px rgba(var(--vacc-rgb,34,197,94),.10)}
      .vset .vset-cat.on::before,.vset .vset-fol.on::before{content:"";position:absolute;left:-1px;top:14px;bottom:14px;width:3px;border-radius:0 3px 3px 0;background:var(--vacc,#22C55E)}
      .vset .vset-cat .vset-ic{background:transparent !important;border:1px solid ${k.line};border-radius:11px !important;color:${k.sub};width:34px !important;height:34px !important;font-size:15px !important}
      .vset .vset-cat.on .vset-ic{color:${k.hi};border-color:rgba(var(--vacc-rgb,34,197,94),.4)}
      .vset .vset-cat .sw-set-catsub{color:${k.sub} !important}
      .vset .vset-h3{font-size:22px !important;letter-spacing:-.3px;color:${k.ink} !important}
      .vset .sw-card{background:transparent !important;box-shadow:none !important;border:1px solid ${k.line} !important;border-radius:16px !important}
      .vset .sw-set-col3 input:not([type=color]):not([type=file]):not([type=checkbox]),.vset .sw-set-col3 select,.vset .sw-set-col3 textarea{box-sizing:border-box !important;max-width:100%;border-radius:14px !important;border:1px solid ${bd} !important;background:${fld} !important;color:${k.ink} !important;color-scheme:${d ? "dark" : "light"}}
      .vset .sw-set-col3 input:focus,.vset .sw-set-col3 select:focus{border-color:rgba(var(--vacc-rgb,34,197,94),.7) !important;box-shadow:0 0 0 3px rgba(var(--vacc-rgb,34,197,94),.14)}
      .vset .sw-set-col3 button{border-radius:999px}
      .vset .sw-set-col3 button[style*="background: ${pr}"]{color:${k.onAccent} !important;box-shadow:0 0 18px rgba(var(--vacc-rgb,34,197,94),${d ? ".32" : ".18"})}
      .vset .vset-themes{display:grid !important;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px !important}
      .vset .vset-theme{border-radius:16px !important;border:1px solid ${k.line} !important;box-shadow:none !important;background:transparent !important}
      .vset .vset-theme > div:first-child{display:none !important}
      .vset .vset-theme > div:last-child{padding:12px !important;flex-wrap:wrap;background:transparent !important;justify-content:space-between}
      .vset .vset-lay{border-radius:16px !important;border:1px solid ${k.line} !important;box-shadow:none !important;background:transparent !important}
      .vset .vset-lay:hover{background:${k.faint} !important}
      .vset .vset-lay.on{border-color:rgba(var(--vacc-rgb,34,197,94),.55) !important;box-shadow:0 0 0 3px rgba(var(--vacc-rgb,34,197,94),.12) !important}
      .vset .vset-theme.on{border-color:rgba(var(--vacc-rgb,34,197,94),.55) !important;box-shadow:0 0 0 3px rgba(var(--vacc-rgb,34,197,94),.12) !important}
      .vset .vset-keep button,.vset .vset-keep input{border-radius:revert}
      @media (prefers-reduced-motion:reduce){.vset *{transition:none !important}}`;
  },
};
