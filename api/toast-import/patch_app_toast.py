#!/usr/bin/env python3
"""Toast import — App.jsx patch. Run from ~/Desktop/shiftwise:  python3 patch_app_toast.py
Anchor-based (no line numbers). Stops without writing if any anchor is missing."""
import sys

P = "src/App.jsx"
s = open(P, encoding="utf-8").read()
if "checkToastStatus" in s:
    sys.exit("Already patched — nothing to do.")

def rep(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f"Anchor '{label}' found {n} times (need exactly 1). Nothing written.")
    s = s.replace(old, new)

# 1. Import the Toast file reader
rep('import { logVerixQuery, monthlyQueryCount } from "./verixLog.js";\n',
    'import { logVerixQuery, monthlyQueryCount } from "./verixLog.js";\n'
    'import { readToastFiles, buildToastImport } from "./toastImport.js";\n',
    "imports")

# 2. State
rep('  const [squareLoading,      setSquareLoading]      = useState(true);\n',
    '  const [squareLoading,      setSquareLoading]      = useState(true);\n'
    '  // Toast — API keys sync (Settings → Data & Backup) + CSV/ZIP import\n'
    '  const [toastConn,    setToastConn]    = useState(null);   // null = not connected; else { name, lastSync, done, through }\n'
    '  const [toastSyncing, setToastSyncing] = useState(false);\n'
    '  const [toastForm,    setToastForm]    = useState(null);   // open connect form: { host, id, secret, guid, locations, busy }\n'
    '  const toastSyncRef = useRef(false);                        // one sync loop at a time\n',
    "state")

# 3. Check status on load, next to Square
rep('      checkSquareStatus(business.id);\n      try {\n        const w = await dbGet(`dashboard_widgets',
    '      checkSquareStatus(business.id);\n      checkToastStatus(business.id);\n      try {\n        const w = await dbGet(`dashboard_widgets',
    "status on load")

