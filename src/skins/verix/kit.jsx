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
        ? `radial-gradient(420px 240px at 92% 112%, rgba(34,197,94,${k.glow}) 0%, rgba(34,197,94,0) 70%), radial-gradient(260px 160px at 100% 100%, rgba(110,231,183,.2) 0%, rgba(110,231,183,0) 70%), ${k.feat}`
        : k.surf,
      border: `1px solid ${k.line}`, boxShadow: k.edge, ...style,
    }}>{children}</div>
  );
}

// Fine line with a soft area fill. Non-uniform scaling is fine for the stroke.
export function Line({ k, data, w = 420, h = 120, pad = 8, grid = true }) {
  const d = (data || []).filter(v => v != null && isFinite(v));
  if (d.length < 2) return null;
  const mn = Math.min(...d) - 0.6, mx = Math.max(...d) + 0.6;
  const x = i => pad + i * (w - 2 * pad) / (d.length - 1);
  const y = v => h - pad - (v - mn) / ((mx - mn) || 1) * (h - 2 * pad);
  const path = d.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const gid = React.useId().replace(/:/g, "");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }} aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#22C55E" stopOpacity=".28" /><stop offset="1" stopColor="#22C55E" stopOpacity="0" /></linearGradient></defs>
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
      <span style={{ position: "absolute", right: `${pad / w * 100}%`, top: `${yy / hh * 100}%`, width: 10, height: 10, marginRight: -5, marginTop: -5, borderRadius: "50%", background: k.em, boxShadow: "0 0 0 4px rgba(34,197,94,.25), 0 0 14px rgba(110,231,183,.8)" }} />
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

export function Orb({ size = 160 }) {
  return (
    <div style={{ position: "relative", width: size, height: size, margin: "0 auto" }}>
      <style>{`.vkx-orb{animation:vkxorb 7s ease-in-out infinite}.vkx-halo{animation:vkxhalo 7s ease-in-out infinite}
      @keyframes vkxorb{50%{transform:scale(1.04)}}@keyframes vkxhalo{50%{opacity:.72;transform:scale(1.08)}}
      @media (prefers-reduced-motion:reduce){.vkx-orb,.vkx-halo{animation:none}}`}</style>
      <div className="vkx-halo" style={{ position: "absolute", inset: -size * 0.7, background: "radial-gradient(closest-side, rgba(34,197,94,.34) 0%, rgba(110,231,183,.13) 45%, rgba(110,231,183,0) 100%)" }} />
      <div className="vkx-orb" style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 36% 30%, #D5FBE8 0%, #6EE7B7 18%, #22C55E 46%, #0B5A33 82%, #06331D 100%)", boxShadow: "0 0 0 1px rgba(110,231,183,.35), 0 0 60px rgba(34,197,94,.45)" }} />
      <div style={{ position: "absolute", left: "20%", top: "12%", width: "34%", height: "22%", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,255,255,.7), rgba(255,255,255,0))", transform: "rotate(-28deg)" }} />
    </div>
  );
}
