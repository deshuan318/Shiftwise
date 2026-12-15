// /api/_lib/toast.js
// Shared Toast logic. Lives in _lib so Vercel doesn't count it as its own
// serverless function (Hobby plan cap = 12 per deployment).
//
// How Toast access works: there is no "Connect with Toast" button for apps
// outside Toast's partner program. Instead the owner creates read-only
// "Standard API access" keys in Toast Web (needs Restaurant Management Suite
// Essentials or higher) and pastes them into ShiftWise:
//   API access URL · Client ID · Client secret · (optional) location GUID
// The secret is encrypted before it's stored (TOAST_SECRET_KEY env var).
//
// What gets written — the same tables Square uses, so every existing report,
// Pulse, Labor % and shift-type attribution work with no other changes:
//   sales_data   (source = "toast")  daily net sales + check count
//   sales_hourly                     the same sales by local hour
// Net sales = check amount after discounts, before tax and tips.

import crypto from "node:crypto";

export const SUPABASE_URL = process.env.SUPABASE_URL || "https://kyrjgfeowmflazywsuir.supabase.co";
export const SERVICE_KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SB = () => ({ apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" });

export const FULL_BACKFILL_DAYS = 1095;   // ~3 years, same cap as Square
export const EMPTY_STOP_DAYS    = 240;    // this many empty days in a row = before the account existed (longer than any seasonal closure)
export const RECENT_OVERLAP_DAYS = 3;     // re-pull the last few days every sync (late edits, voids)

// ── Owner check: caller must be signed in AND own this business ──────────
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function requireOwner(req, businessId) {
  if (!UUID_RE.test(String(businessId || ""))) return null;
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const u = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${token}` } });
  if (!u.ok) return null;
  const user = await u.json();
  if (!user?.id) return null;
  const r = await fetch(`${SUPABASE_URL}/rest/v1/businesses?select=id&id=eq.${businessId}&owner_id=eq.${user.id}&limit=1`,
    { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } });
  const rows = r.ok ? await r.json() : [];
  return rows?.[0] ? user : null;
}

// ── Supabase helpers ─────────────────────────────────────────────────────
export async function sbGet(path) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: SB() });
  if (!r.ok) throw new Error(`Read failed (${path.split("?")[0]}): ${await r.text()}`);
  return r.json();
}
export async function sbUpsert(table, conflict, rows, chunk = 1000) {
  for (let i = 0; i < rows.length; i += chunk) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=${conflict}`, {
      method: "POST",
      headers: { ...SB(), Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows.slice(i, i + chunk)),
    });
    if (!r.ok) throw new Error(`Save failed (${table}): ${await r.text()}`);
  }
}
export async function sbPatch(path, body) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: "PATCH", headers: { ...SB(), Prefer: "return=minimal" }, body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Update failed: ${await r.text()}`);
}
export async function sbDelete(path) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { method: "DELETE", headers: { ...SB(), Prefer: "return=minimal" } });
  if (!r.ok) throw new Error(`Delete failed: ${await r.text()}`);
}

// ── Secret encryption (AES-256-GCM) ──────────────────────────────────────
function encKey() {
  const raw = process.env.TOAST_SECRET_KEY;
  if (!raw || raw.length < 16) throw new Error("Server is missing TOAST_SECRET_KEY — add it in Vercel env vars.");
  return crypto.createHash("sha256").update(raw).digest();
}
export function encryptSecret(plain) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", encKey(), iv);
  const enc = Buffer.concat([c.update(String(plain), "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), enc.toString("base64")].join(":");
}
export function decryptSecret(stored) {
  const [v, iv, tag, data] = String(stored || "").split(":");
  if (v !== "v1") throw new Error("Stored Toast secret is unreadable — reconnect Toast.");
  const d = crypto.createDecipheriv("aes-256-gcm", encKey(), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
}

// Only ever send credentials to a Toast host
export function normalizeHost(input) {
  let s = String(input || "").trim();
  if (!s) return "https://ws-api.toasttab.com";
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  let u;
  try { u = new URL(s); } catch { throw new Error("That API access URL doesn't look right — copy it from Toast Web."); }
  const host = u.hostname.toLowerCase();
  if (!(host === "toasttab.com" || host.endsWith(".toasttab.com"))) {
    throw new Error("The API access URL must be a toasttab.com address.");
  }
  return `https://${host}`;
}

