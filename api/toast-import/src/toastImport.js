// src/toastImport.js
// Reads a Toast export in the browser and turns it into daily + hourly sales.
// Pure functions (no React) so they can be tested on their own.
//
// Accepts:
//  - OrderDetails.csv / CheckDetails.csv (one row per order/check, with an
//    open time) → daily AND hourly sales
//  - any daily summary CSV with a date column and a net/gross sales column
//    → daily sales only
//  - the .zip Toast downloads (one export, or a folder per day from Toast's
//    scheduled data exports) — the best file inside is picked automatically
// Sales figure = net (after discounts, before tax and tips) wherever the
// export has it, so it matches what the Toast API sync stores.

import { unzipSync, strFromU8 } from "fflate";

// RFC-4180 CSV (quoted fields, "" escapes, newlines inside quotes)
export function parseCSV(text) {
  const rows = []; let row = []; let cur = ""; let q = false;
  const s = String(text || "").replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some(v => v.trim() !== "")) rows.push(row);
      row = [];
    } else cur += c;
  }
  row.push(cur);
  if (row.some(v => v.trim() !== "")) rows.push(row);
  return rows;
}

const norm = h => String(h || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const money = v => {
  let t = String(v ?? "").trim();
  const neg = /^\(.*\)$/.test(t) || /^-/.test(t.replace(/[$\s]/g, ""));
  t = t.replace(/[^0-9.]/g, "");
  const n = parseFloat(t);
  return isFinite(n) ? (neg ? -n : n) : null;
};
const truthy = v => /^(true|yes|y|1|voided|void)$/i.test(String(v || "").trim());

// Wall-clock date (+ hour if present). No timezone shifting: exports are in
// the restaurant's local time already.
export function parseWhen(dateStr, timeStr) {
  const s = String(dateStr || "").trim();
  let y, mo, d, rest = "";
  let m;
  if ((m = s.match(/^(\d{4})(\d{2})(\d{2})$/))) { [, y, mo, d] = m; }
  else if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(.*)$/))) { [, y, mo, d, rest] = m; }
  else if ((m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})(.*)$/))) {
    [, mo, d, y, rest] = m;
    if (y.length === 2) y = "20" + y;
  } else return null;
  const date = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  if (isNaN(Date.parse(date + "T12:00:00Z"))) return null;
  const t = (rest && /\d/.test(rest) ? rest : String(timeStr || "")).trim().replace(/^T/, "");
  let hour = null;
  const tm = t.match(/(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*([AaPp][Mm])?/);
  if (tm) {
    let h = parseInt(tm[1], 10);
    const ap = tm[3]?.toLowerCase();
    if (ap === "pm" && h < 12) h += 12;
    if (ap === "am" && h === 12) h = 0;
    if (h >= 0 && h <= 23) hour = h;
  }
  return { date, hour };
}

const pick = (headers, names) => {
  for (const n of names) { const i = headers.indexOf(n); if (i >= 0) return i; }
  return -1;
};