# 4. Handlers, right before the dashboard widgets section
TOAST_FNS = r'''
  // ── TOAST ────────────────────────────────────────────────────────────────
  // Everything goes through /api/pos (one serverless function). Toast sales
  // land in sales_data with source "toast" (+ sales_hourly), so every report,
  // the Pulse, Labor % and shift-type attribution pick them up unchanged.
  const toastApi = async (action, body) => {
    const res = await fetch(`/api/pos?provider=toast&action=${action}${body ? "" : `&business_id=${bizId}`}`, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
      body: body ? JSON.stringify({ business_id: bizId, ...body }) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(data.error || "Toast request failed"); e.data = data; e.status = res.status; throw e; }
    return data;
  };

  async function checkToastStatus(businessId) {
    if (!businessId) return;
    try {
      const res = await fetch(`/api/pos?provider=toast&action=status&business_id=${businessId}`, { headers: { Authorization: `Bearer ${getToken()}` } });
      const d = res.ok ? await res.json() : {};
      setToastConn(d.connected ? { name: d.restaurantName || "", lastSync: d.lastSyncedAt, done: d.backfillDone, through: d.historyThrough } : null);
      // A first import that didn't finish picks up where it left off
      if (d.connected && !d.backfillDone && !toastSyncRef.current) handleSyncToast(true);
    } catch { setToastConn(null); }
  }
  async function handleConnectToast() {
    const f = toastForm;
    if (!bizId || !f || f.busy) return;
    setToastForm({ ...f, busy: true, err: "" });
    try {
      const d = await toastApi("connect", { api_host: f.host, client_id: f.id, client_secret: f.secret, restaurant_guid: f.guid });
      setToastForm(null);
      setToastConn({ name: d.restaurantName || "", lastSync: null, done: false, through: null });
      showToast("Toast connected ✓ — pulling your sales history", 4000);
      addAudit("Toast Connected", `Toast API keys saved${d.restaurantName ? ` — ${d.restaurantName}` : ""}`);
      handleSyncToast(true);
    } catch (err) {
      if (err.status === 409 && err.data?.locations) {
        setToastForm({ ...f, busy: false, locations: err.data.locations, guid: err.data.locations[0]?.guid || "", err: err.message });
      } else {
        setToastForm({ ...f, busy: false, err: err.message || "Couldn't connect to Toast." });
      }
    }
  }

  // Keeps calling while the server says there's more (first import of a few years of history)
  async function handleSyncToast(quiet = false) {
    if (!bizId || toastSyncRef.current) return;
    toastSyncRef.current = true; setToastSyncing(true);
    let total = 0;
    try {
      for (let i = 0; i < 40; i++) {
        const d = await toastApi("sync", {});
        total += d.daysSynced || 0;
        setRawSales(prev => {
          const cleared = new Set(d.clearedDates || []);
          const kept = prev.filter(r => !(r.source === "toast" && cleared.has(r.date)));
          return d.salesData?.length ? mergeSalesRows(kept, "toast", d.salesData) : kept;
        });
        setToastConn(c => c && { ...c, lastSync: d.lastSyncedAt, done: d.backfillDone, through: d.historyThrough });
        if (!d.more) break;
      }
      backfillWeatherHistory(bizId); // new sales days → fill their weather
      if (!quiet || total) showToast(`Toast sales synced ✓${total ? ` (${total} days)` : ""}`, 4000);
      if (total) addAudit("Toast Sync", `Synced ${total} days of sales from Toast`);
    } catch (err) {
      showError(friendlyError(err, "Toast sync failed — try again."));
    } finally {
      toastSyncRef.current = false; setToastSyncing(false);
    }
  }

  async function handleDisconnectToast() {
    if (!bizId) return;
    if (!window.confirm("Disconnect Toast? Your saved keys are removed; sales already pulled in stay.")) return;
    try {
      await toastApi("disconnect", {});
      setToastConn(null);
      showToast("Toast disconnected");
      addAudit("Toast Disconnected", "Toast API keys removed");
    } catch (err) { showError(friendlyError(err, "Couldn't disconnect Toast — try again.")); }
  }

  async function importToastFile(fileList) {
    if (!fileList?.length || !bizId) return;
    try {
      const result = buildToastImport(await readToastFiles(fileList));
      if (!result?.days.length) throw new Error("No sales found — upload Toast's OrderDetails.csv or the export .zip.");
      await toastApi("import", { days: result.days, hours: result.hours });
      setRawSales(prev => mergeSalesRows(prev, "toast", result.days));
      backfillWeatherHistory(bizId);
      const span = `${result.days[0].date} to ${result.days[result.days.length - 1].date}`;
      showToast(`${result.days.length} days of Toast sales imported ✓${result.hasHourly ? "" : " (daily totals only)"}`, 5000);
      addAudit("Sales Data Imported", `${result.days.length} days from Toast (${result.fileUsed}) — ${span}`);
    } catch (err) {
      showError(friendlyError(err, "Couldn't read that file — upload Toast's OrderDetails.csv or the export .zip."), 6000);
    }
  }

  function clearToastData() {
    if (!window.confirm("Clear all Toast sales data? Square and cash entries are kept.")) return;
    setRawSales(p => p.filter(r => r.source !== "toast"));
    if (bizId) dbDelete(`sales_data?business_id=eq.${bizId}&source=eq.toast`).catch(e => showError(friendlyError(e, "Couldn't clear that data — try again.")));
  }

  // ── DASHBOARD WIDGETS ────────────────────────────────────────────────────
'''
rep('\n  // ── DASHBOARD WIDGETS ────────────────────────────────────────────────────\n', TOAST_FNS, "handlers")

