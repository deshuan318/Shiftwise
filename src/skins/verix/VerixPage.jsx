// The Verix chat page in the Verix skin. Same props and same behaviour as VerixTab.jsx;
// only the look is different: orb hero, recessed composer, dropdown of questions.
import React, { useState, useEffect, useRef } from "react";
import { tok } from "./tokens.js";
import { Orb } from "./kit.jsx";

function Mini({ k }) {
  return <div aria-hidden="true" style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
    background: "radial-gradient(circle at 36% 30%, #D5FBE8 0%, var(--vhi,#6EE7B7) 20%, var(--vacc,#22C55E) 50%, #0B5A33 100%)",
    boxShadow: k.mode === "dark" ? "0 0 14px rgba(var(--vacc-rgb,34,197,94),.4)" : "0 2px 8px rgba(var(--vacc-rgb,34,197,94),.35)" }} />;
}

export default function VerixPage({ T, loadChips, askChip, monthlyCount, logTyped }) {
  const k = tok(T), dark = k.mode === "dark";
  const [chips, setChips] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [count, setCount] = useState(null);
  const endRef = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    let live = true;
    loadChips().then(c => { if (live) setChips(c || []); }).catch(() => { if (live) setChips([]); });
    if (monthlyCount) monthlyCount().then(n => { if (live) setCount(n); }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, thinking]);

  async function ask(chip) {
    if (busy.current) return;
    busy.current = true;
    setMsgs(m => [...m, { role: "you", text: chip.label }]);
    setThinking(true);
    const started = Date.now();
    const a = await askChip(chip.id);
    const wait = Math.max(0, 700 - (Date.now() - started));
    setTimeout(() => {
      setThinking(false);
      setMsgs(m => [...m, a ? { role: "verix", text: a.text, tag: a.tag }
        : { role: "verix", text: "I couldn't pull that together right now. Try another question.", tag: null }]);
      if (monthlyCount) monthlyCount().then(setCount).catch(() => {});
      busy.current = false;
    }, wait);
  }

  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (chips || []).filter(c => words.every(w => c.label.toLowerCase().includes(w) || c.group.toLowerCase().includes(w)));
  const groups = [...new Set(matches.map(c => c.group))];
  const flat = groups.flatMap(g => matches.filter(c => c.group === g));
  function pick(chip) { setText(""); setOpen(false); setHi(0); ask(chip); }
  function submit() {
    const t = text.trim();
    if (!t) return;
    if (open && flat[hi]) return pick(flat[hi]);
    setMsgs(m => [...m, { role: "you", text: t }, { role: "verix", text: "I can only answer the questions in the list for now. Click the box to see them.", tag: null }]);
    if (logTyped) logTyped(t);
    setText(""); setHi(0);
  }
  function onKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi(h => Math.min(h + 1, Math.max(flat.length - 1, 0))); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi(h => Math.max(h - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); submit(); }
    else if (e.key === "Escape") setOpen(false);
  }

  const bubbleBg = dark ? "#111E16" : k.surf;
  const bubble = role => ({
    maxWidth: "min(580px, 86%)", padding: "12px 16px", fontSize: 14.5, lineHeight: 1.55,
    alignSelf: role === "you" ? "flex-end" : "flex-start",
    background: role === "you" ? k.em : bubbleBg,
    color: role === "you" ? k.onAccent : k.ink,
    fontWeight: role === "you" ? 600 : 400,
    border: role === "you" ? "none" : `1px solid ${k.line}`,
    boxShadow: role === "you" ? "none" : k.edge,
    borderRadius: 18,
    borderBottomRightRadius: role === "you" ? 6 : 18,
    borderBottomLeftRadius: role === "you" ? 18 : 6,
  });
  const empty = msgs.length === 0 && !thinking;
  const focusRing = open
    ? { border: "1px solid rgba(var(--vacc-rgb,34,197,94),.6)", boxShadow: `0 0 0 3px rgba(var(--vacc-rgb,34,197,94),.14), 0 0 44px rgba(var(--vacc-rgb,34,197,94),${dark ? ".16" : ".12"})` }
    : { border: `1px solid ${k.line}`, boxShadow: k.edge };

  return (
    <div className="page-pad" style={{ maxWidth: 820, margin: "0 auto", padding: "20px 16px 24px", display: "flex", flexDirection: "column", minHeight: "calc(100vh - 70px)", color: k.ink }}>
      <style>{`@keyframes vpDot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
        @keyframes vpIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        .vp-row:hover{background:${k.faint}}
        @media (prefers-reduced-motion:reduce){.vp-dot{animation:none !important}}
        @media (max-width:767px){.vp-composer{bottom:calc(76px + env(safe-area-inset-bottom,0px)) !important}.vp-hero-t{font-size:26px !important}}`}</style>

      {/* header: compact once a conversation has started */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 44 }}>
        {!empty && <Mini k={k} />}
        <div style={{ flex: 1 }}>
          {!empty && <div style={{ fontWeight: 800, fontSize: 17 }}>Verix</div>}
          {!empty && <div style={{ fontSize: 12, color: k.sub }}>Answers from your own numbers. Nothing is guessed.</div>}
        </div>
        {count != null && <div style={{ fontSize: 11.5, color: k.sub, border: `1px solid ${k.line}`, borderRadius: 999, padding: "4px 10px" }}>{count} asked this month</div>}
      </div>

      <div role="log" aria-live="polite" style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, padding: "10px 0 16px" }}>
        {empty && (
          <div style={{ margin: "auto", textAlign: "center", padding: "32px 12px 8px" }}>
            <Orb size={150} />
            <div className="vp-hero-t" style={{ marginTop: 92, fontSize: 32, fontWeight: 800, letterSpacing: -0.5 }}>Hi, I'm Verix</div>
            <div style={{ marginTop: 8, fontSize: 15, color: k.sub, maxWidth: 420, margin: "8px auto 0", lineHeight: 1.55 }}>
              Answers from your own numbers. Nothing is guessed. Click the box below to see what you can ask.
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-end", justifyContent: m.role === "you" ? "flex-end" : "flex-start", animation: "vpIn .2s ease" }}>
            {m.role === "verix" && <Mini k={k} />}
            <div style={bubble(m.role)}>
              {m.text}
              {m.tag && <div style={{ marginTop: 9, fontSize: 11.5, color: k.hi, fontWeight: 700, letterSpacing: .2 }}>{m.tag}</div>}
            </div>
          </div>
        ))}
        {thinking && (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <Mini k={k} />
            <div style={{ ...bubble("verix"), display: "flex", gap: 6, padding: "16px 18px" }} aria-label="Verix is thinking">
              {[0, 1, 2].map(d => <span key={d} className="vp-dot" style={{ width: 7, height: 7, borderRadius: "50%", background: k.lineStroke, animation: `vpDot 1s ${d * 0.15}s infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} style={{ scrollMarginBottom: 110 }} />
      </div>

      <div className="vp-composer" style={{ position: "sticky", bottom: 0, paddingTop: 8 }}>
        <div style={{ position: "relative" }}>
          {open && (
            <div role="listbox" aria-label="Questions you can ask" style={{ position: "absolute", left: 0, right: 0, bottom: "calc(100% + 10px)", maxHeight: "46vh", overflowY: "auto", background: dark ? "#0F1B14" : "#FFFDF8", border: `1px solid ${dark ? "rgba(247,244,238,.14)" : "rgba(28,43,34,.14)"}`, borderRadius: 18, boxShadow: dark ? "0 18px 44px rgba(0,0,0,.6)" : "0 14px 36px rgba(28,43,34,.16)", padding: "6px 6px 8px", zIndex: 5 }}>
              {chips === null && <div style={{ fontSize: 13, color: k.sub, padding: 12 }}>Loading your questions…</div>}
              {chips && chips.length === 0 && <div style={{ fontSize: 13, color: k.sub, padding: 12, lineHeight: 1.5 }}>No questions are ready yet. Once you have a schedule and some time clock or sales data, they show up here.</div>}
              {chips && chips.length > 0 && flat.length === 0 && <div style={{ fontSize: 13, color: k.sub, padding: 12 }}>Nothing matches. Clear the box to see every question.</div>}
              {groups.map(g => (
                <div key={g}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 0.7, color: k.sub, textTransform: "uppercase", padding: "10px 12px 3px" }}>{g}</div>
                  {matches.filter(c => c.group === g).map(c => {
                    const idx = flat.indexOf(c), on = idx === hi;
                    return (
                      <div key={c.id} className="vp-row" role="option" aria-selected={on}
                        onMouseDown={e => { e.preventDefault(); pick(c); }} onMouseEnter={() => setHi(idx)}
                        style={{ padding: "9px 12px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", background: on ? k.faint : "transparent", boxShadow: on ? "inset 2px 0 0 var(--vacc,#22C55E)" : "none" }}>
                        {c.label}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", gap: 8, alignItems: "center", background: k.surf, borderRadius: 999, padding: "7px 7px 7px 20px", transition: "box-shadow .15s, border-color .15s", ...focusRing }}>
            <input value={text} placeholder="Ask Verix about your business…" aria-label="Ask Verix" aria-expanded={open} disabled={thinking}
              onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
              onChange={e => { setText(e.target.value); setOpen(true); setHi(0); }} onKeyDown={onKey}
              style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 15, color: k.ink, padding: "8px 0", minWidth: 0 }} />
            <button onMouseDown={e => e.preventDefault()} onClick={submit} disabled={thinking || !text.trim()} aria-label="Send"
              style={{ border: "none", borderRadius: "50%", width: 42, height: 42, flexShrink: 0, background: text.trim() && !thinking ? k.em : k.faint, color: text.trim() && !thinking ? k.onAccent : k.sub, fontSize: 18, fontWeight: 800, cursor: text.trim() && !thinking ? "pointer" : "default", boxShadow: text.trim() && !thinking ? "0 0 18px rgba(var(--vacc-rgb,34,197,94),.45)" : "none" }}>↑</button>
          </div>
        </div>
      </div>
    </div>
  );
}
