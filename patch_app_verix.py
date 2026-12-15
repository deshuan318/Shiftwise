#!/usr/bin/env python3
"""Wires the Verix question bank + logging into src/App.jsx. No UI. Run from the folder that has src/App.jsx."""
import sys
path = sys.argv[1] if len(sys.argv) > 1 else "src/App.jsx"
s = open(path, encoding="utf-8").read()

def once(old, new):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f"ABORT: anchor found {n} times, expected 1:\n{old[:80]}")
    s = s.replace(old, new, 1)

if "verixBank" in s:
    sys.exit("Already patched.")

once('import { useState, useMemo, useRef, useEffect, useCallback, Fragment } from "react";\n',
'''import { useState, useMemo, useRef, useEffect, useCallback, Fragment } from "react";
import { listChips, answerChip } from "./verixBank.js";
import { buildVerixPayload } from "./verixPayload.js";
import { logVerixQuery, monthlyQueryCount } from "./verixLog.js";
''')

once('  // ── Deterministic Pulse engine ─────────────────────────────────────────────\n',
'''  // ── Verix: question bank + logging (no UI yet) ──────────────────────────────
  // Everything Verix says comes from verixBank.js using numbers the app already
  // computes. Nothing here changes Pulse, reports, or any existing screen.
  async function loadVerixPayload() {
    const snapshot = buildBusinessSnapshot();
    let noShows = [], weatherRows = [];
    try { noShows = (await dbGet(`attendance_events?select=id,employee_id,employee_name,event_date&business_id=eq.${bizId}&event_type=eq.NO_SHOW&limit=5000`)) || []; }
    catch (e) { console.warn("Verix: no-shows unavailable:", e); }
    try {
      for (let off = 0; off < 5000; off += 1000) {
        const page = await dbGet(`daily_weather?select=weather_date,condition&business_id=eq.${bizId}&order=weather_date.asc&limit=1000&offset=${off}`);
        weatherRows.push(...(page || []));
        if (!page || page.length < 1000) break;
      }
    } catch (e) { console.warn("Verix: weather unavailable:", e); }
    return buildVerixPayload({
      asOf: demoToday,
      snapshot,
      pulse: insight?.score || null,
      pulseHistory: pulseHistory,
      salesData,
      employees: allEmployees,
      punches,
      punchDate: t => toLocalDateStr(new Date(t)),
      noShows,
      weatherRows,
      priceChanges: priceData?.changes || [],
      isOpenDay: season.on ? openDay : undefined,
    });
  }

  // Chips available right now: [{ id, group, kind, label }]
  async function verixListChips() {
    try { return listChips(await loadVerixPayload()); }
    catch (e) { console.warn("Verix chips failed:", e); return []; }
  }

  // Answer one chip and log it. Returns the answer object, or null.
  async function verixAskChip(chipId) {
    try {
      const payload = await loadVerixPayload();
      const a = answerChip(payload, chipId);
      if (bizId) logVerixQuery({ dbGet, dbPost, dbPatch }, {
        businessId: bizId, question: a?.label || chipId, source: "chip",
        answer: a?.text || null, used: a?.used || [], fellBack: false, ok: !!a,
      });
      return a;
    } catch (e) { console.warn("Verix answer failed:", e); return null; }
  }

  async function verixMonthlyCount() {
    return bizId ? monthlyQueryCount({ dbGet, dbPost, dbPatch }, bizId) : null;
  }

  // ── Deterministic Pulse engine ─────────────────────────────────────────────
''')
open(path, "w", encoding="utf-8").write(s)
print("patched:", path)
