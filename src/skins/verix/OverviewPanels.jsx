// Overview > lower panels, Verix look. Display only: data is built in App.jsx.
//   chart:  { empty, days:[{day, sales|null, labor}], lastLabel? }
//   items:  { state:"loading"|"error"|"empty"|"ok", emptyText, rows:[{key,name,salesText,units,pct}], onRetry, onAll }
//   hours:  [{ name, hours, over }]
//   daily:  { rows:[{day, salesText, laborText, pctText, tone}], onView }
import React from "react";
import { tok } from "./tokens.js";
import { Card, Lab, num } from "./kit.jsx";

const money = n => `$${n >= 1000 ? (n / 1000).toFixed(1) + "k" : Math.round(n)}`;
const Empty = ({ k, children }) => <div style={{ minHeight: 140, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", color: k.sub, fontSize: 13, padding: "0 12px" }}>{children}</div>;
const Link = ({ k, onClick, children }) => <button type="button" onClick={onClick} style={{ background: "none", border: "none", color: k.good, fontWeight: 700, fontSize: 12.5, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>{children}</button>;

function SalesLabor({ k, c }) {
  // Draw at the real width so labels stay readable on a phone.
  const ref = React.useRef(null);
  const [W, setW] = React.useState(640);
  React.useEffect(() => {
    const el = ref.current; if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = 220, padL = 6, padR = 6, top = 26, bot = 26;
  const vals = c.days.flatMap(d => [d.sales || 0, d.labor || 0]);
  const max = Math.max(...vals, 1) * 1.08;
  const n = c.days.length, slot = (W - padL - padR) / n, bw = Math.min(46, slot * 0.58);
  const y = v => top + (H - top - bot) * (1 - v / max);
  const best = c.days.reduce((b, d, i) => ((d.sales || 0) > (c.days[b].sales || 0) ? i : b), 0);
  const cx = i => padL + slot * i + slot / 2;
  const line = c.days.map((d, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)},${y(d.labor || 0).toFixed(1)}`).join(" ");
  return (
    <div ref={ref} style={{ width: "100%" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Sales and labor cost by day" style={{ display: "block" }}>
      <defs>
        <linearGradient id="vkxbar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={k.mode === "dark" ? "#2E4538" : "#DDE8DD"} /><stop offset="1" stopColor={k.mode === "dark" ? "#1C2B22" : "#C9D9CB"} /></linearGradient>
        <linearGradient id="vkxbest" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6EE7B7" /><stop offset="1" stopColor="#22C55E" /></linearGradient>
      </defs>
      {[0, 1, 2, 3].map(i => <line key={i} x1={0} x2={W} y1={top + i * (H - top - bot) / 3} y2={top + i * (H - top - bot) / 3} stroke={k.grid} />)}
      {c.days.map((d, i) => d.sales != null && d.sales > 0 && (
        <g key={d.day}>
          <rect x={cx(i) - bw / 2} y={y(d.sales)} width={bw} height={Math.max(2, H - bot - y(d.sales))} rx="9" fill={i === best ? "url(#vkxbest)" : "url(#vkxbar)"} style={i === best ? { filter: "drop-shadow(0 0 10px rgba(34,197,94,.45))" } : undefined} />
          <text x={cx(i)} y={y(d.sales) - 7} textAnchor="middle" fontSize="11" fontWeight="700" fill={i === best ? k.good : k.sub} style={{ fontVariantNumeric: "tabular-nums" }}>{money(d.sales)}</text>
        </g>
      ))}
      <path d={line} fill="none" stroke={k.mode === "dark" ? "#F2B866" : "#8A4B1E"} strokeWidth="1.8" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round" />
      {c.days.map((d, i) => d.labor > 0 && <circle key={i} cx={cx(i)} cy={y(d.labor)} r="3.5" fill={k.surf} stroke={k.mode === "dark" ? "#F2B866" : "#8A4B1E"} strokeWidth="1.6" />)}
      {c.days.map((d, i) => <text key={d.day} x={cx(i)} y={H - 7} textAnchor="middle" fontSize="11.5" fontWeight="600" fill={k.sub}>{d.day}</text>)}
    </svg>
    </div>
  );
}

export default function OverviewPanels({ T, data }) {
  const k = tok(T);
  const { chart, items, hours, daily } = data;
  const maxH = Math.max(40, ...hours.map(h => h.hours));
  const toneColor = t => (t === "bad" ? k.warn : t === "warn" ? k.warn : k.good);
  const toneMark = t => (t === "bad" ? "▲" : t === "warn" ? "◆" : "●");
  return (
    <div className="vkx-panels">
      <style>{`.vkx-panels{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}
        .vkx-a{grid-column:span 8}.vkx-b{grid-column:span 4}.vkx-c{grid-column:span 5}.vkx-d{grid-column:span 7}
        @media (max-width:900px){.vkx-a,.vkx-b,.vkx-c,.vkx-d{grid-column:1 / -1}}`}</style>

      <Card k={k} className="vkx-a">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          <Lab k={k}>Sales vs. labor</Lab>
          <div style={{ display: "flex", gap: 14, fontSize: 12, fontWeight: 600, color: k.sub }}>
            <span><span style={{ display: "inline-block", width: 12, height: 8, borderRadius: 3, background: "#22C55E", marginRight: 6 }} />Sales (best day)</span>
            <span><span style={{ display: "inline-block", width: 16, borderTop: `2px dashed ${k.warn}`, verticalAlign: "middle", marginRight: 6 }} />Labor cost</span>
          </div>
        </div>
        {chart.empty ? <Empty k={k}>No sales or scheduled labor this week yet.</Empty> : <SalesLabor k={k} c={chart} />}
      </Card>

      <Card k={k} className="vkx-b">
        <Lab k={k}>Top items this week</Lab>
        {items.state === "loading" ? <Empty k={k}>Loading item sales…</Empty>
          : items.state === "error" ? <Empty k={k}>Couldn't load item sales. <Link k={k} onClick={items.onRetry}>Retry</Link></Empty>
          : items.state === "empty" ? <Empty k={k}>{items.emptyText}</Empty>
          : (
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 13 }}>
              {items.rows.map(r => (
                <div key={r.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13 }}>
                    <span style={{ fontWeight: 700, color: k.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</span>
                    <span style={{ ...num, color: k.sub, whiteSpace: "nowrap" }}>{r.salesText} · {r.units}</span>
                  </div>
                  <div style={{ height: 4, background: k.faint, borderRadius: 2, marginTop: 6 }}><div style={{ height: 4, borderRadius: 2, width: `${r.pct}%`, background: "linear-gradient(90deg,#22C55E,#6EE7B7)" }} /></div>
                </div>
              ))}
              <Link k={k} onClick={items.onAll}>All items in Report Builder →</Link>
            </div>
          )}
      </Card>

      <Card k={k} className="vkx-c">
        <Lab k={k}>Scheduled hours by employee</Lab>
        {hours.length === 0 ? <Empty k={k}>No shifts scheduled this week.</Empty> : (
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 12 }}>
            {hours.map(h => (
              <div key={h.name}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ fontWeight: 700, color: k.ink }}>{h.name}</span>
                  <span style={{ ...num, fontWeight: 700, color: h.over ? k.warn : k.sub }}>{h.hours}h{h.over ? " · OVERTIME" : ""}</span>
                </div>
                <div style={{ height: 6, background: k.faint, borderRadius: 3, marginTop: 6 }}><div style={{ height: 6, borderRadius: 3, width: `${Math.min(100, h.hours / maxH * 100)}%`, background: h.over ? k.warn : "linear-gradient(90deg,#22C55E,#6EE7B7)" }} /></div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card k={k} className="vkx-d">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <Lab k={k}>Daily breakdown</Lab>
          <Link k={k} onClick={daily.onView}>View →</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "48px 1fr 1fr 78px", gap: 8, padding: "8px 0 6px", fontSize: 11, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: k.sub, borderBottom: `1px solid ${k.line}` }}>
          <span>Day</span><span style={{ textAlign: "right" }}>Sales</span><span style={{ textAlign: "right" }}>Labor</span><span style={{ textAlign: "right" }}>Labor %</span>
        </div>
        {daily.rows.map(r => (
          <div key={r.day} style={{ ...num, display: "grid", gridTemplateColumns: "48px 1fr 1fr 78px", gap: 8, padding: "9px 0", borderBottom: `1px solid ${k.line}`, fontSize: 13.5, alignItems: "center" }}>
            <span style={{ fontWeight: 700, color: k.ink }}>{r.day}</span>
            <span style={{ textAlign: "right", color: r.salesText === "—" ? k.sub : k.ink }}>{r.salesText}</span>
            <span style={{ textAlign: "right", color: r.laborText === "—" ? k.sub : k.ink }}>{r.laborText}</span>
            <span style={{ textAlign: "right", fontWeight: 700, color: r.tone ? toneColor(r.tone) : k.sub }}>{r.tone ? toneMark(r.tone) + " " : ""}{r.pctText}</span>
          </div>
        ))}
        <div style={{ fontSize: 11.5, color: k.sub, marginTop: 10 }}>▲ well above target · ◆ near target · ● on or under target</div>
      </Card>
    </div>
  );
}
