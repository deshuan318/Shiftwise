// Shared building blocks for the Verix skin. Every area (Overview, Schedule,
// Verix page) imports from here so the look stays consistent.
import React from "react";

export const num = { fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" };

export const Lab = ({ k, children }) => (
  <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: k.sub }}>{children}</div>
);

export function Card({ k, feat, style, children, className, pad = "16px 18px" }) {
  return (
    <div className={className} style={{
      position: "relative", overflow: "hidden", borderRadius: 18, padding: pad, minWidth: 0,
      background: feat
        ? `radial-gradient(420px 240px at 92% 112%, rgba(var(--vacc-rgb,34,197,94),${k.glow}) 0%, rgba(var(--vacc-rgb,34,197,94),0) 70%), radial-gradient(260px 160px at 100% 100%, rgba(110,231,183,.2) 0%, rgba(110,231,183,0) 70%), ${k.feat}`
        : k.surf,
      border: `1px solid ${k.line}`, boxShadow: k.edge, ...style,
    }}>{children}</div>
  );
}

// Fine line with a soft area fill. Non-uniform scaling is fine for the stroke.
export function Line({ k, data, w = 420, h = 120, pad = 8, grid = true }) {
  const gid = React.useId().replace(/:/g, "");
  const d = (data || []).filter(v => v != null && isFinite(v));
  if (d.length < 2) return null;
  const mn = Math.min(...d) - 0.6, mx = Math.max(...d) + 0.6;
  const x = i => pad + i * (w - 2 * pad) / (d.length - 1);
  const y = v => h - pad - (v - mn) / ((mx - mn) || 1) * (h - 2 * pad);
  const path = d.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }} aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--vacc,#22C55E)" stopOpacity=".28" /><stop offset="1" stopColor="var(--vacc,#22C55E)" stopOpacity="0" /></linearGradient></defs>
      {grid && [0, 1, 2, 3].map(i => <line key={i} x1={0} x2={w} y1={pad + i * (h - 2 * pad) / 3} y2={pad + i * (h - 2 * pad) / 3} stroke={k.grid} vectorEffect="non-scaling-stroke" />)}
      <path d={`${path} L${x(d.length - 1)},${h - pad} L${x(0)},${h - pad} Z`} fill={`url(#${gid})`} />
      <path d={path} fill="none" stroke={k.lineStroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// Small trend line with a glowing end dot. The dot is HTML so it stays round.
export function Spark({ k, data, h = 46 }) {
  const d = (data || []).filter(v => v != null && isFinite(v));
  if (d.length < 2) return <div style={{ height: h }} />;
  const mn = Math.min(...d) - 0.6, mx = Math.max(...d) + 0.6, pad = 8, w = 420, hh = 120;
  const yy = (d[d.length - 1] === undefined) ? 0 : hh - pad - (d[d.length - 1] - mn) / ((mx - mn) || 1) * (hh - 2 * pad);
  return (
    <div style={{ position: "relative", height: h }}>
      <Line k={k} data={d} h={hh} grid={false} />
      <span style={{ position: "absolute", right: `${pad / w * 100}%`, top: `${yy / hh * 100}%`, width: 10, height: 10, marginRight: -5, marginTop: -5, borderRadius: "50%", background: k.em, boxShadow: "0 0 0 4px rgba(var(--vacc-rgb,34,197,94),.25), 0 0 14px rgba(110,231,183,.8)" }} />
    </div>
  );
}

export function Seg({ k, items, on, onChange, label }) {
  return (
    <span role="group" aria-label={label} style={{ display: "inline-flex", background: k.faint, borderRadius: 999, padding: 2 }}>
      {items.map(([v, t]) => (
        <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={on === v}
          style={{ border: "none", cursor: "pointer", borderRadius: 999, padding: "3px 9px", fontSize: 10.5, fontWeight: 700, background: on === v ? k.ink : "transparent", color: on === v ? (k.mode === "dark" ? "#050A07" : "#F7F4EE") : k.sub }}>{t}</button>
      ))}
    </span>
  );
}

export function Orb({ size = 160, fast = false }) {
  return (
    <div style={{ position: "relative", width: size, height: size, margin: "0 auto" }}>
      <style>{`.vkx-orb{animation:vkxorb 7s ease-in-out infinite}.vkx-halo{animation:vkxhalo 7s ease-in-out infinite}
      @keyframes vkxorb{50%{transform:scale(1.04)}}@keyframes vkxhalo{50%{opacity:.72;transform:scale(1.08)}}
      @media (prefers-reduced-motion:reduce){.vkx-orb,.vkx-halo{animation:none}}`}</style>
      <div className="vkx-halo" style={{ ...(fast ? { animationDuration: "2.4s" } : null), position: "absolute", inset: -size * 0.7, background: "radial-gradient(closest-side, rgba(var(--vacc-rgb,34,197,94),.34) 0%, rgba(110,231,183,.13) 45%, rgba(110,231,183,0) 100%)" }} />
      <div className="vkx-orb" style={{ ...(fast ? { animationDuration: "2.4s" } : null), position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 36% 30%, #D5FBE8 0%, var(--vhi,#6EE7B7) 18%, var(--vacc,#22C55E) 46%, #0B5A33 82%, #06331D 100%)", boxShadow: "0 0 0 1px rgba(110,231,183,.35), 0 0 60px rgba(var(--vacc-rgb,34,197,94),.45)" }} />
      <div style={{ position: "absolute", left: "20%", top: "12%", width: "34%", height: "22%", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,255,255,.7), rgba(255,255,255,0))", transform: "rotate(-28deg)" }} />
    </div>
  );
}

// Scale that follows the data: round steps, range hugging the data (not forced to start at 0).
export function niceRange(lo, hi, target = 4) {
  if (!isFinite(lo) || !isFinite(hi)) return { lo: 0, hi: 1, ticks: [0, 1], step: 1 };
  if (hi === lo) { const pad = Math.max(Math.abs(hi) * 0.1, 1); lo -= pad; hi += pad; }
  const raw = (hi - lo) / target, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
  const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
  const ticks = []; for (let t = a; t <= b + step / 1000; t += step) ticks.push(Math.round(t * 1000) / 1000);
  return { lo: a, hi: b, ticks, step };
}

// Line chart with a real scale: y ticks that follow the data, dated x labels,
// and exact values on the first, last, highest and lowest points.
export function AxisLine({ k, data, labels = [], fmt = v => String(v), h = 170, valueColor }) {
  const gid = React.useId().replace(/:/g, "");
  const ref = React.useRef(null);
  const [W, setW] = React.useState(560);
  React.useEffect(() => {
    const el = ref.current; if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const d = (data || []).map(v => (v == null || !isFinite(v) ? null : v));
  const vals = d.filter(v => v != null);
  if (vals.length < 2) return <div ref={ref} />;
  const sc = niceRange(Math.min(...vals), Math.max(...vals));
  const padL = 46, padR = 16, top = 24, bot = 24;
  const x = i => padL + i * (W - padL - padR) / (d.length - 1);
  const y = v => top + (h - top - bot) * (1 - (v - sc.lo) / ((sc.hi - sc.lo) || 1));
  const pts = d.map((v, i) => (v == null ? null : [x(i), y(v), v, i])).filter(Boolean);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const iMax = pts.reduce((b, p, i) => (p[2] > pts[b][2] ? i : b), 0), iMin = pts.reduce((b, p, i) => (p[2] < pts[b][2] ? i : b), 0);
  const show = new Set([0, pts.length - 1, iMax, iMin]);
  const last = pts.length - 1;
  const every = d.length > 7 ? 3 : 1;
  const lc = valueColor || k.ink;
  return (
    <div ref={ref} style={{ width: "100%" }}>
      <svg viewBox={`0 0 ${W} ${h}`} width={W} height={h} role="img" aria-label="Trend with scale" style={{ display: "block" }}>
        <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--vacc,#22C55E)" stopOpacity=".26" /><stop offset="1" stopColor="var(--vacc,#22C55E)" stopOpacity="0" /></linearGradient></defs>
        {sc.ticks.map(t => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke={k.grid} />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="10.5" fontWeight="600" fill={k.sub} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(t)}</text>
          </g>
        ))}
        <path d={`${path} L${pts[last][0]},${y(sc.lo)} L${pts[0][0]},${y(sc.lo)} Z`} fill={`url(#${gid})`} />
        <path d={path} fill="none" stroke={k.lineStroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i === last ? 5 : 2.6} fill={i === last ? k.em : k.surf} stroke={i === last ? "none" : k.lineStroke} strokeWidth="1.4" style={i === last ? { filter: "drop-shadow(0 0 6px rgba(var(--vacc-rgb,34,197,94),.8))" } : undefined} />)}
        {pts.map((p, i) => show.has(i) && (
          <text key={"v" + i} x={i === 0 ? p[0] + 8 : i === last ? Math.min(p[0] + 4, W - 2) : p[0]} y={p[1] - 10} textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"} fontSize="11" fontWeight="700" fill={i === last ? k.hi : lc} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(p[2])}</text>
        ))}
        {d.map((v, i) => (i % every === 0 || i === d.length - 1) && labels[i] && (
          <text key={"x" + i} x={x(i)} y={h - 6} textAnchor={i === 0 ? "start" : i === d.length - 1 ? "end" : "middle"} fontSize="10.5" fontWeight="600" fill={k.sub}>{labels[i]}</text>
        ))}
      </svg>
    </div>
  );
}

// Wraps a skin section. If it ever throws, show a small notice instead of a white screen.
export class Safe extends React.Component {
  constructor(p) { super(p); this.state = { bad: false }; }
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e) { try { console.error("Skin section failed:", e); } catch {} }
  render() {
    if (!this.state.bad) return this.props.children;
    return <div role="alert" style={{ padding: 16, borderRadius: 14, border: "1px solid rgba(128,128,128,.3)", fontSize: 13 }}>This section couldn't load. Refresh the page to try again.</div>;
  }
}
export const safe = Comp => function SafeSection(props) { return <Safe><Comp {...props} /></Safe>; };
