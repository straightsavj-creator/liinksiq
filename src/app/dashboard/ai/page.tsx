"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { createClient } from "@/lib/supabase/client";
import { PageGate } from "@/components/UpgradeGate";
import {
  savePending,
  parseRenameCard,
  type PendingChange,
} from "@/lib/ai-pending";

/* ─── Types ─────────────────────────────────────────────── */
interface Card    { t: string; d: string; tag: string; }
interface Message { role: "ai" | "user"; text: string; cards?: Card[]; source?: "gemini" | "mock"; intent?: string; }

const SUGGESTIONS = [
  { label: "Rewrite my bio",           icon: "pencil" },
  { label: "Improve my CTA buttons",   icon: "target" },
  { label: "Reorder my links",         icon: "arrow"  },
  { label: "Create a launch campaign", icon: "bolt"   },
];

function detectIntent(q: string) {
  const t = q.toLowerCase();
  if (t.includes("bio"))                        return "bio";
  if (t.includes("cta") || t.includes("button")) return "cta";
  if (t.includes("reorder") || t.includes("sort")) return "links";
  if (t.includes("campaign") || t.includes("launch")) return "campaign";
  return "general";
}

/* ─── Card actions ───────────────────────────────────────── */
function CardActions({ cards, intent, pageContext, onApplied }: {
  cards: Card[];
  intent?: string;
  pageContext: { links: string[] };
  onApplied: (msg: string) => void;
}) {
  const router = useRouter();
  const goBuilder = (change: PendingChange, toastMsg: string) => {
    savePending(change);
    onApplied(toastMsg);
    router.push("/dashboard/builder");
  };

  if (intent === "bio") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
        {cards.map((c, i) => (
          <div key={i} className="glass" style={{ padding: "13px 15px", borderRadius: 13, display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.5 }}>{c.t}</div>
              {c.d && <div style={{ fontSize: 12, color: "var(--tx-2)", marginTop: 5 }}>{c.d}</div>}
            </div>
            <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
              <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--green)", border: "1px solid rgba(52,232,158,.3)", background: "rgba(52,232,158,.1)", padding: "2px 8px", borderRadius: 99 }}>{c.tag}</span>
              <button className="btn btn-primary btn-sm" onClick={() => goBuilder({ type: "bio", text: c.t }, "Bio applied! Opening Builder…")}>
                <Icon name="check" size={13} /> Use this bio
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (intent === "cta") {
    const pairs = cards.map(c => parseRenameCard(c.t)).filter(Boolean) as { from: string; to: string }[];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
        {cards.map((c, i) => {
          const pair = parseRenameCard(c.t);
          return (
            <div key={i} className="glass" style={{ padding: "13px 15px", borderRadius: 13, display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c.t}</div>
                {c.d && <div style={{ fontSize: 12, color: "var(--tx-2)", marginTop: 4 }}>{c.d}</div>}
              </div>
              <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--green)", border: "1px solid rgba(52,232,158,.3)", background: "rgba(52,232,158,.1)", padding: "2px 8px", borderRadius: 99 }}>{c.tag}</span>
                {pair && <button className="btn btn-ghost btn-sm" onClick={() => goBuilder({ type: "rename", from: pair.from, to: pair.to }, `"${pair.to}" applied! Opening Builder…`)}><Icon name="pencil" size={13} /> Apply</button>}
              </div>
            </div>
          );
        })}
        {pairs.length > 1 && (
          <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start", display: "inline-flex" }} onClick={() => goBuilder({ type: "rename_all", pairs }, `All ${pairs.length} CTAs renamed! Opening Builder…`)}>
            <Icon name="bolt" size={14} /> Apply all {pairs.length} renames
          </button>
        )}
      </div>
    );
  }

  if (intent === "links") {
    const titles = cards.map(c => { const m = c.t.match(/^\d+\.\s*(.+)$/); return m ? m[1].trim() : c.t.trim(); });
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
        {cards.map((c, i) => (
          <div key={i} className="glass" style={{ padding: "11px 14px", borderRadius: 13, display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(62,116,255,.15)", color: "var(--blue-2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, fontFamily: "var(--font-mono)", flex: "none" }}>{i + 1}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>{titles[i] || c.t}</div>
              {c.d && <div style={{ fontSize: 11.5, color: "var(--tx-2)", marginTop: 2 }}>{c.d}</div>}
            </div>
            <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--tx-3)", background: "var(--panel)", padding: "3px 8px", borderRadius: 99, whiteSpace: "nowrap" }}>{c.tag}</span>
          </div>
        ))}
        <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start", display: "inline-flex", marginTop: 4 }} onClick={() => goBuilder({ type: "reorder", titles }, "Links reordered! Opening Builder…")}>
          <Icon name="bolt" size={14} /> Apply order in Builder
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
      {cards.map((c, i) => (
        <div key={i} className="glass" style={{ padding: "13px 15px", borderRadius: 13, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.45 }}>{c.t}</div>
            {c.d && <div style={{ fontSize: 12, color: "var(--tx-2)", marginTop: 5, lineHeight: 1.4 }}>{c.d}</div>}
          </div>
          <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--green)", border: "1px solid rgba(52,232,158,.3)", background: "rgba(52,232,158,.1)", padding: "3px 9px", borderRadius: 99, whiteSpace: "nowrap", alignSelf: "flex-start", flexShrink: 0 }}>{c.tag}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Bio Generator panel ────────────────────────────────── */
function BioGenerator({ onApply }: { onApply: (bio: string) => void }) {
  const [desc,  setDesc]   = useState("");
  const [tone,  setTone]   = useState("fun");
  const [bios,  setBios]   = useState<{ text: string; tag: string }[]>([]);
  const [busy,  setBusy]   = useState(false);

  const TONES = ["professional","fun","bold","luxury","casual"] as const;

  const generate = async () => {
    if (!desc.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `Generate 3 bio options for someone who is: ${desc}. Tone: ${tone}. Each bio should be under 120 characters.`,
          context: { name: desc, bio: "", links: [], niche: tone },
        }),
      });
      const data = await res.json();
      if (data.cards?.length) {
        setBios(data.cards.map((c: Card) => ({ text: c.t, tag: c.tag })));
      } else {
        // Realistic fallback if AI doesn't return cards
        setBios([
          { text: `${desc.slice(0,40)} — turning ideas into results. ${tone === "fun" ? "Let's connect 🚀" : "Work with me below."}`, tag: "Option 1" },
          { text: `${tone === "professional" ? "Helping brands" : tone === "bold" ? "I help brands"  : "Hey!"} with ${desc.slice(0, 35)}. DM for collabs.`, tag: "Option 2" },
          { text: `${desc.slice(0, 50)}. Check what I offer below 👇`, tag: "Option 3" },
        ]);
      }
    } catch {
      setBios([{ text: `${desc.slice(0, 60)} — Let's work together. See my links below.`, tag: "Fallback" }]);
    }
    setBusy(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>Describe yourself in a few words</label>
        <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2} placeholder="e.g. UGC creator, 200+ brand deals, LA-based" className="input" style={{ resize: "none", width: "100%", boxSizing: "border-box" }} />
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>Tone</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {TONES.map(t => (
            <button key={t} onClick={() => setTone(t)} style={{ padding: "6px 12px", borderRadius: 99, fontSize: 12.5, fontWeight: 600, background: tone === t ? "rgba(62,116,255,.2)" : "var(--panel)", border: `1px solid ${tone === t ? "var(--blue)" : "var(--hair)"}`, color: tone === t ? "var(--blue-2)" : "var(--tx-3)", textTransform: "capitalize" }}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <button className="btn btn-primary btn-sm" onClick={generate} disabled={busy || !desc.trim()} style={{ display: "inline-flex", alignSelf: "flex-start" }}>
        <Icon name="spark" size={14} /> {busy ? "Generating…" : "Generate 3 bios"}
      </button>
      {bios.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {bios.map((b, i) => (
            <div key={i} style={{ padding: "12px 14px", borderRadius: 12, background: "var(--panel)", border: "1px solid var(--hair)" }}>
              <div style={{ fontSize: 13.5, lineHeight: 1.55, marginBottom: 10 }}>{b.text}</div>
              <div className="spread">
                <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--green)", border: "1px solid rgba(52,232,158,.3)", background: "rgba(52,232,158,.1)", padding: "2px 8px", borderRadius: 99 }}>{b.tag}</span>
                <button className="btn btn-primary btn-sm" onClick={() => onApply(b.text)}><Icon name="check" size={13} /> Use this bio</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── CTA Generator panel ────────────────────────────────── */
function CTAGenerator({ onApply }: { onApply: (cta: string) => void }) {
  const [action, setAction] = useState("");
  const [ctas,   setCTAs]   = useState<string[]>([]);
  const [busy,   setBusy]   = useState(false);

  const EXAMPLES = ["Book a haircut", "Buy my beats", "Join my email list", "Watch my reel", "Shop my presets"];

  const generate = async () => {
    if (!action.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `Generate 5 short, punchy CTA button text options for: "${action}". Each should be under 6 words. Return as a list.`,
          context: { name: action, bio: "", links: [action], niche: "cta" },
        }),
      });
      const data = await res.json();
      if (data.cards?.length) {
        setCTAs(data.cards.map((c: Card) => c.t.replace(/^["']|["']$/g, "").replace(/^\d+\.\s*/, "")));
      } else {
        // Realistic fallbacks
        const verb = action.split(" ")[0];
        setCTAs([
          `${verb} now →`,
          `Get started →`,
          `${action.slice(0, 20)} →`,
          `Let's do this →`,
          `Tap to ${action.toLowerCase().slice(0, 15)} →`,
        ]);
      }
    } catch {
      setCTAs(["Book now →", "Get started →", "Join today →", "Let's connect →", "See options →"]);
    }
    setBusy(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>What do you want visitors to do?</label>
        <input value={action} onChange={e => setAction(e.target.value)} placeholder="e.g. Book a haircut" className="input" onKeyDown={e => e.key === "Enter" && generate()} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {EXAMPLES.map(ex => (
          <button key={ex} onClick={() => setAction(ex)} style={{ padding: "4px 10px", borderRadius: 99, fontSize: 12, background: "var(--glass)", border: "1px solid var(--hair)", color: "var(--tx-2)", cursor: "pointer" }}>
            {ex}
          </button>
        ))}
      </div>
      <button className="btn btn-primary btn-sm" onClick={generate} disabled={busy || !action.trim()} style={{ display: "inline-flex", alignSelf: "flex-start" }}>
        <Icon name="spark" size={14} /> {busy ? "Generating…" : "Generate CTAs"}
      </button>
      {ctas.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {ctas.map((cta, i) => (
            <div key={i} className="spread" style={{ padding: "10px 14px", borderRadius: 10, background: "var(--panel)", border: "1px solid var(--hair)" }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{cta}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => onApply(cta)}><Icon name="check" size={13} /> Use</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────── */
export default function AIPage() {
  const router = useRouter();
  const [msgs,      setMsgs]      = useState<Message[]>([{ role: "ai", text: "Hey! 👋 I'm your LinkIQ AI. Tell me what to improve — I'll generate the change and you can apply it with one click." }]);
  const [input,     setInput]     = useState("");
  const [typing,    setTyping]    = useState(false);
  const [toast,     setToast]     = useState<string | null>(null);
  const [aiSource,  setAiSource]  = useState<"gemini" | "mock" | null>(null);
  const [rightTab,  setRightTab]  = useState<"chat-tools"|"bio"|"cta">("chat-tools");
  const [pageContext, setPageContext] = useState({ name: "Maya Creates", bio: "UGC creator & brand storyteller", links: ["Book a UGC Campaign","Watch my latest TikTok","Content Presets & LUTs"] as string[], niche: "creator" });
  const scrollRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); }, []);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data: page } = await supabase.from("bio_pages").select("name, bio, links(title)").eq("user_id", user.id).maybeSingle();
      if (page) {
        setPageContext({ name: (page.name as string) || "Maya Creates", bio: (page.bio as string) || "", links: ((page.links as { title: string }[]) || []).map(l => l.title), niche: "creator" });
      }
    });
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [msgs, typing]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || typing) return;
    const intent = detectIntent(q);
    setMsgs(m => [...m, { role: "user", text: q }]);
    setInput("");
    setTyping(true);
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q, context: pageContext }) });
      const data = await res.json();
      setAiSource(data.source);
      setMsgs(m => [...m, { role: "ai", text: data.text, cards: data.cards, source: data.source, intent }]);
    } catch {
      setMsgs(m => [...m, { role: "ai", text: "Sorry, I hit an error. Please try again." }]);
    }
    setTyping(false);
  };

  const applyBio = useCallback((bio: string) => {
    savePending({ type: "bio", text: bio });
    showToast("Bio saved! Opening Builder to apply…");
    router.push("/dashboard/builder");
  }, [router, showToast]);

  const applyCTA = useCallback((cta: string) => {
    showToast(`CTA "${cta}" copied — paste it in your Builder Featured CTA title.`);
  }, [showToast]);

  return (
    <PageGate
      required="creator"
      feature="AI Assistant"
      description="Get AI-powered bio rewrites, CTA suggestions, and smart link reordering — all applied to your page with one click."
      bullets={["AI bio generator", "AI CTA button writer", "Smart link reordering", "One-click apply to your Builder"]}
    >
    <div style={{ display: "flex", gap: 20, height: "calc(100vh - 64px)", margin: -24, padding: 24 }}>

      {/* ── Chat ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {aiSource && (
          <div style={{ marginBottom: 10, display: "flex", justifyContent: "flex-end" }}>
            <span className="chip" style={{ fontSize: 11.5, padding: "4px 10px" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: aiSource === "gemini" ? "var(--green)" : "var(--amber)", display: "inline-block", marginRight: 4 }} />
              {aiSource === "gemini" ? "Gemini 2.5 Flash" : "Mock mode"}
            </span>
          </div>
        )}

        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", paddingBottom: 16, display: "flex", flexDirection: "column", gap: 20 }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display: "flex", gap: 12, justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              {m.role === "ai" && (
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(140deg,var(--blue-2),var(--blue))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "none", marginTop: 2 }}>
                  <Icon name="spark" size={17} />
                </div>
              )}
              <div style={{ maxWidth: "80%" }}>
                <div style={{ padding: "12px 16px", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: m.role === "user" ? "linear-gradient(180deg,var(--blue-2),var(--blue))" : "var(--panel)", border: m.role === "user" ? "none" : "1px solid var(--hair)", fontSize: 14.5, lineHeight: 1.55, color: m.role === "user" ? "#fff" : "var(--tx)" }}>
                  {m.text}
                </div>
                {m.role === "ai" && m.cards && m.cards.length > 0 && (
                  <CardActions cards={m.cards} intent={m.intent} pageContext={pageContext} onApplied={showToast} />
                )}
              </div>
              {m.role === "user" && (
                <div className="avatar" style={{ width: 34, height: 34, fontSize: 13, flex: "none", marginTop: 2, background: "linear-gradient(140deg, var(--blue-2), #8b5bff)" }}>
                  {pageContext.name?.[0] ?? "M"}
                </div>
              )}
            </div>
          ))}
          {typing && (
            <div className="row gap-3">
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(140deg,var(--blue-2),var(--blue))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "none" }}>
                <Icon name="spark" size={17} />
              </div>
              <div style={{ padding: "12px 16px", borderRadius: "18px 18px 18px 4px", background: "var(--panel)", border: "1px solid var(--hair)" }}>
                <div className="row gap-2">
                  {[0,1,2].map(d => <span key={d} style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--blue-2)", animation: "pulseGlow 1.2s ease-in-out infinite", animationDelay: `${d*.2}s` }} />)}
                </div>
              </div>
            </div>
          )}
        </div>

        {msgs.length <= 2 && (
          <div className="row gap-2" style={{ flexWrap: "wrap", marginBottom: 14 }}>
            {SUGGESTIONS.map(s => (
              <button key={s.label} className="chip" style={{ cursor: "pointer" }} onClick={() => send(s.label)}>
                <Icon name={s.icon} size={13} /> {s.label}
              </button>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
          <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }}}
            placeholder="Ask anything — changes can be applied to your page in one click…" rows={2}
            style={{ flex: 1, background: "var(--panel)", border: "1px solid var(--hair-2)", borderRadius: 14, color: "var(--tx)", fontSize: 14.5, padding: "12px 16px", outline: "none", resize: "none", fontFamily: "var(--font-body)", transition: "border-color .15s" }}
            onFocus={e => (e.currentTarget.style.borderColor = "var(--blue)")}
            onBlur={e => (e.currentTarget.style.borderColor = "var(--hair-2)")}
          />
          <button className="btn btn-primary" style={{ height: 52, padding: "0 20px" }} onClick={() => send(input)} disabled={!input.trim() || typing}>
            <Icon name="send" size={18} />
          </button>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div style={{ width: 300, flex: "none", display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Tab selector */}
        <div className="row" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 10, padding: 3 }}>
          {([["chat-tools","Tools"],["bio","Bio Gen"],["cta","CTA Gen"]] as const).map(([k, label]) => (
            <button key={k} onClick={() => setRightTab(k)} style={{ flex: 1, padding: "7px 8px", borderRadius: 8, fontSize: 12.5, fontWeight: 600, color: rightTab === k ? "var(--tx)" : "var(--tx-3)", background: rightTab === k ? "var(--glass-2)" : "transparent", whiteSpace: "nowrap" }}>
              {label}
            </button>
          ))}
        </div>

        {/* Chat quick tools */}
        {rightTab === "chat-tools" && (
          <>
            <div className="glass" style={{ padding: 18 }}>
              <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "var(--font-head)", marginBottom: 6 }}>Quick tools</div>
              <div style={{ fontSize: 12, color: "var(--tx-3)", marginBottom: 14 }}>Changes apply directly to your Builder.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  { label: "Rewrite my bio",          icon: "pencil", desc: "3 ready-to-use bios" },
                  { label: "Improve my CTA buttons",  icon: "target", desc: "Auto-rename your links" },
                  { label: "Reorder my links",         icon: "layers", desc: "Auto-reorder by conversion" },
                  { label: "Create a launch campaign", icon: "bolt",   desc: "3-step day-by-day plan" },
                ].map(t => (
                  <button key={t.label} className="row gap-3" style={{ padding: "10px 12px", borderRadius: 10, background: "var(--panel)", border: "1px solid var(--hair)", cursor: "pointer", textAlign: "left", width: "100%", transition: "background .12s" }}
                    onClick={() => send(t.label)}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--glass-2)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "var(--panel)")}
                  >
                    <span style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(62,116,255,.14)", color: "var(--blue-2)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Icon name={t.icon} size={15} /></span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{t.label}</div>
                      <div style={{ fontSize: 11.5, color: "var(--tx-3)" }}>{t.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="glass" style={{ padding: 14 }}>
              <div style={{ fontWeight: 600, fontSize: 12.5, fontFamily: "var(--font-head)", marginBottom: 8 }}>Your page</div>
              <div style={{ fontSize: 12, color: "var(--tx-2)", lineHeight: 1.6 }}>
                <div><b style={{ color: "var(--tx)" }}>{pageContext.name}</b></div>
                {pageContext.bio && <div style={{ color: "var(--tx-3)", marginTop: 2 }}>{pageContext.bio.slice(0, 60)}{pageContext.bio.length > 60 ? "…" : ""}</div>}
              </div>
            </div>
          </>
        )}

        {/* Bio Generator */}
        {rightTab === "bio" && (
          <div className="glass" style={{ padding: 18, flex: 1, overflowY: "auto" }}>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "var(--font-head)", marginBottom: 4 }}>AI Bio Generator</div>
            <div style={{ fontSize: 12, color: "var(--tx-3)", marginBottom: 16 }}>Generate 3 bio options tailored to your style.</div>
            <BioGenerator onApply={applyBio} />
          </div>
        )}

        {/* CTA Generator */}
        {rightTab === "cta" && (
          <div className="glass" style={{ padding: 18, flex: 1, overflowY: "auto" }}>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "var(--font-head)", marginBottom: 4 }}>AI CTA Generator</div>
            <div style={{ fontSize: 12, color: "var(--tx-3)", marginBottom: 16 }}>Generate 5 punchy button texts for your featured CTA.</div>
            <CTAGenerator onApply={applyCTA} />
          </div>
        )}
      </div>

      {toast && (
        <div className="toast" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Icon name="check" size={15} style={{ color: "var(--green)" } as React.CSSProperties} />
          {toast}
        </div>
      )}
    </div>
    </PageGate>
  );
}
