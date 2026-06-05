"use client";
import React, { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { TEMPLATES } from "@/lib/templates";
import { SOCIAL_PATHS } from "@/lib/templates";
import type { BioPageData } from "@/lib/types";
import Icon from "@/components/Icon";

interface Props {
  params: Promise<{ username: string }>;
}

/* ---- Analytics tracker (fire-and-forget) ---- */
async function trackEvent(payload: {
  page_id: string;
  user_id: string;
  type: "page_view" | "link_click";
  link_id?: string;
}) {
  try {
    await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch { /* silent */ }
}

/* ---- Email capture form ---- */
function EmailCapture({
  accent, bg, pageId, userId,
}: { accent: string; bg: string; pageId: string; userId: string }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading) return;
    setLoading(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page_id: pageId, user_id: userId, email, source_link: "Email capture form" }),
      });
      setDone(true);
    } catch { setDone(true); } // show success even on error
    setLoading(false);
  };

  if (done) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", fontSize: 14, color: accent, fontWeight: 600, padding: "12px 0" }}>
        <Icon name="check" size={16} /> You&apos;re on the list!
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", gap: 8 }}>
      <input
        type="email"
        required
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="you@email.com"
        style={{ flex: 1, minWidth: 0, padding: "10px 12px", borderRadius: 10, background: "rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.12)", color: "#f3f5fb", fontSize: 13.5, outline: "none", fontFamily: "Manrope, sans-serif" }}
      />
      <button type="submit" disabled={loading} style={{ padding: "10px 14px", borderRadius: 10, background: accent, color: bg, fontWeight: 700, fontSize: 13.5, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "Manrope, sans-serif", opacity: loading ? .7 : 1 }}>
        {loading ? "…" : "Join"}
      </button>
    </form>
  );
}

/* ---- Link button with click tracking ---- */
function BioLink({ title, sub, icon, hot, accent, card, text, accent2, url, onTrack }: {
  title: string; sub?: string; icon: string; hot: boolean;
  accent: string; card: string; text: string; accent2: string; url: string;
  onTrack: (t: string) => void;
}) {
  const [clicked, setClicked] = useState(false);
  return (
    <a
      href={url === "#" ? undefined : url}
      onClick={() => { onTrack(title); setClicked(true); setTimeout(() => setClicked(false), 600); }}
      style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px", borderRadius: 15, background: card, border: "1px solid rgba(255,255,255,.1)", color: text, textDecoration: "none", transition: "transform .18s, border-color .18s, background .18s", width: "100%", cursor: "pointer", transform: clicked ? "scale(0.98)" : "none" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = accent + "88"; }}
      onMouseLeave={e => { if (!clicked) e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,.1)"; }}
    >
      <span style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(255,255,255,.06)", display: "flex", alignItems: "center", justifyContent: "center", color: accent, flex: "none" }}>
        <Icon name={icon} size={16} />
      </span>
      <span style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 13.5, fontFamily: "Manrope, sans-serif" }}>{title}</div>
        {sub && <div style={{ fontSize: 11, opacity: .55, marginTop: 2 }}>{sub}</div>}
      </span>
      {hot && <span style={{ fontSize: 9.5, fontFamily: "Space Mono, monospace", color: accent2, padding: "3px 7px", borderRadius: 99, border: `1px solid ${accent2}44`, background: `${accent2}14` }}>POPULAR</span>}
      <Icon name="chevR" size={15} style={{ opacity: .4 } as React.CSSProperties} />
    </a>
  );
}

