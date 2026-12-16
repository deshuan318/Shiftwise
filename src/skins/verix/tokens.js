// Everything visual that is specific to the Verix look lives in this file and
// this folder. Dark and light share one set of components and only swap tokens.
const DARK = {
  mode: "dark",
  ink: "#F7F4EE", sub: "rgba(247,244,238,0.66)", line: "rgba(247,244,238,0.09)",
  surf: "#0D1711", feat: "#1C2B22", faint: "rgba(247,244,238,0.10)",
  em: "#22C55E", lineStroke: "#6EE7B7", good: "#6EE7B7",
  warn: "#F2B866", warnBg: "rgba(242,184,102,0.14)", warnLn: "rgba(242,184,102,0.40)",
  glow: 0.34,
  edge: "inset 0 1px 0 rgba(247,244,238,0.09), inset 0 -10px 24px rgba(0,0,0,0.28), 0 10px 30px rgba(0,0,0,0.45)",
  grid: "rgba(247,244,238,0.09)", onAccent: "#04140A",
  acc: "#22C55E", accRgb: "34,197,94", hi: "#6EE7B7", bgRgb: "5,10,7", barA: "#2E4538", barB: "#1C2B22",
};
const LIGHT = {
  mode: "light",
  ink: "#1C2B22", sub: "rgba(28,43,34,0.68)", line: "rgba(28,43,34,0.09)",
  surf: "#FFFDF8", feat: "#E6F2E9", faint: "rgba(28,43,34,0.09)",
  em: "#22C55E", lineStroke: "#16A34A", good: "#157A47",
  warn: "#8A4B1E", warnBg: "#F3E6D3", warnLn: "rgba(138,75,30,0.35)",
  glow: 0.32,
  edge: "inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -8px 20px rgba(28,43,34,0.04), 0 8px 24px rgba(28,43,34,0.08)",
  grid: "rgba(28,43,34,0.09)", onAccent: "#04140A",
  acc: "#22C55E", accRgb: "34,197,94", hi: "#157A47", bgRgb: "247,244,238", barA: "#DDE8DD", barB: "#C9D9CB",
};
// ── Tokens for the other themes ──
// Verix Dark and Verix Light keep the hand-tuned sets above. Every other theme
// (Fieldwork, Commander, Precision, Classic) gets the same structure, built
// from its own palette: its accent drives glows, selected states and buttons.
const rgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return [28, 43, 34]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const hx = a => "#" + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hx(x.map((v, i) => v * t + y[i] * (1 - t))); };
const lum = h => { const c = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const cache = {};
function derive(T) {
  const key = [T.id, T.bg, T.surface, T.accent, T.text].join("|");
  if (cache[key]) return cache[key];
  const dark = lum(T.bg) < 0.25, ink = T.text, acc = T.accent, ir = rgb(ink).join(",");
  let hi = acc;
  if (dark) hi = mix("#FFFFFF", acc, 0.25);
  else { let n = 0; while (ratio(hi, T.surface) < 4.5 && n++ < 12) hi = mix("#000000", hi, 0.12); }
  const base = dark ? DARK : LIGHT;
  const out = { ...base, mode: dark ? "dark" : "light", ink, sub: T.sub, line: `rgba(${ir},${dark ? 0.10 : 0.10})`, surf: T.surface,
    feat: mix(acc, T.surface, dark ? 0.2 : 0.12), faint: `rgba(${ir},${dark ? 0.10 : 0.08})`, em: acc, lineStroke: dark ? hi : acc, hi, good: dark ? "#6EE7B7" : "#157A47",
    grid: `rgba(${ir},0.10)`, onAccent: lum(acc) > 0.35 ? "#101010" : "#FFFFFF", acc, accRgb: rgb(acc).join(","), bgRgb: rgb(T.bg).join(","), glow: 0.30, barA: mix(acc, T.surface, dark ? 0.32 : 0.22), barB: mix(acc, T.surface, dark ? 0.18 : 0.12) };
  return (cache[key] = out);
}
export const tok = T => (!T ? DARK : T.id === "verix_dark" ? DARK : T.id === "verix_light" ? LIGHT : derive(T));
export const vars = T => { const k = tok(T); return `:root{--vacc:${k.acc};--vacc-rgb:${k.accRgb};--vhi:${k.hi}}`; };
