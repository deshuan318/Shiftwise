#!/usr/bin/env python3
"""Account setup: step 5 lets the owner pick Square or Toast.
Run AFTER patch_app_toast.py and patch_app_toast_sync.py, from ~/Desktop/shiftwise:
   python3 patch_app_toast_setup.py"""
import sys

P = "src/App.jsx"
s = open(P, encoding="utf-8").read()
if "checkToastStatus" not in s:
    sys.exit("Run patch_app_toast.py first. Nothing written.")
if "posPick" in s:
    sys.exit("Already patched — nothing to do.")

def rep(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f"Anchor '{label}' found {n} times (need exactly 1). Nothing written.")
    s = s.replace(old, new)

# 1. Step name in the progress bar
rep('"Your team","Connect Square","Review & launch"]', '"Your team","Connect sales","Review & launch"]', "step label")

# 2. SetupFlow takes the Toast props
rep('function SetupFlow({ bizId, onComplete, initialStep, squareConnected, onConnectSquare }) {\n  const [step,      setStep]      = useState(initialStep ?? 0);\n',
    'function SetupFlow({ bizId, onComplete, initialStep, squareConnected, onConnectSquare, toastConn, toastForm, setToastForm, onConnectToast, onImportToast }) {\n'
    '  const [step,      setStep]      = useState(initialStep ?? 0);\n'
    '  const [posPick,   setPosPick]   = useState(toastConn ? "toast" : "square"); // step 5: which POS\n'
    '  const [toastImportMsg, setToastImportMsg] = useState(null);                  // { ok, msg } after an upload\n',
    "SetupFlow props")

# 3. Step 5 body: Square / Toast picker
old_start = '''            <h2 className="sw-title">Connect Square</h2>
            <p className="sw-sub">
              Link your Square account to automatically pull daily sales — ShiftWise uses this to show your real labor cost vs. revenue. You can always connect this later in Settings.
            </p>
'''
old_end = '''            <div className="sw-footer">
              <button className="sw-btn-back" onClick={()=>setStep(3)}>← Back</button>
              <button className="sw-btn-next" onClick={()=>setStep(5)}>
                {squareConnected ? "Continue →" : "Skip for now →"}
              </button>
            </div>'''
i = s.find(old_start); j = s.find(old_end)
if i < 0 or j < 0 or s.count(old_start) != 1 or s.count(old_end) != 1 or j < i:
    sys.exit("Anchor 'setup step 5' not found exactly once. Nothing written.")
