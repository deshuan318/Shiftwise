// Overview > top metrics, Verix look: one hero (labor %) plus three tiles.
// Pure display. All numbers arrive preformatted in `data` from renderOverview.
import React from "react";
import { tok } from "./tokens.js";
import { Card, Lab, AxisLine, Seg, num } from "./kit.jsx";

const TONE = { good: "On target", warn: "Near target", bad: "Above target" };

function Delta({ k, good, children }) {
  return <span style={{ fontWeight: 700, color: good ? k.good : k.warn }}>{children}</span>;
}

export default function OverviewKpis({ T, data }) {
  const k = tok(T);
  const { sales, payroll, laborPct: lp, forecast } = data;
  const toneColor = lp.tone === "good" ? k.good : k.warn;
  const trend = lp.trend || [];
  return (
    <div className="vkx-kpis">
      <style>{`.vkx-kpis{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}
        .vkx-hero{grid-column:1 / span 7;min-height:360px;display:flex;flex-direction:column}
        .vkx-right{grid-column:8 / span 5;display:grid;grid-template-rows:1fr auto;gap:12px;min-width:0}
        .vkx-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        @media (max-width:900px){.vkx-hero,.vkx-right{grid-column:1 / -1}.vkx-hero{min-height:340px}}`}</style>

      <Card k={k} feat className="vkx-hero" style={{ padding: "22px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <Lab k={k}>Labor % of sales</Lab>
          <Seg k={k} label="Actual or projected" items={[["actual", "Actual"], ["projected", "Projected"]]} on={lp.mode} onChange={lp.onMode} />
        </div>
        <div style={{ ...num, fontSize: "clamp(64px, 9vw, 100px)", fontWeight: 600, lineHeight: 1, marginTop: 12, color: k.ink }}>
          {lp.value}{lp.unit && <span style={{ fontSize: "0.38em", fontWeight: 500, color: k.sub, marginLeft: 4 }}>{lp.unit}</span>}
        </div>
        <div style={{ marginTop: 12, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {lp.tone && lp.unit && (
            <span style={{ background: lp.tone === "good" ? "rgba(34,197,94,.14)" : k.warnBg, border: `1px solid ${lp.tone === "good" ? "rgba(34,197,94,.4)" : k.warnLn}`, color: toneColor, fontWeight: 700, fontSize: 13, padding: "4px 10px", borderRadius: 999 }}>
              {lp.tone === "good" ? "●" : "▲"} {TONE[lp.tone]}
            </span>
          )}
          <span style={{ color: k.sub, fontSize: 14.5 }}>{lp.note}</span>
        </div>
        {trend.length > 1 && (
          <div style={{ marginTop: "auto", paddingTop: 22 }}>
            <AxisLine k={k} data={trend} labels={lp.labels} fmt={v => `${Math.round(v * 10) / 10}%`} h={190} />
            <div style={{ fontSize: 11.5, color: k.sub, fontWeight: 600, marginTop: 4 }}>Labor % of sales, last {trend.length} weeks with sales</div>
          </div>
        )}
      </Card>

      <div className="vkx-right">
      <Card k={k} feat style={{ display: "flex", flexDirection: "column" }}>
        <Lab k={k}>Sales this week</Lab>
        <div style={{ ...num, fontSize: 40, fontWeight: 600, lineHeight: 1.05, marginTop: 8, color: k.ink }}>{sales.text}</div>
        <div style={{ fontSize: 12.5, marginTop: 5, color: k.sub }}>{sales.note}</div>
        <div style={{ marginTop: "auto", paddingTop: 10 }}><AxisLine k={k} data={sales.trend} labels={sales.labels} fmt={v => `$${Math.abs(v) >= 1000 ? (Math.round(v / 100) / 10) + "k" : Math.round(v)}`} h={170} /></div>
      </Card>

      <div className="vkx-pair">
      <Card k={k} style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <Lab k={k}>Payroll</Lab>
          <Seg k={k} label="Projected or actual payroll" items={[["projected", "Proj"], ["actual", "Actual"]]} on={payroll.mode} onChange={payroll.onMode} />
        </div>
        <div style={{ ...num, fontSize: 30, fontWeight: 600, marginTop: 8, color: payroll.over ? k.warn : k.ink }}>{payroll.text}</div>
        <div style={{ fontSize: 12.5, marginTop: 4, color: payroll.over ? k.warn : k.sub, fontWeight: payroll.over ? 700 : 500 }}>{payroll.over ? "Over budget · " : ""}{payroll.note}</div>
      </Card>

      <Card k={k} style={{ display: "flex", flexDirection: "column" }}>
        <Lab k={k}>{forecast.label}</Lab>
        <div style={{ ...num, fontSize: 30, fontWeight: 600, marginTop: 8, color: k.ink }}>{forecast.text}</div>
        <div style={{ fontSize: 12.5, marginTop: 4, color: k.sub }}>{forecast.note}</div>
      </Card>
      </div>
      </div>
    </div>
  );
}
