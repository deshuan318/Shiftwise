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
};
export const tok = T => (T && T.id === "verix_light" ? LIGHT : DARK);