// One CSV → { days: {date: {revenue, transactions}}, hours: {"date|h": {...}}, kind } or null
export function readToastCSV(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) return null;
  const H = rows[0].map(norm);
  const bizDateIdx = pick(H, ["businessdate"]);
  const whenIdx    = pick(H, ["opened", "openeddate", "orderdate", "date", "paid", "closed", "closeddate", "paiddate", "day"]);
  const timeIdx    = pick(H, ["openedtime", "ordertime", "time"]);
  const amtIdx     = pick(H, ["netsales", "netamount", "amount", "netsale", "subtotal", "grosssales", "sales", "total"]);
  const voidIdx    = pick(H, ["voided", "void", "isvoided"]);
  const countIdx   = pick(H, ["checks", "orders", "ordercount", "checkcount", "numberoforders", "numberofchecks", "transactions", "totalorders"]);
  if ((whenIdx < 0 && bizDateIdx < 0) || amtIdx < 0) return null;

  const recs = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (voidIdx >= 0 && truthy(r[voidIdx])) continue;
    const when = whenIdx >= 0 ? parseWhen(r[whenIdx], timeIdx >= 0 ? r[timeIdx] : "") : null;
    const biz = bizDateIdx >= 0 ? parseWhen(r[bizDateIdx]) : null;
    const date = biz?.date || when?.date;
    if (!date) continue;                               // totals / blank rows
    const amt = money(r[amtIdx]);
    if (amt === null) continue;
    recs.push({ date, hour: when?.hour ?? null, amt, n: countIdx >= 0 ? Math.max(0, parseInt(String(r[countIdx]).replace(/[^0-9]/g, ""), 10) || 0) : 1 });
  }
  if (!recs.length) return null;
  // Order-level file = (nearly) every row has a time. Then each row is one
  // order and we can build hourly sales that sum back to the day. Otherwise
  // it's a daily summary: use its order-count column if it has one.
  const orderLevel = recs.filter(x => x.hour != null).length >= recs.length * 0.98;
  const days = {}, hours = {};
  for (const x of recs) {
    const n = orderLevel ? 1 : x.n;
    const d = (days[x.date] ||= { revenue: 0, transactions: 0 });
    d.revenue += x.amt; d.transactions += n;
    if (orderLevel && x.hour != null) {
      const h = (hours[`${x.date}|${x.hour}`] ||= { revenue: 0, transactions: 0 });
      h.revenue += x.amt; h.transactions += 1;
    }
  }
  return { days, hours, kind: orderLevel ? "orders" : "daily", rows: recs.length };
}

// Which file in a zip to trust (never add two files that describe the same sales)
const PRIORITY = ["orderdetails", "checkdetails", "salesbyday", "dailysales", "salessummary"];
const rank = name => {
  const base = norm(name.split("/").pop().replace(/\.csv$/i, ""));
  const i = PRIORITY.findIndex(p => base.includes(p));
  return i < 0 ? PRIORITY.length : i;
};
const baseName = name => norm(name.split("/").pop());

function merge(target, src) {
  for (const [k, v] of Object.entries(src)) {
    const t = (target[k] ||= { revenue: 0, transactions: 0 });
    t.revenue += v.revenue; t.transactions += v.transactions;
  }
}

// files: [{ name, text }] → final result for the server
export function buildToastImport(files) {
  const parsed = files.map(f => ({ name: f.name, base: baseName(f.name), r: readToastCSV(f.text) })).filter(f => f.r);
  if (!parsed.length) return null;
  // Best kind of file: order-level beats daily, then by name priority
  parsed.sort((a, b) => (a.r.kind === b.r.kind ? 0 : a.r.kind === "orders" ? -1 : 1) || rank(a.name) - rank(b.name));
  const chosen = parsed[0].base;
  const same = parsed.filter(f => f.base === chosen); // daily data-export folders: one file per day
  const days = {}, hours = {};
  same.forEach(f => { merge(days, f.r.days); merge(hours, f.r.hours); });
  const r2 = n => Math.round(n * 100) / 100;
  return {
    fileUsed: same[0].name.split("/").pop(),
    hasHourly: Object.keys(hours).length > 0,
    days: Object.entries(days).map(([date, d]) => ({ date, revenue: r2(d.revenue), transactions: d.transactions }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    hours: Object.entries(hours).map(([k, h]) => { const [date, hr] = k.split("|"); return { date, hour: Number(hr), revenue: r2(h.revenue), transactions: h.transactions }; }),
  };
}

// Browser File(s) → [{name, text}]
export async function readToastFiles(fileList) {
  const out = [];
  for (const f of Array.from(fileList || [])) {
    if (/\.zip$/i.test(f.name)) {
      const entries = unzipSync(new Uint8Array(await f.arrayBuffer()), { filter: e => /\.csv$/i.test(e.name) && !/__MACOSX/.test(e.name) });
      for (const [name, bytes] of Object.entries(entries)) out.push({ name, text: strFromU8(bytes) });
    } else {
      out.push({ name: f.name, text: await f.text() });
    }
  }
  return out;
}