# 5. Settings → Data & Backup: Toast card under the Sales Data card
TOAST_CARD = r'''                    {gf("sales") && (
                    <Card T={T} style={{padding:"14px 16px"}}>
                      <SectionLabel T={T}>Toast</SectionLabel>
                      {toastConn ? (
                        <div style={{fontSize:12, color:T.sub, lineHeight:1.5, marginBottom:10}}>
                          <div style={{fontWeight:700, color:T.text}}>Toast connected{toastConn.name ? ` · ${toastConn.name}` : ""}</div>
                          <div>Last synced {toastConn.lastSync ? new Date(toastConn.lastSync).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}) : "never"} · syncs nightly</div>
                          {!toastConn.done && <div>{toastSyncing ? "Pulling sales history…" : "History import paused"}{toastConn.through ? ` — back to ${dl(toastConn.through)} so far` : ""}</div>}
                        </div>
                      ) : !toastForm ? (
                        <p style={{margin:"0 0 10px", fontSize:12, color:T.sub, lineHeight:1.5}}>On Toast? Connect with your Toast API keys to sync sales every night, or upload a Toast export.</p>
                      ) : (
                        <div style={{display:"flex", flexDirection:"column", gap:8, marginBottom:10}}>
                          <div style={{fontSize:11.5, color:T.sub, lineHeight:1.5}}>
                            In Toast Web: <strong>Integrations → Toast API access → Manage credentials → Create new credentials → Standard API</strong>. Turn on the <strong>orders:read</strong> and <strong>restaurants:read</strong> scopes, pick your location, then copy the values below. Needs Toast's Restaurant Management Suite Essentials plan or higher.
                          </div>
                          {[["host","API access URL","https://ws-api.toasttab.com"],["id","Client ID",""],["secret","Client secret",""]].map(([k,label,ph]) => (
                            <label key={k} style={{fontSize:11.5, fontWeight:700, color:T.text}}>{label}
                              <input type={k==="secret"?"password":"text"} autoComplete="off" value={toastForm[k]||""} placeholder={ph}
                                onChange={e=>setToastForm(f=>({...f,[k]:e.target.value}))}
                                style={{display:"block", width:"100%", boxSizing:"border-box", marginTop:4, padding:"8px 10px", border:`1px solid ${T.border}`, borderRadius:8, fontSize:12.5, background:T.surface, color:T.text}}/>
                            </label>
                          ))}
                          {toastForm.locations?.length > 1 ? (
                            <label style={{fontSize:11.5, fontWeight:700, color:T.text}}>Location
                              <select value={toastForm.guid} onChange={e=>setToastForm(f=>({...f,guid:e.target.value}))}
                                style={{display:"block", width:"100%", marginTop:4, padding:"8px 10px", border:`1px solid ${T.border}`, borderRadius:8, fontSize:12.5, background:T.surface, color:T.text}}>
                                {toastForm.locations.map(l => <option key={l.guid} value={l.guid}>{l.name}</option>)}
                              </select>
                            </label>
                          ) : (
                            <label style={{fontSize:11.5, fontWeight:700, color:T.text}}>Location GUID <span style={{fontWeight:400, color:T.sub}}>(optional — found automatically)</span>
                              <input type="text" autoComplete="off" value={toastForm.guid||""} onChange={e=>setToastForm(f=>({...f,guid:e.target.value}))}
                                style={{display:"block", width:"100%", boxSizing:"border-box", marginTop:4, padding:"8px 10px", border:`1px solid ${T.border}`, borderRadius:8, fontSize:12.5, background:T.surface, color:T.text}}/>
                            </label>
                          )}
                          {toastForm.err && <div style={{fontSize:12, color:"#B23B3B", fontWeight:600}}>{toastForm.err}</div>}
                        </div>
                      )}
                      <div style={{display:"flex", gap:8, flexWrap:"wrap"}}>
                        {toastConn ? (
                          <>
                            <button onClick={()=>handleSyncToast(false)} disabled={toastSyncing} style={{background:T.accent,color:"white",border:"none",borderRadius:9,padding:"9px 14px",fontWeight:700,fontSize:12,cursor:"pointer",opacity:toastSyncing?0.6:1}}>{toastSyncing ? "Syncing…" : "Sync Toast"}</button>
                            <button onClick={handleDisconnectToast} style={{background:T.surface,color:T.sub,border:`1px solid ${T.border}`,borderRadius:9,padding:"9px 14px",fontWeight:700,fontSize:12,cursor:"pointer"}}>Disconnect</button>
                          </>
                        ) : toastForm ? (
                          <>
                            <button onClick={handleConnectToast} disabled={toastForm.busy || !toastForm.id || !toastForm.secret} style={{background:T.accent,color:"white",border:"none",borderRadius:9,padding:"9px 14px",fontWeight:700,fontSize:12,cursor:"pointer",opacity:(toastForm.busy || !toastForm.id || !toastForm.secret)?0.6:1}}>{toastForm.busy ? "Checking keys…" : "Connect Toast"}</button>
                            <button onClick={()=>setToastForm(null)} style={{background:T.surface,color:T.sub,border:`1px solid ${T.border}`,borderRadius:9,padding:"9px 14px",fontWeight:700,fontSize:12,cursor:"pointer"}}>Cancel</button>
                          </>
                        ) : (
                          <button onClick={()=>setToastForm({ host:"", id:"", secret:"", guid:"" })} style={{background:T.accent,color:"white",border:"none",borderRadius:9,padding:"9px 14px",fontWeight:700,fontSize:12,cursor:"pointer"}}>Connect Toast</button>
                        )}
                        <label style={{background:T.surface,color:T.text,border:`1px solid ${T.border}`,borderRadius:9,padding:"9px 14px",fontWeight:700,fontSize:12,cursor:"pointer",display:"inline-flex",alignItems:"center"}}>
                          Import Toast export<input type="file" accept=".csv,.zip" multiple onChange={e=>{ importToastFile(e.target.files); e.target.value=""; }} style={{display:"none"}}/>
                        </label>
                        {rawSales.some(r=>r.source==="toast") && (
                          <button onClick={clearToastData} style={{background:T.surface,color:T.sub,border:`1px solid ${T.border}`,borderRadius:9,padding:"9px 14px",fontWeight:700,fontSize:12,cursor:"pointer"}}>Clear Toast Data</button>
                        )}
                      </div>
                    </Card>
                    )}
'''
anchor = '''                    </Card>
                    )}
                    {gf("backups") && (
                    <Card T={T} style={{padding:"14px 16px"}}>
                      <SectionLabel T={T}>Auto-Save</SectionLabel>'''