new_body = r'''            <h2 className="sw-title">Connect your sales</h2>
            <p className="sw-sub">
              Pick the register you use. ShiftWise pulls your daily sales from it to show your real labor cost vs. revenue. You can always connect this later in Settings.
            </p>

            <div className="sw-toggle-row" style={{marginBottom:18}}>
              {[["square","Square"],["toast","Toast"]].map(([k,label]) => (
                <button key={k} className={"sw-toggle-btn"+(posPick===k?" sel":"")} onClick={()=>setPosPick(k)}>
                  {label}{(k==="square"&&squareConnected)||(k==="toast"&&toastConn) ? " ✓" : ""}
                </button>
              ))}
            </div>

            {posPick==="square" && (squareConnected ? (
              <div className="sw-launch-banner">
                <span style={{fontSize:18,flexShrink:0}}>✅</span>
                <div className="sw-launch-banner-text">
                  <strong>Square is connected.</strong> Your sales data will start syncing automatically.
                </div>
              </div>
            ) : (
              <button
                onClick={onConnectSquare}
                style={{
                  width:"100%", background:"#1A1A1A", color:"white", border:"none",
                  borderRadius:10, padding:"14px 0", fontWeight:700, fontSize:14,
                  cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8
                }}>
                <span style={{fontSize:16}}>◼</span> Connect Square Account
              </button>
            ))}

            {posPick==="toast" && (toastConn ? (
              <div className="sw-launch-banner">
                <span style={{fontSize:18,flexShrink:0}}>✅</span>
                <div className="sw-launch-banner-text">
                  <strong>Toast is connected{toastConn.name ? ` — ${toastConn.name}` : ""}.</strong> Your sales history is loading now and syncs every night.
                </div>
              </div>
            ) : (
              <div>
                <p className="sw-fhint" style={{marginTop:0, marginBottom:14, lineHeight:1.55}}>
                  In Toast Web go to <strong>Integrations → Toast API access → Manage credentials → Create new credentials → Standard API</strong>. Turn on <strong>orders:read</strong> and <strong>restaurants:read</strong>, pick your location, and copy the values here. Needs Toast's Restaurant Management Suite Essentials plan or higher.
                </p>
                {[["host","API access URL","https://ws-api.toasttab.com"],["id","Client ID",""],["secret","Client secret",""]].map(([k,label,ph]) => (
                  <div className="sw-fgroup" key={k} style={{marginBottom:12}}>
                    <label className="sw-flabel">{label}</label>
                    <input className="sw-input" type={k==="secret"?"password":"text"} autoComplete="off" placeholder={ph}
                      value={(toastForm||{})[k]||""}
                      onChange={e=>{ const v=e.target.value; setToastForm(f=>({ host:"", id:"", secret:"", guid:"", ...(f||{}), [k]:v })); }} />
                  </div>
                ))}
                {toastForm?.locations?.length > 1 ? (
                  <div className="sw-fgroup" style={{marginBottom:12}}>
                    <label className="sw-flabel">Location</label>
                    <select className="sw-input" value={toastForm.guid} onChange={e=>setToastForm(f=>({...f,guid:e.target.value}))}>
                      {toastForm.locations.map(l => <option key={l.guid} value={l.guid}>{l.name}</option>)}
                    </select>
                  </div>
                ) : (
                  <div className="sw-fgroup" style={{marginBottom:12}}>
                    <label className="sw-flabel">Location GUID (optional)</label>
                    <input className="sw-input" type="text" autoComplete="off" placeholder="Found automatically"
                      value={(toastForm||{}).guid||""}
                      onChange={e=>{ const v=e.target.value; setToastForm(f=>({ host:"", id:"", secret:"", ...(f||{}), guid:v })); }} />
                  </div>
                )}
                {toastForm?.err && <div style={{fontSize:13, color:"#B23B3B", fontWeight:600, marginBottom:10}}>{toastForm.err}</div>}
                <button
                  onClick={onConnectToast}
                  disabled={!toastForm?.id || !toastForm?.secret || toastForm?.busy}
                  style={{
                    width:"100%", background:"#1A1A1A", color:"white", border:"none",
                    borderRadius:10, padding:"14px 0", fontWeight:700, fontSize:14,
                    cursor:"pointer", opacity:(!toastForm?.id || !toastForm?.secret || toastForm?.busy) ? 0.5 : 1
                  }}>
                  {toastForm?.busy ? "Checking keys…" : "Connect Toast"}
                </button>
                <label style={{display:"block", textAlign:"center", marginTop:14, fontSize:13, color:"#2D6A4F", fontWeight:600, cursor:"pointer"}}>
                  No API keys? Upload a Toast export instead (.csv or .zip)
                  <input type="file" accept=".csv,.zip" multiple style={{display:"none"}}
                    onChange={async e=>{ const files=e.target.files; e.target.value=""; setToastImportMsg({ ok:true, msg:"Reading your file…" }); setToastImportMsg(await onImportToast(files)); }} />
                </label>
                {toastImportMsg && (
                  <div style={{fontSize:13, marginTop:8, textAlign:"center", color: toastImportMsg.ok ? "#1B4332" : "#B23B3B", fontWeight:600}}>{toastImportMsg.msg}</div>
                )}
              </div>
            ))}

'''
new_end = '''            <div className="sw-footer">
              <button className="sw-btn-back" onClick={()=>setStep(3)}>← Back</button>
              <button className="sw-btn-next" onClick={()=>setStep(5)}>
                {squareConnected || toastConn || toastImportMsg?.ok ? "Continue →" : "Skip for now →"}
              </button>
            </div>'''
s = s[:i] + new_body + new_end + s[j + len(old_end):]

# 4. Pass the Toast props in
rep('        squareConnected={squareConnected}\n        onConnectSquare={handleConnectSquare}\n',
    '        squareConnected={squareConnected}\n        onConnectSquare={handleConnectSquare}\n'
    '        toastConn={toastConn}\n        toastForm={toastForm}\n        setToastForm={setToastForm}\n'
    '        onConnectToast={handleConnectToast}\n        onImportToast={importToastFile}\n',
    "SetupFlow render")

# 5. Upload handler reports back (setup screen has no toast pop-ups)
rep('      addAudit("Sales Data Imported", `${result.days.length} days from Toast (${result.fileUsed}) — ${span}`);\n    } catch (err) {\n      showError(friendlyError(err, "Couldn\'t read that file — upload Toast\'s OrderDetails.csv or the export .zip."), 6000);\n    }',
    '      addAudit("Sales Data Imported", `${result.days.length} days from Toast (${result.fileUsed}) — ${span}`);\n'
    '      return { ok: true, msg: `${result.days.length} days of Toast sales imported ✓` };\n'
    '    } catch (err) {\n'
    '      const msg = friendlyError(err, "Couldn\'t read that file — upload Toast\'s OrderDetails.csv or the export .zip.");\n'
    '      showError(msg, 6000);\n'
    '      return { ok: false, msg };\n    }',
    "import result")

open(P, "w", encoding="utf-8").write(s)
print("Setup POS picker patch applied ✓  (verify: grep -c posPick src/App.jsx → 4)")
