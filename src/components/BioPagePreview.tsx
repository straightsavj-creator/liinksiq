"use client";
import React, { useState } from "react";
import type { BioPageData } from "@/lib/types";
import { SOCIAL_PATHS } from "@/lib/templates";
import Icon from "./Icon";

interface Props {
  data: BioPageData;
  onLinkClick?: (title: string) => void;
  /** Override branding visibility. If undefined, falls back to data.show_branding */
  showBranding?: boolean;
}

export default function BioPagePreview({ data, onLinkClick, showBranding }: Props) {
  // Resolve branding: explicit prop > page field > default true
  const displayBranding = showBranding !== undefined ? showBranding : (data.show_branding !== false);
  const t = data.theme;
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState("");

  return (
    <div style={{ minHeight: "100%", background: t.bg, color: t.text, fontFamily: "Manrope, sans-serif", paddingBottom: 30 }}>
      {/* cover wash */}
      <div style={{ height: 124, background: `radial-gradient(130% 130% at 50% -10%, ${t.accent}66, transparent 72%)`, position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(115deg, rgba(255,255,255,.03) 0 14px, transparent 14px 28px)", opacity: .5 }} />
      </div>

      <div style={{ padding: "0 18px", marginTop: -46, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", position: "relative" }}>
        {/* avatar */}
        <div style={{
          width: 86, height: 86, borderRadius: "50%",
          background: t.avatar,
          border: `3px solid ${t.bg}`,
          boxShadow: `0 0 0 2px ${t.accent}, 0 10px 30px -8px ${t.accent}99`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 30,
        }}>
          {data.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}
        </div>

        {/* name + verified */}
        <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 21, marginTop: 12, display: "flex", gap: 6, alignItems: "center" }}>
          {data.name}
          <span style={{ width: 16, height: 16, borderRadius: "50%", background: t.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={t.bg} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
        </div>
        <div style={{ fontSize: 12.5, opacity: .6, marginTop: 3, fontFamily: "Space Mono, monospace" }}>{data.handle}</div>

        {/* stats row */}
        {data.stats.length > 0 && (
          <div style={{ display: "flex", gap: 0, marginTop: 14, width: "100%", justifyContent: "center" }}>
            {data.stats.map(([n, l], i) => (
              <div key={i} style={{ flex: "0 0 auto", padding: "0 16px", borderLeft: i ? "1px solid rgba(255,255,255,.1)" : "none", textAlign: "center" }}>
                <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 16 }}>{n}</div>
                <div style={{ fontSize: 10, opacity: .55, marginTop: 1 }}>{l}</div>
              </div>
            ))}
          </div>
        )}

        {/* bio */}
        <p style={{ fontSize: 13.5, lineHeight: 1.5, opacity: .82, marginTop: 14, maxWidth: 256 }}>{data.bio}</p>

        {/* social icons */}
        {data.socials.length > 0 && (
          <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
            {data.socials.map((s, i) => (
              <a key={i} href={s.url} style={{ width: 34, height: 34, borderRadius: 11, background: t.card, border: `1px solid ${t.accent}33`, display: "flex", alignItems: "center", justifyContent: "center", color: t.text, opacity: .9, textDecoration: "none", transition: "transform .15s" }}
                onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.15)")}
                onMouseLeave={e => (e.currentTarget.style.transform = "none")}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d={SOCIAL_PATHS[s.platform] ?? SOCIAL_PATHS.globe} />
                </svg>
              </a>
            ))}
          </div>
        )}

        {/* featured CTA */}
        {data.featured_enabled !== false && <button
          onClick={() => onLinkClick?.(data.featured.title)}
          style={{ width: "100%", marginTop: 20, padding: "15px 16px", borderRadius: 16, background: `linear-gradient(180deg, ${t.accent}, ${t.accent}cc)`, color: t.bg, textAlign: "left", display: "flex", alignItems: "center", gap: 12, boxShadow: `0 12px 30px -10px ${t.accent}aa`, border: "none", cursor: "pointer" }}
        >
          <span style={{ fontSize: 18, flex: "none" }}>{data.featured.emoji}</span>
          <span style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14.5, fontFamily: "Space Grotesk, sans-serif" }}>{data.featured.title}</div>
            <div style={{ fontSize: 11.5, opacity: .7 }}>{data.featured.sub}</div>
          </span>
          <Icon name="arrow" size={18} />
        </button>}

        {/* link buttons */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 11, marginTop: 12 }}>
          {data.links.filter(l => l.active).map((l) => (
            <button
              key={l.id}
              onClick={() => onLinkClick?.(l.title)}
              style={{ width: "100%", padding: "13px 14px", borderRadius: 15, background: t.card, border: "1px solid rgba(255,255,255,.1)", color: t.text, textAlign: "left", display: "flex", alignItems: "center", gap: 12, position: "relative", transition: "transform .15s, border-color .15s", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = t.accent + "88"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,.1)"; }}
            >
              <span style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(255,255,255,.06)", display: "flex", alignItems: "center", justifyContent: "center", color: t.accent, flex: "none" }}>
                <Icon name={l.icon} size={16} />
              </span>
              <span style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{l.title}</div>
                {l.sub && <div style={{ fontSize: 11, opacity: .55, marginTop: 2 }}>{l.sub}</div>}
              </span>
              {l.hot && (
                <span style={{ fontSize: 9.5, fontFamily: "Space Mono, monospace", color: t.accent2, padding: "3px 7px", borderRadius: 99, border: `1px solid ${t.accent2}44`, background: `${t.accent2}14` }}>
                  POPULAR
                </span>
              )}
            </button>
          ))}
        </div>

        {/* product card */}
        {data.product && (
          <div style={{ width: "100%", marginTop: 14, padding: 12, borderRadius: 16, background: t.card, border: "1px solid rgba(255,255,255,.1)", display: "flex", gap: 12, textAlign: "left" }}>
            <div style={{ width: 64, height: 64, borderRadius: 12, flex: "none", background: "repeating-linear-gradient(135deg, rgba(255,255,255,.04) 0 10px, rgba(255,255,255,.02) 10px 20px)", border: "1px dashed rgba(255,255,255,.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "Space Mono, monospace", fontSize: 9, color: "rgba(255,255,255,.3)", textTransform: "uppercase", textAlign: "center" }}>img</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: 9, fontFamily: "Space Mono, monospace", color: t.accent2, padding: "2px 6px", borderRadius: 99, background: `${t.accent2}14`, border: `1px solid ${t.accent2}44` }}>{data.product.tag}</span>
              <div style={{ fontWeight: 700, fontSize: 13.5, fontFamily: "Space Grotesk, sans-serif", marginTop: 5 }}>{data.product.title}</div>
              <div style={{ fontSize: 11, opacity: .6, marginTop: 2 }}>{data.product.sub}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 7 }}>
                <span style={{ fontWeight: 700, fontSize: 15, color: t.accent }}>{data.product.price}</span>
                <button onClick={() => onLinkClick?.(data.product!.title)} style={{ fontSize: 11.5, fontWeight: 700, padding: "6px 12px", borderRadius: 99, background: t.accent, color: t.bg, border: "none", cursor: "pointer" }}>Buy</button>
              </div>
            </div>
          </div>
        )}

        {/* email capture */}
        {data.email_capture && (
          <div style={{ width: "100%", marginTop: 14, padding: 14, borderRadius: 16, background: t.card, border: "1px solid rgba(255,255,255,.1)", textAlign: "left" }}>
            <div style={{ fontWeight: 700, fontSize: 13, fontFamily: "Space Grotesk, sans-serif" }}>Get updates first</div>
            <div style={{ fontSize: 11, opacity: .6, marginTop: 2, marginBottom: 10 }}>No spam. Unsubscribe anytime.</div>
            {submitted ? (
              <div style={{ fontSize: 12.5, color: t.accent2, display: "flex", alignItems: "center", gap: 7 }}>
                <Icon name="check" size={15} /> You&apos;re on the list!
              </div>
            ) : (
              <div style={{ display: "flex", gap: 7 }}>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  style={{ flex: 1, minWidth: 0, padding: "9px 11px", borderRadius: 10, background: "rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.12)", color: t.text, fontSize: 12, outline: "none", fontFamily: "Manrope, sans-serif" }}
                />
                <button
                  onClick={() => { if (email) setSubmitted(true); }}
                  style={{ padding: "9px 13px", borderRadius: 10, background: t.accent, color: t.bg, fontWeight: 700, fontSize: 12, border: "none", cursor: "pointer", whiteSpace: "nowrap" }}
                >
                  Join
                </button>
              </div>
            )}
          </div>
        )}

        {/* footer branding — only shown for Free plan or when branding is enabled */}
        {displayBranding && (
          <div style={{ marginTop: 22, fontSize: 10.5, opacity: .4, fontFamily: "Space Mono, monospace", display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 12, height: 12, borderRadius: 4, background: "linear-gradient(150deg,#5b8cff,#3e74ff)", display: "inline-block" }} />
            Built with LinkIQ
          </div>
        )}
      </div>
    </div>
  );
}
