#!/usr/bin/env python3
"""Toast sync buttons on the Dashboard. Run AFTER patch_app_toast.py, from ~/Desktop/shiftwise:
   python3 patch_app_toast_sync.py
When Toast is connected the Dashboard shows "Sync Toast" (Overview header) and a Toast
pill (Daily breakdown view) in place of / beside the Square ones."""
import sys

P = "src/App.jsx"
s = open(P, encoding="utf-8").read()
if "checkToastStatus" not in s:
    sys.exit("Run patch_app_toast.py first. Nothing written.")
if 'aria-label="Toast connection"' in s:
    sys.exit("Already patched — nothing to do.")

def rep(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f"Anchor '{label}' found {n} times (need exactly 1). Nothing written.")
    s = s.replace(old, new)

# 1. Overview header button
old = '{squareConnected && <button onClick={handleSyncSquare} disabled={squareSyncing} style={{ ...btnGhost, opacity: squareSyncing ? 0.6 : 1 }}>{squareSyncing ? "Syncing…" : "Sync Square"}</button>}'
rep(old, old + '\n              {toastConn && <button onClick={() => handleSyncToast(false)} disabled={toastSyncing} style={{ ...btnGhost, opacity: toastSyncing ? 0.6 : 1 }}>{toastSyncing ? "Syncing…" : "Sync Toast"}</button>}',
    "overview sync button")

# 2. Daily breakdown pill
TOAST_PILL = '''
            {toastConn && (() => {
              const tSync = toastConn.lastSync ? (() => {
                const d = new Date(toastConn.lastSync);
                const sameDay = toLocalDateStr(d) === toLocalDateStr(new Date());
                return (sameDay ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", ") + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
              })() : null;
              return (
              <section aria-label="Toast connection" style={{ background: "#FFFFFF", border: `1px solid ${line}`, borderRadius: 999, padding: "4px 4px 4px 14px", display: "flex", alignItems: "center", gap: 8, minHeight: 44, boxSizing: "border-box" }}>
                <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: "#2E7D57", flexShrink: 0 }} />
                <span style={{ flex: 1, minWidth: 0, fontSize: 12.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  <strong>Toast</strong> <span style={{ color: sub }}>{toastSyncing ? "· syncing…" : tSync ? `· synced ${tSync}` : "· connected"}</span>
                </span>
                <button aria-label="Sync Toast now" onClick={() => handleSyncToast(false)} disabled={toastSyncing}
                  style={{ width: 36, height: 36, border: `1px solid ${line}`, background: "#FFFFFF", borderRadius: "50%", cursor: toastSyncing ? "default" : "pointer", color: green, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: toastSyncing ? 0.5 : 1, padding: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5"/></svg>
                </button>
              </section>
              );
            })()}
'''
anchor = '''                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5"/></svg>
                </button>
              </section>
            )}
'''
rep(anchor, anchor + TOAST_PILL, "daily breakdown pill")

# 3. Sales card label follows the connected POS
rep('{rawSales.some(r => r.source === "toast") && !squareConnected ? "Toast" : "Square"} {fmtMoney(wk.square)}',
    '{(toastConn || rawSales.some(r => r.source === "toast")) && !squareConnected ? "Toast" : "Square"} {fmtMoney(wk.square)}',
    "sales card label")

open(P, "w", encoding="utf-8").write(s)
print("Toast sync buttons patch applied ✓  (verify: grep -c 'Sync Toast' src/App.jsx → 3)")
