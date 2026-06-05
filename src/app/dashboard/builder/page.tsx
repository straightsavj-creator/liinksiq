"use client";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import PhoneFrame from "@/components/PhoneFrame";
import BioPagePreview from "@/components/BioPagePreview";
import { TEMPLATES } from "@/lib/templates";
import type { BioPageData, BioLink, BioSocial } from "@/lib/types";
import { loadAllPending, clearPending, type PendingChange } from "@/lib/ai-pending";
import { GatedFeatureRow, FeatureLock } from "@/components/UpgradeGate";
import { usePlan } from "@/context/PlanContext";
import { THEMES, getThemesForPlan, findTheme, TIER_LABEL, TIER_COLOR } from "@/lib/themes";

/* ─── Helpers ───────────────────────────────────────────── */

function linkScheduleStatus(l: BioLink): "active" | "scheduled" | "expired" | null {
  if (!l.schedule_enabled) return null;
  const now = Date.now();
  const start = l.start_at ? new Date(l.start_at).getTime() : null;
  const end   = l.end_at   ? new Date(l.end_at).getTime()   : null;
  if (start && now < start) return "scheduled";
  if (end   && now > end)   return "expired";
  return "active";
}

const STATUS_STYLE: Record<string, { color: string; bg: string; label: string }> = {
  active:    { color: "var(--green)",  bg: "rgba(52,232,158,.12)",   label: "Active now" },
  scheduled: { color: "var(--blue-2)", bg: "rgba(62,116,255,.12)",   label: "Scheduled" },
  expired:   { color: "var(--red)",    bg: "rgba(255,93,108,.12)",   label: "Expired" },
};