rep(anchor, anchor.replace('                    {gf("backups") && (', TOAST_CARD + '                    {gf("backups") && (', 1), "settings card")

# 6. Report Builder source filter
rep('options:[{value:"square",label:"Square (Auto)"},{value:"cash",label:"Cash"}] }',
    'options:[{value:"square",label:"Square (Auto)"},{value:"toast",label:"Toast"},{value:"cash",label:"Cash"}] }',
    "report source filter")

# 7. JSON backup restore keeps Toast rows as Toast
rep('setRawSales(d.salesData.map(r => ({ ...r, source: r.source === "cash" ? "cash" : "square" })));',
    'setRawSales(d.salesData.map(r => ({ ...r, source: r.source === "cash" || r.source === "toast" ? r.source : "square" })));',
    "backup restore")

# 8. Daily breakdown detail: label the POS share by the POS actually in use
rep('<span>Square {fmtMoney(wk.square)}</span><span>Cash {fmtMoney(wk.cash)}</span>',
    '<span>{rawSales.some(r => r.source === "toast") && !squareConnected ? "Toast" : "Square"} {fmtMoney(wk.square)}</span><span>Cash {fmtMoney(wk.cash)}</span>',
    "daily detail label")

open(P, "w", encoding="utf-8").write(s)
print("Toast import patch applied ✓  (verify: grep -c checkToastStatus src/App.jsx → 2)")
