// VerixTab.jsx — the Verix chat page. Self-contained: takes the theme and two functions from App.jsx.
// Answers come from the deterministic question bank. Typed questions arrive with the live function later.
import { useState, useEffect, useRef } from "react";
import { getSkin } from "./skins/index.js";

const AMBER = "#E0A838";

function VerixTabLegacy({ T, loadChips, askChip, monthlyCount, logTyped }) {
  const [chips, setChips] = useState(null);       // null = loading, [] = none
  const [msgs, setMsgs] = useState([]);           // { role: "you"|"verix", text, tag? }
  const [thinking, setThinking] = useState(false);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);                 // highlighted row in the dropdown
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
    const wait = Math.max(0, 700 - (Date.now() - started)); // short beat so the loader reads as thinking
    setTimeout(() => {
      setThinking(false);
      setMsgs(m => [...m, a
        ? { role: "verix", text: a.text, tag: a.tag }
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
    // Typed text that matches nothing: say so plainly, and log it so you can see what owners want to know.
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

  // Glass themes (T.glass) add blur behind translucent panels and swap the V tile for the orb.
  const blur = T.glass ? { backdropFilter: `blur(${T.blur || 16}px) saturate(1.1)`, WebkitBackdropFilter: `blur(${T.blur || 16}px) saturate(1.1)` } : {};

  const bubble = (role) => ({
    ...blur,
    maxWidth: "min(560px, 86%)", padding: "11px 15px", borderRadius: 16, fontSize: 14, lineHeight: 1.55,
    alignSelf: role === "you" ? "flex-end" : "flex-start",
    background: role === "you" ? T.accent : T.surface,
    color: role === "you" ? "white" : T.text,
    border: role === "you" ? "none" : `1px solid ${T.border}`,
    borderBottomRightRadius: role === "you" ? 5 : 16,
    borderBottomLeftRadius: role === "you" ? 16 : 5,
  });

  const Avatar = () => (T.glass || T.orb) ? (
    <div className="vx-orb" aria-hidden="true" style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, position: "relative",
      background: "radial-gradient(circle at 34% 28%, #DDEDE1 0%, #5FBF93 24%, #258A62 58%, #1C6B4C 100%)",
      boxShadow: "0 0 0 4px rgba(37,138,98,0.12), 0 4px 14px rgba(37,138,98,0.35)",
      display: "flex", alignItems: "center", justifyContent: "center", color: "#F7FFF9", fontWeight: 800, fontSize: 14 }}>V</div>
  ) : (
    <div style={{ width: 30, height: 30, borderRadius: 9, background: T.dark, color: AMBER, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, flexShrink: 0 }}>V</div>
  );

  return (
    <div className="page-pad" style={{ maxWidth: 820, margin: "0 auto", padding: "20px 16px 24px", display: "flex", flexDirection: "column", minHeight: "calc(100vh - 70px)" }}>
      <style>{`@keyframes vxDot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
        @keyframes vxPulse{0%,100%{box-shadow:0 0 0 4px rgba(37,138,98,.12),0 4px 14px rgba(37,138,98,.35)}50%{box-shadow:0 0 0 8px rgba(37,138,98,.06),0 4px 18px rgba(37,138,98,.45)}}
        .vx-orb{animation:vxPulse 3.2s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.vx-orb{animation:none}.vx-dot{animation:none !important}}
        @media (max-width:767px){.vx-composer{bottom:calc(76px + env(safe-area-inset-bottom,0px)) !important}}
        @keyframes vxIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        .vx-chip:hover{border-color:${AMBER} !important}`}</style>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <Avatar />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 17, color: T.text }}>Verix</div>
          <div style={{ fontSize: 12, color: T.sub }}>Answers from your own numbers. Nothing is guessed.</div>
        </div>
        {count != null && <div style={{ fontSize: 11, color: T.sub }}>{count} asked this month</div>}
      </div>

      {/* conversation */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, padding: "6px 0 14px" }}>
        <div style={{ display: "flex", gap: 9, alignItems: "flex-end" }}>
          <Avatar />
          <div style={bubble("verix")}>
            Hi, I'm Verix. Click the box below to see what you can ask. I answer from your schedule, time clock and sales.
          </div>
        </div>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-end", justifyContent: m.role === "you" ? "flex-end" : "flex-start", animation: "vxIn .2s ease" }}>
            {m.role === "verix" && <Avatar />}
            <div style={bubble(m.role)}>
              {m.text}
              {m.tag && <div style={{ marginTop: 8, fontSize: 11, color: T.sub, fontWeight: 600 }}>{m.tag}</div>}
            </div>
          </div>
        ))}
        {thinking && (
          <div style={{ display: "flex", gap: 9, alignItems: "flex-end" }}>
            <Avatar />
            <div style={{ ...bubble("verix"), display: "flex", gap: 5, padding: "14px 16px" }} aria-label="Verix is thinking">
              {[0, 1, 2].map(d => <span key={d} className="vx-dot" style={{ width: 7, height: 7, borderRadius: "50%", background: (T.glass || T.orb) ? T.accent : AMBER, animation: `vxDot 1s ${d * 0.15}s infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} style={{ scrollMarginBottom: 110 }} />
      </div>

      {/* composer: click the box and the questions drop down */}
      <div className="vx-composer" style={{ position: "sticky", bottom: 0, background: T.glass ? "transparent" : T.bg, paddingTop: 8 }}>
        <div style={{ position: "relative" }}>
          {open && (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: "calc(100% + 8px)", maxHeight: "46vh", overflowY: "auto", background: T.glass ? "rgba(255,252,245,0.95)" : T.surface, border: `1px solid ${T.border}`, borderRadius: 16, boxShadow: "0 12px 32px rgba(28,43,34,0.14)", ...blur, padding: "6px 6px 8px", zIndex: 5 }}>
              {chips === null && <div style={{ fontSize: 13, color: T.sub, padding: 12 }}>Loading your questions…</div>}
              {chips && chips.length === 0 && (
                <div style={{ fontSize: 13, color: T.sub, padding: 12, lineHeight: 1.5 }}>No questions are ready yet. Once you have a schedule and some time clock or sales data, they show up here.</div>
              )}
              {chips && chips.length > 0 && flat.length === 0 && (
                <div style={{ fontSize: 13, color: T.sub, padding: 12 }}>Nothing matches. Clear the box to see every question.</div>
              )}
              {groups.map(g => (
                <div key={g}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 0.6, color: T.sub, textTransform: "uppercase", padding: "8px 12px 3px" }}>{g}</div>
                  {matches.filter(c => c.group === g).map(c => {
                    const idx = flat.indexOf(c);
                    return (
                      <div key={c.id} role="option" aria-selected={idx === hi}
                        onMouseDown={e => { e.preventDefault(); pick(c); }}
                        onMouseEnter={() => setHi(idx)}
                        style={{ padding: "9px 12px", borderRadius: 10, fontSize: 14, fontWeight: 600, color: T.text, cursor: "pointer", background: idx === hi ? T.muted : "transparent" }}>
                        {c.label}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", gap: 8, ...blur, background: T.surface, border: `1px solid ${open ? ((T.glass || T.orb) ? T.accent : AMBER) : T.border}`, borderRadius: 16, padding: 8 }}>
            <input value={text} placeholder="Ask Verix about your business…" disabled={thinking}
              onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
              onChange={e => { setText(e.target.value); setOpen(true); setHi(0); }} onKeyDown={onKey}
              style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 15, color: T.text, padding: "8px 8px", minWidth: 0 }} />
            <button onMouseDown={e => e.preventDefault()} onClick={submit} disabled={thinking || !text.trim()} aria-label="Send"
              style={{ border: "none", borderRadius: 11, width: 42, background: text.trim() && !thinking ? T.accent : T.muted, color: text.trim() && !thinking ? "white" : T.sub, fontSize: 18, fontWeight: 800, cursor: text.trim() && !thinking ? "pointer" : "default" }}>↑</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Skin switch: themes with a skin that has a VerixPage use it, everyone else keeps the original page.
export default function VerixTab(props) {
  const skin = getSkin(props.T);
  return skin?.VerixPage ? <skin.VerixPage {...props} /> : <VerixTabLegacy {...props} />;
}