/* ─── Drag-and-drop link list ───────────────────────────── */
function DraggableLinkList({ links, onReorder, onToggle, onDelete, onEdit }: {
  links: BioLink[];
  onReorder: (links: BioLink[]) => void;
  onToggle: (id: number, key: "active" | "hot") => void;
  onDelete: (id: number) => void;
  onEdit: (id: number) => void;
}) {
  const dragId = useRef<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);

  const onDragStart = (id: number) => { dragId.current = id; };
  const onDragOver = (e: React.DragEvent, id: number) => { e.preventDefault(); setOverId(id); };
  const onDrop = (targetId: number) => {
    if (dragId.current == null || dragId.current === targetId) return;
    const arr = [...links];
    const from = arr.findIndex(l => l.id === dragId.current);
    const to   = arr.findIndex(l => l.id === targetId);
    const [item] = arr.splice(from, 1);
    arr.splice(to, 0, item);
    onReorder(arr);
    dragId.current = null;
    setOverId(null);
  };
  const onDragEnd = () => { dragId.current = null; setOverId(null); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {links.map((l) => {
        const schedStatus = linkScheduleStatus(l);
        return (
          <div
            key={l.id}
            draggable
            onDragStart={() => onDragStart(l.id)}
            onDragOver={e => onDragOver(e, l.id)}
            onDrop={() => onDrop(l.id)}
            onDragEnd={onDragEnd}
            style={{
              background: "var(--panel)",
              border: `1px solid ${overId === l.id ? "var(--blue)" : "var(--hair)"}`,
              borderRadius: 12, padding: "10px 12px",
              opacity: l.active ? 1 : .5,
              transition: "border-color .15s, opacity .2s",
              cursor: "grab",
            }}
          >
            <div className="spread">
              <div className="row gap-2" style={{ flex: 1, minWidth: 0 }}>
                <span style={{ color: "var(--tx-4)", flexShrink: 0 }}><Icon name="drag" size={16} /></span>
                <span style={{ width: 28, height: 28, borderRadius: 8, background: "var(--glass-2)", color: "var(--blue-2)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                  <Icon name={l.icon} size={14} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.title}</div>
                  {schedStatus && (
                    <span style={{ fontSize: 9.5, fontFamily: "var(--font-mono)", color: STATUS_STYLE[schedStatus].color, background: STATUS_STYLE[schedStatus].bg, padding: "1px 6px", borderRadius: 99, marginTop: 2, display: "inline-block" }}>
                      {STATUS_STYLE[schedStatus].label}
                    </span>
                  )}
                </div>
              </div>
              <div className="row gap-2" style={{ flexShrink: 0 }}>
                {l.hot && <span style={{ fontSize: 9, color: "var(--amber)", fontFamily: "var(--font-mono)", border: "1px solid rgba(255,182,72,.3)", background: "rgba(255,182,72,.08)", padding: "2px 5px", borderRadius: 99 }}>★</span>}
                <button title="Edit" onClick={() => onEdit(l.id)} style={{ color: "var(--tx-3)" }}><Icon name="pencil" size={13} /></button>
                <button title={l.hot ? "Unfeature" : "Feature"} onClick={() => onToggle(l.id, "hot")} style={{ color: l.hot ? "var(--amber)" : "var(--tx-4)" }}><Icon name="star" size={13} /></button>
                <button title={l.active ? "Deactivate" : "Activate"} onClick={() => onToggle(l.id, "active")}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: l.active ? "var(--green)" : "var(--tx-4)", display: "block", boxShadow: l.active ? "0 0 8px var(--green)" : "none" }} />
                </button>
                <button title="Delete" onClick={() => onDelete(l.id)} style={{ color: "var(--red)", opacity: .6 }}><Icon name="trash" size={13} /></button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Link editor modal ─────────────────────────────────── */
function LinkEditor({ link, onSave, onClose, canSchedule }: {
  link: BioLink;
  onSave: (l: BioLink) => void;
  onClose: () => void;
  canSchedule: boolean;
}) {
  const [draft, setDraft] = useState({ ...link });
  const ICONS = ["link","calendar","play","image","star","mail","bag","music","globe","scissors","bolt","tip","flag"];

  const inputDate = (iso?: string) => iso ? iso.slice(0, 16) : "";
  const set = (patch: Partial<BioLink>) => setDraft(d => ({ ...d, ...patch }));

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div className="glass" style={{ width: 400, maxHeight: "90vh", overflowY: "auto", padding: 24, borderRadius: "var(--r-xl)" }} onClick={e => e.stopPropagation()}>
        <div className="spread" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 17 }}>Edit link</h3>
          <button onClick={onClose} style={{ color: "var(--tx-3)" }}><Icon name="x" size={18} /></button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div><label>Title</label><input className="input" value={draft.title} onChange={e => set({ title: e.target.value })} placeholder="Link title" /></div>
          <div><label>Subtitle (optional)</label><input className="input" value={draft.sub || ""} onChange={e => set({ sub: e.target.value })} placeholder="Short description or stat" /></div>
          <div><label>URL</label><input className="input" type="url" value={draft.url} onChange={e => set({ url: e.target.value })} placeholder="https://" /></div>
          <div>
            <label>Icon</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {ICONS.map(ic => (
                <button key={ic} onClick={() => set({ icon: ic })} title={ic} style={{ width: 36, height: 36, borderRadius: 9, background: draft.icon === ic ? "rgba(62,116,255,.2)" : "var(--panel)", border: `1px solid ${draft.icon === ic ? "var(--blue)" : "var(--hair)"}`, color: draft.icon === ic ? "var(--blue-2)" : "var(--tx-3)", display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s" }}>
                  <Icon name={ic} size={15} />
                </button>
              ))}
            </div>
          </div>

          {/* Link Scheduling */}
          <div style={{ borderTop: "1px solid var(--hair)", paddingTop: 14 }}>
            {canSchedule ? (
              <>
                <div className="spread" style={{ marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>Link scheduling</div>
                    <div style={{ fontSize: 11.5, color: "var(--tx-3)", marginTop: 2 }}>Auto-show or hide this link by date</div>
                  </div>
                  <div className={`toggle ${draft.schedule_enabled ? "on" : ""}`} onClick={() => set({ schedule_enabled: !draft.schedule_enabled })} />
                </div>
                {draft.schedule_enabled && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "12px 14px", background: "rgba(62,116,255,.06)", borderRadius: 10, border: "1px solid rgba(62,116,255,.2)" }}>
                    <div>
                      <label style={{ fontSize: 12 }}>Show from (optional)</label>
                      <input type="datetime-local" className="input" value={inputDate(draft.start_at)} onChange={e => set({ start_at: e.target.value || undefined })} style={{ marginTop: 4 }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 12 }}>Hide after (optional)</label>
                      <input type="datetime-local" className="input" value={inputDate(draft.end_at)} onChange={e => set({ end_at: e.target.value || undefined })} style={{ marginTop: 4 }} />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <GatedFeatureRow required="creator" lockedLabel="Upgrade to Creator">
                <div className="spread" style={{ padding: "12px 14px", borderRadius: 10, background: "var(--panel)", border: "1px solid var(--hair)" }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>Link scheduling</div>
                    <div style={{ fontSize: 11.5, color: "var(--tx-3)", marginTop: 2 }}>Auto-show or hide by date</div>
                  </div>
                  <div className="toggle" />
                </div>
              </GatedFeatureRow>
            )}
          </div>

          <div className="row gap-3" style={{ marginTop: 4 }}>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={() => { onSave(draft); onClose(); }}>Save changes</button>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────── */
const SOCIAL_OPTIONS = ["instagram","tiktok","youtube","twitter","music","mail","globe"] as const;

export default function BuilderPage() {
  const { plan, hasAccess } = usePlan();
  const base = TEMPLATES.creator;
  const [page, setPage]         = useState<BioPageData>({ ...base });
  const [tab, setTab]           = useState<"content"|"design"|"settings"|"advanced">("content");
  const [editingLink, setEditingLink] = useState<BioLink | null>(null);
  const [toast, setToast]       = useState<string | null>(null);
  const [aiBusy, setAiBusy]     = useState(false);
  const [pendingBanner, setPendingBanner] = useState<PendingChange[] | null>(null);

  const selectedTheme = findTheme(page.theme.preset || "clean-dark");

  const availableThemes = getThemesForPlan(plan);

  const score = Math.min(98, 46
    + page.links.filter(l => l.active).length * 7
    + (page.bio.length > 40 ? 16 : 6)
    + (page.links.some(l => l.hot) ? 8 : 0)
    + (page.socials.length > 0 ? 6 : 0)
  );

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };
  const updatePage = (patch: Partial<BioPageData>) => setPage(p => ({ ...p, ...patch }));

  useEffect(() => {
    const pending = loadAllPending();
    if (pending.length > 0) setPendingBanner(pending);
  }, []);

  const applyPending = () => {
    if (!pendingBanner) return;
    setPage(prev => {
      let next = { ...prev };
      for (const change of pendingBanner) {
        if (change.type === "bio") {
          next = { ...next, bio: change.text };
        } else if (change.type === "reorder") {
          const ordered: BioLink[] = [];
          const remaining = [...next.links];
          for (const title of change.titles) {
            const idx = remaining.findIndex(l => l.title.toLowerCase().includes(title.toLowerCase()) || title.toLowerCase().includes(l.title.toLowerCase()));
            if (idx !== -1) { ordered.push(remaining.splice(idx, 1)[0]); }
          }
          next = { ...next, links: [...ordered, ...remaining] };
        } else if (change.type === "rename") {
          next = { ...next, links: next.links.map(l => l.title.toLowerCase().includes(change.from.toLowerCase()) ? { ...l, title: change.to } : l) };
        } else if (change.type === "rename_all") {
          let links = [...next.links];
          for (const pair of change.pairs) {
            links = links.map(l => l.title.toLowerCase().includes(pair.from.toLowerCase()) ? { ...l, title: pair.to } : l);
          }
          next = { ...next, links };
        }
      }
      return next;
    });
    clearPending();
    setPendingBanner(null);
    setTab("content");
    showToast(`✓ AI applied: ${pendingBanner.map(c => c.type === "bio" ? "bio updated" : c.type === "reorder" ? "links reordered" : "changes applied").join(", ")}`);
  };

  /* themes */
  const applyTheme = (t: typeof THEMES[0]) => {
    updatePage({ theme: { bg: t.bg, card: t.card, text: t.text, accent: t.accent, accent2: t.accent2, avatar: t.avatar, preset: t.id } });
  };

  /* links */
  const addLink = () => {
    const id = Math.max(0, ...page.links.map(l => l.id)) + 1;
    const newLink: BioLink = { id, title: "New link", url: "", icon: "link", active: true, hot: false };
    updatePage({ links: [...page.links, newLink] });
    setEditingLink(newLink);
  };
  const deleteLink = (id: number) => { updatePage({ links: page.links.filter(l => l.id !== id) }); showToast("Link removed"); };
  const toggleLink = (id: number, key: "active"|"hot") => updatePage({ links: page.links.map(l => l.id === id ? { ...l, [key]: !l[key] } : l) });
  const saveLink = (updated: BioLink) => updatePage({ links: page.links.map(l => l.id === updated.id ? updated : l) });

  /* socials */
  const toggleSocial = (platform: BioSocial["platform"]) => {
    const exists = page.socials.find(s => s.platform === platform);
    if (exists) updatePage({ socials: page.socials.filter(s => s.platform !== platform) });
    else updatePage({ socials: [...page.socials, { platform, url: "#" }] });
  };

  /* AI helpers */
  const aiRewriteBio = () => {
    setAiBusy(true);
    setTimeout(() => {
      updatePage({ bio: "UGC creator turning scrolls into sales. 200+ brand collabs. Book a campaign below 👇" });
      setAiBusy(false); showToast("Bio rewritten by AI ✓");
    }, 1400);
  };
  const aiReorder = () => {
    setAiBusy(true);
    setTimeout(() => {
      const sorted = [...page.links].sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0));
      updatePage({ links: sorted });
      setAiBusy(false); showToast("AI reordered by conversion rate ✓");
    }, 1400);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 64px)", margin: -24 }}>

      {/* AI pending banner */}
      {pendingBanner && pendingBanner.length > 0 && (
        <div style={{ flex: "none", background: "linear-gradient(90deg, rgba(62,116,255,.18), rgba(52,232,158,.12))", borderBottom: "1px solid rgba(62,116,255,.35)", padding: "10px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(140deg,var(--blue-2),var(--blue))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "none" }}>
            <Icon name="spark" size={15} />
          </span>
          <div style={{ flex: 1 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>AI has {pendingBanner.length} change{pendingBanner.length > 1 ? "s" : ""} ready — </span>
            <span style={{ fontSize: 13.5, color: "var(--tx-2)" }}>{pendingBanner.map(c => c.type === "bio" ? "new bio" : c.type === "reorder" ? "link reorder" : "changes").join(" · ")}</span>
          </div>
          <div className="row gap-2">
            <button className="btn btn-ghost btn-sm" onClick={() => { clearPending(); setPendingBanner(null); }}>Dismiss</button>
            <button className="btn btn-primary btn-sm" onClick={applyPending}><Icon name="bolt" size={14} /> Apply AI changes</button>
          </div>
        </div>
      )}

      {/* toolbar */}
      <div style={{ flex: "none", height: 58, borderBottom: "1px solid var(--hair)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", gap: 16, background: "var(--bg-2)" }}>
        <div className="row gap-3">
          <div className="row gap-2" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 10, padding: "7px 11px", fontSize: 12.5, maxWidth: 240 }}>
            <span style={{ color: "var(--green)" }}><Icon name="globe" size={14} /></span>
            <span className="mono" style={{ color: "var(--tx-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>linkiq.co/{page.username}</span>
            <button onClick={() => { navigator.clipboard?.writeText(`http://localhost:3000/u/${page.username}`); showToast("Link copied!"); }} style={{ color: "var(--tx-3)" }}><Icon name="copy" size={14} /></button>
          </div>
          {/* page score ring */}
          <div className="row gap-2" style={{ padding: "6px 12px", borderRadius: 10, background: "var(--glass)", border: "1px solid var(--hair)" }}>
            <svg width="26" height="26" viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="18" cy="18" r="15" fill="none" stroke="var(--panel-2)" strokeWidth="4" />
              <circle cx="18" cy="18" r="15" fill="none" stroke="var(--green)" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(score / 100) * 94.2} 94.2`} style={{ transition: "stroke-dasharray .6s cubic-bezier(.2,.7,.3,1)" }} />
            </svg>
            <div style={{ lineHeight: 1.1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{Math.round(score)}<span style={{ color: "var(--tx-3)", fontWeight: 500, fontSize: 11 }}>/100</span></div>
              <div style={{ fontSize: 10, color: "var(--tx-3)" }}>Page score</div>
            </div>
          </div>
        </div>
        <div className="row gap-3">
          {hasAccess("creator") ? (
            <button className="btn btn-ghost btn-sm" onClick={aiReorder} disabled={aiBusy}>
              <Icon name="spark" size={14} /> {aiBusy ? "Working…" : "AI Optimize"}
            </button>
          ) : (
            <FeatureLock required="creator" label="AI Optimize" />
          )}
          <button className="btn btn-primary btn-sm" onClick={() => showToast("Page published ✓")}>
            <Icon name="bolt" size={14} /> Publish
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* ── editor panel ── */}
        <div style={{ width: 420, flex: "none", borderRight: "1px solid var(--hair)", display: "flex", flexDirection: "column", minHeight: 0, background: "var(--bg-2)" }}>
          {/* tabs */}
          <div className="row" style={{ padding: "14px 18px 0", gap: 3, flexShrink: 0, overflowX: "auto" }}>
            {(["content","design","settings","advanced"] as const).map(k => (
              <button key={k} onClick={() => setTab(k)} style={{ padding: "8px 12px", borderRadius: 10, fontSize: 13, fontWeight: 600, color: tab === k ? "var(--tx)" : "var(--tx-2)", background: tab === k ? "var(--glass-2)" : "transparent", border: tab === k ? "1px solid var(--hair)" : "1px solid transparent", textTransform: "capitalize", whiteSpace: "nowrap" }}>{k}</button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 18, display: "flex", flexDirection: "column", gap: 22 }}>

            {/* ── CONTENT TAB ── */}
            {tab === "content" && (
              <>
                {/* profile */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, fontFamily: "var(--font-head)" }}>Profile</div>
                  <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 16 }}>
                    <div style={{ width: 62, height: 62, borderRadius: "50%", background: page.theme.avatar, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 22, flex: "none", cursor: "pointer", border: "2px dashed var(--hair-2)" }}>
                      {page.name[0]}
                    </div>
                    <button className="btn btn-ghost btn-sm"><Icon name="image" size={14} /> Upload photo</button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div><label>Display name</label><input className="input" value={page.name} onChange={e => updatePage({ name: e.target.value })} placeholder="Your Name" /></div>
                    <div><label>Role / tagline</label><input className="input" value={page.role} onChange={e => updatePage({ role: e.target.value })} placeholder="e.g. UGC Creator · LA" /></div>
                    <div>
                      <label>Username</label>
                      <div className="row gap-2" style={{ background: "var(--panel)", border: "1px solid var(--hair-2)", borderRadius: "var(--r-sm)", overflow: "hidden" }}>
                        <span style={{ padding: "11px 12px 11px 14px", color: "var(--tx-3)", fontSize: 14, borderRight: "1px solid var(--hair)", whiteSpace: "nowrap" }}>linkiq.co/</span>
                        <input style={{ flex: 1, background: "none", border: "none", outline: "none", color: "var(--tx)", fontSize: 14.5, padding: "11px 14px 11px 8px" }} value={page.username} onChange={e => updatePage({ username: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <div className="spread" style={{ marginBottom: 6 }}>
                        <label style={{ margin: 0 }}>Bio</label>
                        {hasAccess("creator") ? (
                          <button className="btn btn-quiet btn-sm" style={{ padding: "4px 10px", fontSize: 12 }} onClick={aiRewriteBio} disabled={aiBusy}>
                            <Icon name="spark" size={12} /> {aiBusy ? "Writing…" : "AI rewrite"}
                          </button>
                        ) : (
                          <FeatureLock required="creator" label="AI rewrite" />
                        )}
                      </div>
                      <textarea className="input" rows={3} value={page.bio} onChange={e => updatePage({ bio: e.target.value })} style={{ resize: "vertical" }} />
                      <div style={{ fontSize: 11, color: page.bio.length > 150 ? "var(--amber)" : "var(--tx-3)", marginTop: 4 }}>{page.bio.length}/160</div>
                    </div>
                  </div>
                </div>

                {/* stats */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, fontFamily: "var(--font-head)" }}>Stats (optional)</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {page.stats.map(([n, l], i) => (
                      <div key={i} className="row gap-2">
                        <input className="input" value={n} onChange={e => { const s = [...page.stats] as [string,string][]; s[i] = [e.target.value, l]; updatePage({ stats: s }); }} placeholder="128K" style={{ flex: 1 }} />
                        <input className="input" value={l} onChange={e => { const s = [...page.stats] as [string,string][]; s[i] = [n, e.target.value]; updatePage({ stats: s }); }} placeholder="Followers" style={{ flex: 2 }} />
                        <button onClick={() => { const s = [...page.stats] as [string,string][]; s.splice(i, 1); updatePage({ stats: s }); }} style={{ color: "var(--red)", opacity: .6 }}><Icon name="trash" size={14} /></button>
                      </div>
                    ))}
                    {page.stats.length < 4 && (
                      <button className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => updatePage({ stats: [...page.stats, ["", ""] as [string, string]] })}>
                        <Icon name="plus" size={14} /> Add stat
                      </button>
                    )}
                  </div>
                </div>

                {/* socials */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, fontFamily: "var(--font-head)" }}>Social links</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {SOCIAL_OPTIONS.map(platform => {
                      const active = page.socials.some(s => s.platform === platform);
                      return (
                        <button key={platform} onClick={() => toggleSocial(platform)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 12px", borderRadius: 10, background: active ? "rgba(62,116,255,.15)" : "var(--panel)", border: `1px solid ${active ? "var(--blue)" : "var(--hair)"}`, color: active ? "var(--blue-2)" : "var(--tx-3)", fontSize: 12.5, fontWeight: 500, transition: "all .15s" }}>
                          <Icon name={platform === "music" ? "music" : platform === "mail" ? "mail" : "globe"} size={13} />
                          {platform}
                          {active && <Icon name="check" size={12} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* featured CTA */}
                <div>
                  <div className="spread" style={{ marginBottom: 14 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "var(--font-head)" }}>Featured CTA</div>
                    <div className={`toggle ${page.featured_enabled !== false ? "on" : ""}`} onClick={() => updatePage({ featured_enabled: !(page.featured_enabled !== false) })} />
                  </div>
                  {page.featured_enabled !== false && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div className="row gap-2">
                        <input className="input" value={page.featured.emoji} onChange={e => updatePage({ featured: { ...page.featured, emoji: e.target.value } })} placeholder="📩" style={{ width: 60, textAlign: "center", fontSize: 20, padding: "10px" }} />
                        <input className="input" value={page.featured.title} onChange={e => updatePage({ featured: { ...page.featured, title: e.target.value } })} placeholder="CTA title" style={{ flex: 1 }} />
                      </div>
                      <input className="input" value={page.featured.sub} onChange={e => updatePage({ featured: { ...page.featured, sub: e.target.value } })} placeholder="Subtitle / description" />
                      <input className="input" type="url" value={page.featured.url} onChange={e => updatePage({ featured: { ...page.featured, url: e.target.value } })} placeholder="https://" />
                    </div>
                  )}
                </div>

                {/* links */}
                <div>
                  <div className="spread" style={{ marginBottom: 14 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "var(--font-head)" }}>Links <span style={{ fontSize: 12, color: "var(--tx-3)", fontWeight: 400 }}>drag to reorder</span></div>
                    <button className="btn btn-ghost btn-sm" onClick={addLink}><Icon name="plus" size={14} /> Add</button>
                  </div>
                  <DraggableLinkList
                    links={page.links}
                    onReorder={links => updatePage({ links })}
                    onToggle={toggleLink}
                    onDelete={deleteLink}
                    onEdit={id => setEditingLink(page.links.find(l => l.id === id) || null)}
                  />
                </div>

                {/* email capture toggle */}
                <GatedFeatureRow required="creator" lockedLabel="Upgrade to Creator">
                  <div className="spread" style={{ padding: "14px 16px", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--hair)" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Email capture form</div>
                      <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Collect subscriber emails on your page</div>
                    </div>
                    <div className={`toggle ${page.email_capture ? "on" : ""}`} onClick={() => hasAccess("creator") && updatePage({ email_capture: !page.email_capture })} />
                  </div>
                </GatedFeatureRow>
              </>
            )}

            {/* ── DESIGN TAB ── */}
            {tab === "design" && (
              <>
                {/* Theme selector */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, fontFamily: "var(--font-head)" }}>Theme</div>
                  <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginBottom: 14 }}>
                    {plan === "free" ? "Upgrade to Creator or Pro to unlock more themes." : plan === "creator" ? "Upgrade to Pro for premium themes." : "All themes unlocked."}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {availableThemes.map(({ theme: t, locked }) => (
                      <button
                        key={t.id}
                        onClick={() => locked ? showToast(`${TIER_LABEL[t.tier]} theme — upgrade to unlock`) : applyTheme(t)}
                        style={{
                          display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 12,
                          background: selectedTheme.id === t.id ? "var(--glass-2)" : "var(--panel)",
                          border: `1px solid ${selectedTheme.id === t.id ? "var(--blue)" : "var(--hair)"}`,
                          cursor: locked ? "default" : "pointer", width: "100%",
                          opacity: locked ? .5 : 1,
                        }}
                      >
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: `linear-gradient(140deg, ${t.accent}, ${t.bg})`, flex: "none", border: "1px solid rgba(255,255,255,.1)", boxShadow: selectedTheme.id === t.id ? `0 0 12px ${t.accent}44` : "none" }} />
                        <div style={{ textAlign: "left", flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--tx)" }}>{t.name}</div>
                          <div style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 2 }}>{t.bg.slice(0, 7)} · {t.accent}</div>
                        </div>
                        {t.tier !== "free" && (
                          <span style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: TIER_COLOR[t.tier], border: `1px solid ${TIER_COLOR[t.tier]}44`, background: `${TIER_COLOR[t.tier]}12`, padding: "2px 7px", borderRadius: 99, textTransform: "uppercase" }}>
                            {TIER_LABEL[t.tier]}
                          </span>
                        )}
                        {selectedTheme.id === t.id && !locked && <span style={{ color: "var(--blue-2)" }}><Icon name="check" size={16} /></span>}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accent color */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, fontFamily: "var(--font-head)" }}>Accent color</div>
                  <div className="row gap-2" style={{ flexWrap: "wrap" }}>
                    {["#a877ff","#3e74ff","#34e89e","#ff5db1","#ffb648","#ff5d6c","#5b8cff","#00d4aa","#c9a227"].map(c => (
                      <button key={c} onClick={() => updatePage({ theme: { ...page.theme, accent: c } })} style={{ width: 36, height: 36, borderRadius: "50%", background: c, border: `3px solid ${page.theme.accent === c ? "var(--tx)" : "transparent"}`, transition: "border-color .15s, transform .15s", cursor: "pointer" }}
                        onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.1)")}
                        onMouseLeave={e => (e.currentTarget.style.transform = "none")}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── SETTINGS TAB ── */}
            {tab === "settings" && (
              <>
                {/* SEO */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, fontFamily: "var(--font-head)" }}>Page settings</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div><label>SEO title</label><input className="input" placeholder="Your page title for search engines" /></div>
                    <div><label>SEO description</label><input className="input" placeholder="Short description for social sharing" /></div>
                  </div>
                </div>

                {/* Branding toggle */}
                <GatedFeatureRow required="creator" lockedLabel="Upgrade to Creator to remove branding">
                  <div className="spread" style={{ padding: "14px 16px", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--hair)" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Show &ldquo;Built with LinkIQ&rdquo;</div>
                      <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Display branding in footer of your public page</div>
                    </div>
                    <div className={`toggle ${page.show_branding !== false ? "on" : ""}`} onClick={() => hasAccess("creator") && updatePage({ show_branding: page.show_branding === false ? true : false })} />
                  </div>
                </GatedFeatureRow>

                {/* Custom domain */}
                <GatedFeatureRow required="pro" lockedLabel="Upgrade to Pro">
                  <div>
                    <label>Custom domain</label>
                    <div className="row gap-2" style={{ marginTop: 6 }}>
                      <input className="input" placeholder="yourname.com" style={{ flex: 1, opacity: .55 }} disabled={!hasAccess("pro")} />
                      {!hasAccess("pro") && <button className="btn btn-ghost btn-sm" onClick={() => showToast("Upgrade to Pro for custom domains")}>Upgrade</button>}
                    </div>
                  </div>
                </GatedFeatureRow>

                {/* Link scheduling */}
                <GatedFeatureRow required="creator" lockedLabel="Upgrade to Creator">
                  <div className="spread" style={{ padding: "14px 16px", background: "rgba(52,232,158,.06)", borderRadius: 12, border: "1px solid rgba(52,232,158,.2)" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Link scheduling</div>
                      <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Auto-show links for drops and launches — set per-link in the link editor</div>
                    </div>
                    <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: hasAccess("creator") ? "var(--green)" : "var(--tx-4)", border: `1px solid ${hasAccess("creator") ? "rgba(52,232,158,.3)" : "var(--hair)"}`, background: hasAccess("creator") ? "rgba(52,232,158,.1)" : "transparent", padding: "3px 8px", borderRadius: 99 }}>
                      {hasAccess("creator") ? "Enabled" : "Locked"}
                    </span>
                  </div>
                </GatedFeatureRow>

                {/* Pixel tracking */}
                <GatedFeatureRow required="pro" lockedLabel="Upgrade to Pro">
                  <div className="spread" style={{ padding: "14px 16px", background: "rgba(62,116,255,.06)", borderRadius: 12, border: "1px solid rgba(62,116,255,.2)" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Pixel tracking</div>
                      <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Meta & TikTok pixel — configure in Settings</div>
                    </div>
                    <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--tx-4)", border: "1px solid var(--hair)", padding: "3px 8px", borderRadius: 99 }}>Pro</span>
                  </div>
                </GatedFeatureRow>
              </>
            )}

            {/* ── ADVANCED TAB ── */}
            {tab === "advanced" && (
              <>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, fontFamily: "var(--font-head)" }}>Advanced features</div>
                  <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginBottom: 18 }}>Pro-only tools for optimizing conversion.</div>

                  {/* A/B Testing */}
                  <GatedFeatureRow required="pro" lockedLabel="Upgrade to Pro for A/B testing">
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>A/B Testing</div>
                      {hasAccess("pro") ? (
                        <div style={{ padding: "16px 18px", background: "var(--panel)", borderRadius: 14, border: "1px solid var(--hair)" }}>
                          <div style={{ fontSize: 13.5, color: "var(--tx-2)", marginBottom: 14 }}>Test two versions of a link or CTA to see which converts better.</div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            <div><label>Test name</label><input className="input" placeholder="e.g. CTA Button Test" /></div>
                            <div className="row gap-2">
                              <div style={{ flex: 1 }}><label>Variant A</label><input className="input" placeholder="Book a call" /></div>
                              <div style={{ flex: 1 }}><label>Variant B</label><input className="input" placeholder="Schedule time" /></div>
                            </div>
                            <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => showToast("A/B test saved — configure fully in Settings")}>
                              <Icon name="bolt" size={14} /> Create test
                            </button>
                          </div>
                          <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 10, background: "rgba(255,182,72,.08)", border: "1px solid rgba(255,182,72,.2)", fontSize: 12, color: "var(--amber)" }}>
                            Full A/B testing with analytics is configured in Settings → A/B Tests
                          </div>
                        </div>
                      ) : (
                        <div style={{ padding: "20px", background: "var(--panel)", borderRadius: 14, border: "1px solid var(--hair)", opacity: .5 }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            <div><input className="input" placeholder="Test name" disabled /></div>
                            <div className="row gap-2">
                              <input className="input" placeholder="Variant A" disabled style={{ flex: 1 }} />
                              <input className="input" placeholder="Variant B" disabled style={{ flex: 1 }} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </GatedFeatureRow>
                </div>
              </>
            )}

          </div>
        </div>

        {/* ── preview panel ── */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(62,116,255,.07), transparent)", padding: 32, gap: 24, overflowY: "auto" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "var(--tx-4)", fontFamily: "var(--font-mono)", marginBottom: 20, letterSpacing: ".14em" }}>LIVE PREVIEW</div>
            <div style={{ animation: "floaty 8s ease-in-out infinite" }}>
              <PhoneFrame width={290} glow>
                <BioPagePreview data={page} onLinkClick={t => showToast(`"${t}" clicked`)} />
              </PhoneFrame>
            </div>
            <div className="row gap-3" style={{ justifyContent: "center", marginTop: 20 }}>
              <a href={`/u/${page.username}`} target="_blank" className="btn btn-ghost btn-sm">
                <Icon name="eye" size={14} /> Open live page
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* link editor modal */}
      {editingLink && (
        <LinkEditor
          link={editingLink}
          onSave={saveLink}
          onClose={() => setEditingLink(null)}
          canSchedule={hasAccess("creator")}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
