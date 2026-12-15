// verixLog.js
// Logging helpers for Verix. Takes the app's own REST helpers: { dbGet, dbPost, dbPatch }.
// Logging must never break the UI: every function catches its own errors and returns a safe value.
// Logging only. No cap is enforced anywhere here (pilot rule: count first, gate later).

const q = encodeURIComponent;

export async function logVerixQuery(db, { businessId, question, source, answer = null, used = [], fellBack = false, ok = true }) {
  try {
    const rows = await db.dbPost("verix_queries", { business_id: businessId, question, source, answer, used, fell_back: fellBack, ok });
    return (Array.isArray(rows) ? rows[0]?.id : rows?.id) ?? null;
  } catch (err) {
    console.warn("verix log failed:", err && err.message);
    return null;
  }
}

// Queries this calendar month (browser time zone). Counting only, nothing enforces a limit.
export async function monthlyQueryCount(db, businessId, now = new Date()) {
  try {
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const rows = await db.dbGet(`verix_queries?select=id&business_id=eq.${q(businessId)}&asked_at=gte.${q(start)}&limit=5000`);
    return Array.isArray(rows) ? rows.length : null;
  } catch {
    return null;
  }
}

// Saves up to 3 one-line suggestions. Skips text already saved for this business in the last 7 days.
export async function saveSuggestions(db, { businessId, queryId = null, texts = [] }) {
  try {
    const clean = [...new Set(texts.map((t) => String(t).trim()).filter(Boolean))].slice(0, 3);
    if (!clean.length) return [];
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const existing = await db.dbGet(`verix_suggestions?select=text&business_id=eq.${q(businessId)}&created_at=gte.${q(since)}`);
    const seen = new Set((existing || []).map((r) => r.text.trim().toLowerCase()));
    const fresh = clean.filter((t) => !seen.has(t.toLowerCase()));
    if (!fresh.length) return [];
    const rows = await db.dbPost("verix_suggestions", fresh.map((text) => ({ business_id: businessId, query_id: queryId, text })));
    return rows || [];
  } catch (err) {
    console.warn("verix suggestions save failed:", err && err.message);
    return [];
  }
}

export async function listSuggestions(db, businessId, status = "open") {
  try {
    return (await db.dbGet(`verix_suggestions?select=id,text,status,created_at&business_id=eq.${q(businessId)}&status=eq.${q(status)}&order=created_at.desc`)) || [];
  } catch {
    return [];
  }
}

export async function setSuggestionStatus(db, id, status) {
  if (!["open", "done", "dismissed"].includes(status)) return false;
  try {
    await db.dbPatch(`verix_suggestions?id=eq.${q(id)}`, { status });
    return true;
  } catch {
    return false;
  }
}
