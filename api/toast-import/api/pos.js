// /api/pos.js
// One serverless function for POS connection actions, so the project stays
// under Vercel Hobby's 12-functions-per-deployment cap.
//
//   /api/pos?provider=toast&action=status|connect|sync|disconnect|import
//   /api/square-status      → rewritten here (vercel.json) → api/_lib/square-status.js
//   /api/square-disconnect  → rewritten here (vercel.json) → api/_lib/square-disconnect.js
// The two Square handlers are unchanged — only where they live moved.

import squareStatus from "./_lib/square-status.js";
import squareDisconnect from "./_lib/square-disconnect.js";
import {
  requireOwner, sbGet, sbUpsert, sbDelete, encryptSecret, normalizeHost,
  toastLogin, makeClient, listLocations, restaurantInfo, fetchDay, localToday, runToastSync,
} from "./_lib/toast.js";

export const config = { maxDuration: 60 };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default async function handler(req, res) {
  let provider = String(req.query.provider || "");
  let action = String(req.query.action || "");
  // Belt and braces: if the rewrite's query params didn't come through, the
  // original path still tells us which Square handler was meant.
  const path = String(req.url || "").split("?")[0];
  if (!provider && path.endsWith("/square-status")) { provider = "square"; action = "status"; }
  if (!provider && path.endsWith("/square-disconnect")) { provider = "square"; action = "disconnect"; }

  if (provider === "square") {
    if (action === "status") return squareStatus(req, res);
    if (action === "disconnect") return squareDisconnect(req, res);
    return res.status(404).json({ error: "Unknown action" });
  }
  if (provider !== "toast") return res.status(404).json({ error: "Unknown provider" });

  const business_id = req.method === "GET" ? req.query.business_id : (req.body || {}).business_id;
  if (!(await requireOwner(req, business_id))) {
    return res.status(403).json({ error: "Not authorized for this business" });
  }

  try {
    switch (action) {
      case "status":     return await toastStatus(res, business_id);
      case "connect":    return await toastConnect(req, res, business_id);
      case "sync":       return await toastSync(res, business_id);
      case "disconnect": return await toastDisconnect(res, business_id);
      case "import":     return await toastImport(req, res, business_id);
      default:           return res.status(404).json({ error: "Unknown action" });
    }
  } catch (err) {
    console.error(`toast ${action} error:`, err);
    return res.status(err.httpStatus || (action === "connect" ? 400 : 500)).json({ error: err.message || "Something went wrong" });
  }
}

async function loadConn(business_id) {
  const rows = await sbGet(`toast_connections?business_id=eq.${business_id}&select=*`);
  return rows?.[0] || null;
}

// Never returns keys — just enough for the Settings card
async function toastStatus(res, business_id) {
  const c = await loadConn(business_id);
  if (!c) return res.status(200).json({ connected: false });
  return res.status(200).json({
    connected: true,
    restaurantName: c.restaurant_name || "",
    lastSyncedAt: c.last_synced_at || null,
    backfillDone: !!c.backfill_done,
    historyThrough: c.backfill_before || null,
  });
}

async function toastConnect(req, res, business_id) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const b = req.body || {};
  const clientId = String(b.client_id || "").trim();
  const clientSecret = String(b.client_secret || "").trim();
  if (!clientId || !clientSecret) return res.status(400).json({ error: "Enter the Client ID and client secret from Toast." });
  const host = normalizeHost(b.api_host);

  // 1. Keys work?
  const token = await toastLogin(host, clientId, clientSecret);

  // 2. Which location?
  let guid = String(b.restaurant_guid || "").trim();
  if (!guid) {
    let locs = [];
    try { locs = await listLocations(makeClient(host, token, null)); } catch { /* fall through */ }
    if (locs.length === 1) guid = locs[0].guid;
    else if (locs.length > 1) return res.status(409).json({ error: "Pick which Toast location this business is.", locations: locs });
    else return res.status(400).json({ error: "Couldn't find your location automatically — paste the location GUID from your Toast credentials email." });
  }

  // 3. Can we read orders? (needs the orders:read scope)
  const get = makeClient(host, token, guid);
  const info = await restaurantInfo(get, guid);
  const tz = info.timeZone || "America/Chicago";
  try { await fetchDay(get, localToday(tz)); }
  catch (e) {
    const err = new Error(e.status === 403 || e.status === 401
      ? "These keys can't read orders. In Toast Web, edit the credentials and turn on the orders:read scope."
      : `Toast connected, but reading orders failed: ${e.message}`);
    err.httpStatus = 400;
    throw err;
  }

  // 4. Save (secret encrypted). Reconnecting resets sync progress.
  await sbUpsert("toast_connections", "business_id", [{
    business_id,
    api_host: host,
    client_id: clientId,
    client_secret_enc: encryptSecret(clientSecret),
    restaurant_guid: guid,
    restaurant_name: info.name,
    time_zone: tz,
    last_synced_at: null,
    newest_synced: null,
    backfill_before: null,
    empty_streak: 0,
    backfill_done: false,
  }]);
  return res.status(200).json({ connected: true, restaurantName: info.name || "" });
}

async function toastSync(res, business_id) {
  const conn = await loadConn(business_id);
  if (!conn) return res.status(404).json({ error: "Toast is not connected for this business" });
  const result = await runToastSync(conn, { deadline: Date.now() + 45_000 });
  return res.status(200).json(result);
}

async function toastDisconnect(res, business_id) {
  // Sales already pulled in stay — disconnecting only stops future syncs
  await sbDelete(`toast_connections?business_id=eq.${business_id}`);
  return res.status(200).json({ disconnected: true });
}

// CSV/ZIP export parsed in the browser (src/toastImport.js) → saved here
async function toastImport(req, res, business_id) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { days, hours } = req.body || {};
  if (!Array.isArray(days) || !days.length) return res.status(400).json({ error: "No sales days in that file." });
  if (days.length > 4000 || (Array.isArray(hours) && hours.length > 100000)) return res.status(400).json({ error: "That file is too large — export a shorter date range." });

  const num = v => { const n = Number(v); return Number.isFinite(n) ? Math.round(n * 100) / 100 : null; };
  const dayRows = days.filter(d => DATE_RE.test(d?.date) && num(d.revenue) !== null).map(d => ({
    business_id, sale_date: d.date, revenue: num(d.revenue), transactions: Math.max(0, parseInt(d.transactions, 10) || 0), source: "toast",
  }));
  const hourRows = (Array.isArray(hours) ? hours : []).filter(h => DATE_RE.test(h?.date) && Number.isInteger(h.hour) && h.hour >= 0 && h.hour <= 23 && num(h.revenue) !== null).map(h => ({
    business_id, sale_date: h.date, hour: h.hour, revenue: num(h.revenue), transactions: Math.max(0, parseInt(h.transactions, 10) || 0),
  }));
  if (!dayRows.length) return res.status(400).json({ error: "No valid sales days in that file." });

  await sbUpsert("sales_data", "business_id,sale_date,source", dayRows);
  if (hourRows.length) await sbUpsert("sales_hourly", "business_id,sale_date,hour", hourRows);
  return res.status(200).json({ daysSaved: dayRows.length, hoursSaved: hourRows.length });
}