// ── Dates ────────────────────────────────────────────────────────────────
export function addDays(ds, n) {
  const [y, m, d] = ds.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
}
export function localToday(timeZone) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function hourIn(timeZone) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", hourCycle: "h23" });
  return ms => parseInt(f.formatToParts(new Date(ms)).find(p => p.type === "hour").value, 10) % 24;
}
// Toast timestamps look like 2026-06-14T15:03:22.000+0000
function parseToastTs(s) {
  if (!s) return NaN;
  return Date.parse(String(s).replace(/([+-]\d\d)(\d\d)$/, "$1:$2"));
}

// ── Toast API client ─────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function toastLogin(host, clientId, clientSecret) {
  const r = await fetch(`${host}/authentication/v1/authentication/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId, clientSecret, userAccessType: "TOAST_MACHINE_CLIENT" }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data?.token?.accessToken) {
    const e = new Error(r.status === 401 || r.status === 403
      ? "Toast didn't accept those keys — double-check the Client ID and secret."
      : (data?.message || `Toast sign-in failed (${r.status})`));
    e.status = r.status;
    throw e;
  }
  return data.token.accessToken;
}

// ordersBulk allows 5 requests/second per location — stay just under it
export function makeClient(host, token, guid) {
  let last = 0;
  return async function get(path, { allow404 = false } = {}) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const wait = last + 220 - Date.now();
      if (wait > 0) await sleep(wait);
      last = Date.now();
      const headers = { Authorization: `Bearer ${token}` };
      if (guid) headers["Toast-Restaurant-External-ID"] = guid;
      const r = await fetch(`${host}${path}`, { headers });
      if (r.status === 429) { await sleep((Number(r.headers.get("retry-after")) || 1) * 1000); continue; }
      if (allow404 && r.status === 404) return null;
      const data = await r.json().catch(() => null);
      if (!r.ok) {
        const e = new Error(data?.message || `Toast request failed (${r.status})`);
        e.status = r.status;
        throw e;
      }
      return data;
    }
    throw new Error("Toast is rate-limiting requests — try the sync again in a minute.");
  };
}

export async function listLocations(get) {
  const rows = await get("/partners/v1/restaurants");
  return (Array.isArray(rows) ? rows : []).map(r => ({
    guid: r.restaurantGuid || r.guid,
    name: [r.restaurantName, r.locationName].filter(Boolean).join(" — ") || "Toast location",
  })).filter(r => r.guid);
}

export async function restaurantInfo(get, guid) {
  try {
    const r = await get(`/restaurants/v1/restaurants/${guid}`, { allow404: true });
    const g = r?.general || {};
    return { name: [g.name, g.locationName].filter(Boolean).join(" — ") || null, timeZone: g.timeZone || null };
  } catch { return { name: null, timeZone: null }; } // restaurants:read scope not granted — not fatal
}

// Every order for one business date (Toast's own day, so 1am checks stay on the night they belong to)
export async function fetchDay(get, date) {
  const bd = date.replace(/-/g, "");
  let page = 1, all = [];
  for (;;) {
    const rows = await get(`/orders/v2/ordersBulk?businessDate=${bd}&pageSize=100&page=${page}`);
    const list = Array.isArray(rows) ? rows : [];
    all = all.concat(list);
    if (list.length < 100) break;
    page++;
  }
  return all;
}

// Orders for one business date → { revenue, transactions, hours: {h: {revenue, transactions}} }
export function aggregateDay(orders, timeZone) {
  const hourOf = hourIn(timeZone);
  const day = { revenue: 0, transactions: 0, hours: {} };
  for (const o of orders || []) {
    if (o?.voided || o?.deleted) continue;
    for (const c of o.checks || []) {
      if (c?.voided || c?.deleted) continue;
      const amt = Number(c.amount) || 0;            // net: after discounts, before tax & tip
      if (amt === 0 && !(c.selections || []).length) continue;
      const ms = [c.closedDate, c.paidDate, c.openedDate, o.closedDate, o.openedDate].map(parseToastTs).find(t => !isNaN(t));
      const h = isNaN(ms) || ms === undefined ? 12 : hourOf(ms);
      day.revenue += amt;
      day.transactions += 1;
      const hb = (day.hours[h] ||= { revenue: 0, transactions: 0 });
      hb.revenue += amt;
      hb.transactions += 1;
    }
  }
  return day;
}

const r2 = n => Math.round(n * 100) / 100;

// ── The sync. Runs until the deadline, then saves its place. ──────────────
// Order of work: the recent window first (today back to the last sync minus a
// few days), then older history one day at a time going backward. A first
// sync of 3 years takes several calls; the app keeps calling while more=true,
// and the nightly job finishes anything left.
export async function runToastSync(conn, { deadline, recentOnly = false } = {}) {
  const host = normalizeHost(conn.api_host);
  const token = await toastLogin(host, conn.client_id, decryptSecret(conn.client_secret_enc));
  const get = makeClient(host, token, conn.restaurant_guid);
  const tz = conn.time_zone || "America/Chicago";
  const bizId = conn.business_id;
  const today = localToday(tz);

  const days = {};          // date -> aggregate
  const emptyRecent = [];   // recent dates that now have no sales (clear stale rows)
  const timeLeft = () => Date.now() < deadline;

  // 1. Recent window
  const recentFrom = conn.newest_synced ? addDays(conn.newest_synced, -RECENT_OVERLAP_DAYS) : today;
  let recentDone = true;
  for (let d = today; d >= recentFrom; d = addDays(d, -1)) {
    if (!timeLeft()) { recentDone = false; break; }
    const agg = aggregateDay(await fetchDay(get, d), tz);
    if (agg.transactions) days[d] = agg; else emptyRecent.push(d);
  }

  // 2. History, walking backward
  let backfillBefore = conn.backfill_before || recentFrom;
  let emptyStreak = conn.empty_streak || 0;
  let backfillDone = !!conn.backfill_done;
  const floor = addDays(today, -FULL_BACKFILL_DAYS);
  if (recentDone && !recentOnly) {
    while (!backfillDone && timeLeft()) {
      const d = addDays(backfillBefore, -1);
      if (d < floor) { backfillDone = true; break; }
      const agg = aggregateDay(await fetchDay(get, d), tz);
      if (agg.transactions) { days[d] = agg; emptyStreak = 0; } else emptyStreak++;
      backfillBefore = d;
      if (emptyStreak >= EMPTY_STOP_DAYS) backfillDone = true;
    }
  }

  // 3. Save
  const salesData = Object.entries(days).map(([date, a]) => ({ date, revenue: r2(a.revenue), transactions: a.transactions }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (salesData.length) {
    await sbUpsert("sales_data", "business_id,sale_date,source",
      salesData.map(d => ({ business_id: bizId, sale_date: d.date, revenue: d.revenue, transactions: d.transactions, source: "toast" })));
    const hourly = [];
    for (const [date, a] of Object.entries(days)) {
      for (const [h, hb] of Object.entries(a.hours)) {
        hourly.push({ business_id: bizId, sale_date: date, hour: Number(h), revenue: r2(hb.revenue), transactions: hb.transactions });
      }
    }
    await sbUpsert("sales_hourly", "business_id,sale_date,hour", hourly);
  }
  if (emptyRecent.length) {
    await sbDelete(`sales_data?business_id=eq.${bizId}&source=eq.toast&sale_date=in.(${emptyRecent.join(",")})`);
  }

  const now = new Date().toISOString();
  const patch = { last_synced_at: now, backfill_before: backfillBefore, empty_streak: emptyStreak, backfill_done: backfillDone };
  if (recentDone) patch.newest_synced = today;
  await sbPatch(`toast_connections?business_id=eq.${bizId}`, patch);

  return {
    salesData,
    clearedDates: emptyRecent,
    daysSynced: salesData.length,
    more: !recentDone || !backfillDone,
    backfillDone,
    historyThrough: backfillBefore,
    lastSyncedAt: now,
  };
}