/* ---- Page component ---- */
export default function PublicBioPage({ params }: Props) {
  const { username } = use(params);

  // Resolve page from templates (Supabase lookup added when published pages exist)
  const page: BioPageData = (
    TEMPLATES[username as keyof typeof TEMPLATES] ??
    Object.values(TEMPLATES).find(t => t.username === username) ??
    TEMPLATES.creator
  );

  // IDs needed for analytics + leads (real pages have UUIDs; templates use placeholder)
  const PAGE_ID = page.id || "00000000-0000-0000-0000-000000000001";
  const USER_ID = "00000000-0000-0000-0000-000000000001";

  const t = page.theme;

  // Respect branding setting: show footer when show_branding is true/undefined
  const showBranding = page.show_branding !== false;

  // Filter links by schedule: only show links where now is within start_at..end_at window
  const now = Date.now();
  const activeLinks = page.links.filter(l => {
    if (!l.active) return false;
    if (!l.schedule_enabled) return true;
    const start = l.start_at ? new Date(l.start_at).getTime() : null;
    const end   = l.end_at   ? new Date(l.end_at).getTime()   : null;
    if (start && now < start) return false;
    if (end   && now > end)   return false;
    return true;
  });

  // Track page view on mount
  useEffect(() => {
    trackEvent({ page_id: PAGE_ID, user_id: USER_ID, type: "page_view" });
  }, [PAGE_ID, USER_ID]);

  // Track link click and fire analytics event
  const trackClick = useCallback((title: string) => {
    trackEvent({ page_id: PAGE_ID, user_id: USER_ID, type: "link_click" });
    void title;
  }, [PAGE_ID, USER_ID]);

  return (
    <div style={{ minHeight: "100vh", background: t.bg, color: t.text, fontFamily: "Manrope, sans-serif" }}>
      {/* cover gradient */}
      <div style={{ height: 140, background: `radial-gradient(130% 130% at 50% -10%, ${t.accent}66, transparent 72%)`, position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(115deg, rgba(255,255,255,.03) 0 14px, transparent 14px 28px)", opacity: .5 }} />
      </div>

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 20px 60px", marginTop: -56 }}>
        {/* avatar */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ width: 92, height: 92, borderRadius: "50%", background: t.avatar, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 32, border: `3px solid ${t.bg}`, boxShadow: `0 0 0 2px ${t.accent}, 0 12px 36px -10px ${t.accent}99` }}>
            {page.name.split(" ").map((w: string) => w[0]).slice(0,2).join("")}
          </div>

          {/* name */}
          <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 22, marginTop: 14, display: "flex", gap: 7, alignItems: "center" }}>
            {page.name}
            <span style={{ width: 17, height: 17, borderRadius: "50%", background: t.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={t.bg} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </span>
          </div>
          <div style={{ fontSize: 13, opacity: .55, marginTop: 4, fontFamily: "Space Mono, monospace" }}>{page.handle}</div>
          {page.role && <div style={{ fontSize: 13, opacity: .65, marginTop: 3, color: t.accent }}>{page.role}</div>}

          {/* stats */}
          {page.stats.length > 0 && (
            <div style={{ display: "flex", marginTop: 16 }}>
              {page.stats.map(([n, l], i) => (
                <div key={i} style={{ flex: "0 0 auto", padding: "0 18px", borderLeft: i ? "1px solid rgba(255,255,255,.1)" : "none", textAlign: "center" }}>
                  <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 17 }}>{n}</div>
                  <div style={{ fontSize: 11, opacity: .5, marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>
          )}

          {/* bio */}
          <p style={{ fontSize: 14.5, lineHeight: 1.55, opacity: .85, marginTop: 16, maxWidth: 320 }}>{page.bio}</p>

          {/* socials */}
          {page.socials.length > 0 && (
            <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
              {page.socials.map((s, i) => (
                <a key={i} href={s.url} title={s.platform} style={{ width: 38, height: 38, borderRadius: 12, background: t.card, border: `1px solid ${t.accent}33`, display: "flex", alignItems: "center", justifyContent: "center", color: t.text, opacity: .85, textDecoration: "none", transition: "transform .15s, opacity .15s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.15)"; e.currentTarget.style.opacity = "1"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.opacity = ".85"; }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d={SOCIAL_PATHS[s.platform] ?? SOCIAL_PATHS.globe} />
                  </svg>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* links */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
          {/* featured CTA — hidden when featured_enabled is false */}
          {page.featured_enabled !== false && <button
            onClick={() => trackClick(page.featured.title)}
            style={{ width: "100%", padding: "16px 18px", borderRadius: 16, background: `linear-gradient(180deg, ${t.accent}, ${t.accent}cc)`, color: t.bg, textAlign: "left", display: "flex", alignItems: "center", gap: 14, boxShadow: `0 14px 36px -12px ${t.accent}bb`, border: "none", cursor: "pointer", fontFamily: "Manrope, sans-serif", transition: "transform .18s, box-shadow .18s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 20px 44px -12px ${t.accent}cc`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = `0 14px 36px -12px ${t.accent}bb`; }}
          >
            <span style={{ fontSize: 20, flex: "none" }}>{page.featured.emoji}</span>
            <span style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15, fontFamily: "Space Grotesk, sans-serif" }}>{page.featured.title}</div>
              <div style={{ fontSize: 12, opacity: .7, marginTop: 2 }}>{page.featured.sub}</div>
            </span>
            <Icon name="arrow" size={20} />
          </button>}

          {/* regular links — respects schedule_enabled / start_at / end_at */}
          {activeLinks.map(l => (
            <BioLink
              key={l.id}
              {...l}
              accent={t.accent}
              card={t.card}
              text={t.text}
              accent2={t.accent2}
              onTrack={trackClick}
            />
          ))}
        </div>

        {/* product card */}
        {page.product && (
          <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: t.card, border: "1px solid rgba(255,255,255,.1)", display: "flex", gap: 14 }}>
            <div style={{ width: 70, height: 70, borderRadius: 12, flex: "none", background: "repeating-linear-gradient(135deg, rgba(255,255,255,.04) 0 10px, rgba(255,255,255,.02) 10px 20px)", border: "1px dashed rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "Space Mono, monospace", fontSize: 9, color: "rgba(255,255,255,.28)", textTransform: "uppercase", textAlign: "center" }}>img</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: 9.5, fontFamily: "Space Mono, monospace", color: t.accent2, padding: "2px 7px", borderRadius: 99, background: `${t.accent2}14`, border: `1px solid ${t.accent2}44` }}>{page.product.tag}</span>
              <div style={{ fontWeight: 700, fontSize: 14.5, fontFamily: "Space Grotesk, sans-serif", marginTop: 6 }}>{page.product.title}</div>
              <div style={{ fontSize: 12, opacity: .6, marginTop: 2 }}>{page.product.sub}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 16, color: t.accent }}>{page.product.price}</span>
                <button onClick={() => trackClick(page.product!.title)} style={{ fontSize: 13, fontWeight: 700, padding: "7px 16px", borderRadius: 99, background: t.accent, color: t.bg, border: "none", cursor: "pointer" }}>Buy</button>
              </div>
            </div>
          </div>
        )}

        {/* email capture */}
        {page.email_capture && (
          <div style={{ marginTop: 14, padding: 16, borderRadius: 16, background: t.card, border: "1px solid rgba(255,255,255,.1)" }}>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "Space Grotesk, sans-serif", marginBottom: 4 }}>Get updates first</div>
            <div style={{ fontSize: 12, opacity: .55, marginBottom: 12 }}>No spam. Unsubscribe anytime.</div>
            <EmailCapture accent={t.accent} bg={t.bg} pageId={PAGE_ID} userId={USER_ID} />
          </div>
        )}


        {/* powered by footer — shown for Free plan or when branding is enabled */}
        {showBranding && (
          <div style={{ marginTop: 32, display: "flex", justifyContent: "center" }}>
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(255,255,255,.25)", textDecoration: "none", transition: "color .15s" }}
              onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => (e.currentTarget.style.color = "rgba(255,255,255,.5)")}
              onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => (e.currentTarget.style.color = "rgba(255,255,255,.25)")}
            >
              <span style={{ width: 14, height: 14, borderRadius: 4, background: "linear-gradient(150deg,#5b8cff,#3e74ff)", display: "inline-block" }} />
              <span>Powered by <strong style={{ fontFamily: "Space Grotesk, sans-serif" }}>LinkIQ</strong></span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
