// Insights tab styles for the Verix skin. App.jsx keeps every handler and calculation;
// this file only decides what things look like.
import { tok } from "./tokens.js";

const BAD = { dark: "#F87171", light: "#B42318" };

export default {
  ink: T => tok(T).ink,
  sub: T => tok(T).sub,
  faint: T => tok(T).faint,
  good: T => tok(T).good,
  band: T => tok(T).feat,
  onScore: T => (tok(T).mode === "dark" ? "#04140A" : "#FFFFFF"),
  scoreColor(T, v) {
    const k = tok(T);
    return v >= 75 ? k.good : v >= 50 ? k.warn : BAD[k.mode];
  },
  scoreBg(T, v) {
    const k = tok(T);
    return v >= 75 ? "rgba(var(--vacc-rgb,34,197,94),.14)" : v >= 50 ? k.warnBg : k.mode === "dark" ? "rgba(248,113,113,.14)" : "rgba(180,35,24,.10)";
  },
  panel(T) {
    const k = tok(T);
    return { padding: "18px 22px", border: `1px solid ${k.line}`, background: k.surf, boxShadow: k.edge, borderRadius: 18 };
  },
  soon(T) {
    const d = tok(T).mode === "dark";
    return {
      box: { background: d ? "rgba(167,139,250,.10)" : "#EFEAFB", borderRadius: 12, padding: "12px 16px", border: `1px solid ${d ? "rgba(167,139,250,.28)" : "rgba(91,63,160,.25)"}` },
      title: d ? "#C4B5FD" : "#4C3490",
      text: d ? "rgba(247,244,238,.7)" : "#5B4A8A",
    };
  },
  css(T) {
    const k = tok(T), d = k.mode === "dark";
    const bd = d ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.16)";
    return `
      .vins button:focus{outline:none}
      .vins button:focus-visible{outline:2px solid var(--vacc,#22C55E) !important;outline-offset:2px}
      .vins .vins-h{font-size:28px !important;letter-spacing:-.02em;color:${k.ink} !important}
      .vins .vins-ic{width:40px !important;height:40px !important;border-radius:50% !important;background:transparent !important;border:1px solid ${bd} !important}
      .vins .vins-ic.on{background:${k.feat} !important;border-color:rgba(var(--vacc-rgb,34,197,94),.5) !important}
      .vins .vins-gen{background:var(--vacc,#22C55E) !important;color:${k.onAccent} !important;border-radius:999px !important;height:40px;padding:0 22px !important;box-shadow:0 0 22px rgba(var(--vacc-rgb,34,197,94),.32)}
      .vins .vins-gen:disabled{background:${k.faint} !important;color:${k.sub} !important;box-shadow:none}
      .vins .vins-pill{height:40px !important;border-radius:999px !important;padding:0 16px !important;background:transparent !important;border:1px solid ${bd} !important;color:${k.ink} !important}
      .vins .vins-pill:hover{background:${k.faint} !important}
      .vins .vins-pill.on{background:${k.feat} !important;border-color:rgba(var(--vacc-rgb,34,197,94),.5) !important;color:${k.ink} !important}
      .vins .vins-opt{background:transparent !important;border:1px solid ${bd} !important;color:${k.ink} !important;border-radius:999px !important}
      .vins .vins-opt:hover{background:${k.faint} !important}
      .vins .vins-opt.on{background:var(--vacc,#22C55E) !important;border-color:transparent !important;color:${k.onAccent} !important}
      .vins .vins-x{background:transparent !important;border:1px solid ${bd} !important;color:${k.ink} !important}
      @media (prefers-reduced-motion:reduce){.vins *{transition:none !important}}`;
  },
};
