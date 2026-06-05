"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";

/* ─── Social share ──────────────────────────────────────── */
function shareOnTwitter(position: number) {
  const text = encodeURIComponent(
    `I just joined the LinkIQ early access list (#${position}) — the AI-powered link-in-bio that actually converts. Join me 👇`
  );
  const url = encodeURIComponent("https://liinksiq.com/waitlist");
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
}

/* ─── Animated counter ───────────────────────────────────── */
function Counter({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    const steps = 40;
    const step  = target / steps;
    let cur = 0;
    const iv = setInterval(() => {
      cur += step;
      if (cur >= target) { setVal(target); clearInterval(iv); }
      else setVal(Math.round(cur));
    }, 18);
    return () => clearInterval(iv);
  }, [target]);
  return <span>{val.toLocaleString()}</span>;
}

/* ─── Floating particle ──────────────────────────────────── */
function Particle({ x, y, size, delay, color }: { x: number; y: number; size: number; delay: number; color: string }) {
  return (
    <div style={{
      position: "absolute", left: `${x}%`, top: `${y}%`,
      width: size, height: size, borderRadius: "50%",
      background: color, opacity: 0.18, filter: "blur(1px)",
      animation: `floaty ${5 + delay}s ease-in-out infinite`,
      animationDelay: `${delay}s`,
    }} />
  );
}

/* ─── Main page ─────────────────────────────────────────── */
export default function WaitlistPage() {
  const [name,      setName]      = useState("");
  const [email,     setEmail]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error,     setError]     = useState("");
  const [position,  setPosition]  = useState(0);
  const [count,     setCount]     = useState(1247); // optimistic seed
  const emailRef = useRef<HTMLInputElement>(null);

  // Fetch current waitlist count on mount
  useEffect(() => {
    fetch("/api/waitlist")
      .then(r => r.json())
      .then(d => { if (d.count > 0) setCount(d.count); })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) { emailRef.current?.focus(); return; }
    setLoading(true);
    try {
      const res  = await fetch("/api/waitlist", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name, email, referrer: document.referrer || null }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); }
      else {
        setPosition(data.count ?? count + 1);
        setCount(data.count ?? count + 1);
        setSubmitted(true);
      }
    } catch {
      setError("Network error — please try again.");
    }
    setLoading(false);
  };

  const PARTICLES = [
    { x: 8,  y: 20, size: 6,  delay: 0,   color: "var(--blue-2)" },
    { x: 92, y: 15, size: 4,  delay: 1.2, color: "var(--green)" },
    { x: 15, y: 75, size: 8,  delay: 2.1, color: "#a877ff" },
    { x: 85, y: 80, size: 5,  delay: 0.7, color: "var(--blue-2)" },
    { x: 50, y: 8,  size: 4,  delay: 1.8, color: "#34e89e" },
    { x: 4,  y: 50, size: 3,  delay: 2.8, color: "var(--green)" },
    { x: 96, y: 55, size: 6,  delay: 0.4, color: "#a877ff" },
  ];

  const BENEFITS = [
    { icon: "bolt",   title: "Free during beta",       desc: "Full access to all features — no credit card." },
    { icon: "star",   title: "Founder pricing locked",  desc: "Early members keep their rate forever." },
    { icon: "spark",  title: "Shape the roadmap",       desc: "Direct line to the team. Your feedback ships." },
    { icon: "target", title: "Priority onboarding",     desc: "Personal setup help when your spot opens." },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--tx)", fontFamily: "var(--font-body)", position: "relative", overflow: "hidden" }}>

      {/* Background glows */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-15%", left: "50%", transform: "translateX(-50%)", width: 900, height: 600, background: "radial-gradient(ellipse, rgba(62,116,255,.14) 0%, transparent 70%)", filter: "blur(40px)" }} />
        <div style={{ position: "absolute", bottom: "0", right: "-10%", width: 600, height: 500, background: "radial-gradient(ellipse, rgba(168,119,255,.10) 0%, transparent 70%)", filter: "blur(50px)" }} />
        <div style={{ position: "absolute", bottom: "10%", left: "-5%", width: 500, height: 400, background: "radial-gradient(ellipse, rgba(52,232,158,.08) 0%, transparent 70%)", filter: "blur(40px)" }} />
        {PARTICLES.map((p, i) => <Particle key={i} {...p} />)}
      </div>

      {/* Nav */}
      <nav style={{ position: "relative", zIndex: 10, height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 clamp(20px, 5vw, 48px)", borderBottom: "1px solid var(--hair)" }}>
        <Logo size={56} href="/" />
        <div className="row gap-3">
          <Link href="/login"  className="btn btn-quiet btn-sm">Log in</Link>
          <Link href="/signup" className="btn btn-ghost btn-sm">Sign up free</Link>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "clamp(48px, 8vw, 96px) clamp(20px, 5vw, 48px) 80px" }}>

        {/* Badge */}
        <div className="chip" style={{ marginBottom: 28, gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 8px var(--green)" }} />
          <span style={{ fontWeight: 600 }}>Early Access — Limited spots available</span>
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: "clamp(36px, 6vw, 72px)", fontWeight: 700, lineHeight: 1.02, letterSpacing: "-.035em", textAlign: "center", maxWidth: 800, marginBottom: 20 }}>
          Be the first to build{" "}
          <span style={{ background: "linear-gradient(100deg, var(--blue-2), #a877ff, var(--green))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
            smarter bio pages.
          </span>
        </h1>

        <p style={{ fontSize: "clamp(16px, 2vw, 20px)", color: "var(--tx-2)", lineHeight: 1.6, textAlign: "center", maxWidth: 540, marginBottom: 40 }}>
          LinkIQ is the AI-powered link-in-bio that captures leads, tracks analytics, and tells you exactly what to change to convert more. Join the waitlist for early access.
        </p>

        {/* Social proof counter */}
        <div className="row gap-3" style={{ marginBottom: 36 }}>
          <div style={{ display: "flex" }}>
            {(["#b18cff","#5b8cff","#34e89e","#ffb648","#ff5db1"] as string[]).map((bg, i) => (
              <div key={i} className="avatar" style={{ width: 30, height: 30, fontSize: 10, background: `linear-gradient(140deg, ${bg}, ${bg}99)`, border: "2px solid var(--bg)", marginLeft: i ? -8 : 0, zIndex: 5 - i }}>
                {["MR","JL","AK","TB","SD"][i]}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 14, color: "var(--tx-2)" }}>
            <span style={{ fontWeight: 700, color: "var(--tx)" }}><Counter target={count} />+</span> creators already waiting
          </div>
        </div>

        {/* Form or success */}
        {!submitted ? (
          <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 480 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "28px 28px 24px", background: "var(--panel)", border: "1px solid var(--hair-2)", borderRadius: 20, boxShadow: "0 24px 64px -16px rgba(62,116,255,.18)" }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-2)", display: "block", marginBottom: 6 }}>Your name <span style={{ color: "var(--tx-4)", fontWeight: 400 }}>(optional)</span></label>
                <input
                  className="input"
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Maya Rivera"
                  autoComplete="name"
                  suppressHydrationWarning
                  style={{ width: "100%", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-2)", display: "block", marginBottom: 6 }}>Email address</label>
                <input
                  ref={emailRef}
                  className="input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  required
                  autoComplete="email"
                  autoFocus
                  suppressHydrationWarning
                  style={{ width: "100%", boxSizing: "border-box" }}
                />
              </div>
              {error && (
                <div style={{ fontSize: 13, color: "var(--red)", padding: "8px 12px", borderRadius: 8, background: "rgba(255,93,108,.08)", border: "1px solid rgba(255,93,108,.2)" }}>
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: "100%", justifyContent: "center", marginTop: 4, height: 50, fontSize: 16, letterSpacing: "-.01em" }}
              >
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spinSlow .7s linear infinite", display: "inline-block" }} />
                    Saving your spot…
                  </span>
                ) : (
                  <>Get early access <Icon name="arrow" /></>
                )}
              </button>
              <p style={{ fontSize: 12, color: "var(--tx-4)", textAlign: "center", marginTop: 2 }}>
                No spam. No credit card. Unsubscribe anytime.
              </p>
            </div>
          </form>
        ) : (
          /* ── Success state ── */
          <div style={{ width: "100%", maxWidth: 480, padding: "32px 28px", background: "var(--panel)", border: "1px solid var(--hair-2)", borderRadius: 20, boxShadow: "0 24px 64px -16px rgba(52,232,158,.18)", textAlign: "center" }}>
            {/* Check animation */}
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(52,232,158,.15)", border: "2px solid rgba(52,232,158,.4)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "var(--green)" }}>
              <Icon name="check" size={30} />
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 10 }}>You&apos;re on the list! 🎉</h2>
            <p style={{ fontSize: 15, color: "var(--tx-2)", lineHeight: 1.6, marginBottom: 8 }}>
              We&apos;ll email <strong style={{ color: "var(--tx)" }}>{email}</strong> when your spot opens.
            </p>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 99, background: "rgba(52,232,158,.1)", border: "1px solid rgba(52,232,158,.3)", marginBottom: 24 }}>
              <span style={{ fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--tx-3)" }}>Your position</span>
              <span style={{ fontWeight: 700, fontSize: 16, fontFamily: "var(--font-head)", color: "var(--green)" }}>#{position}</span>
            </div>

            <div style={{ borderTop: "1px solid var(--hair)", paddingTop: 20 }}>
              <p style={{ fontSize: 13.5, color: "var(--tx-3)", marginBottom: 14 }}>Share with friends to move up the list ↑</p>
              <div className="row gap-3" style={{ justifyContent: "center" }}>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => shareOnTwitter(position)}
                  style={{ display: "inline-flex", gap: 8 }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.259 5.631 5.905-5.631zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  Share on X
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => { navigator.clipboard?.writeText(`https://liinksiq.com/waitlist`); }}
                  style={{ display: "inline-flex", gap: 8 }}
                >
                  <Icon name="copy" size={14} /> Copy link
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Benefits grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 16, marginTop: 64, width: "100%", maxWidth: 880 }}>
          {BENEFITS.map(b => (
            <div key={b.title} className="glass" style={{ padding: "22px 20px", borderRadius: 16 }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: "rgba(62,116,255,.15)", border: "1px solid rgba(62,116,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--blue-2)", marginBottom: 14 }}>
                <Icon name={b.icon} size={18} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 6 }}>{b.title}</div>
              <div style={{ fontSize: 13, color: "var(--tx-3)", lineHeight: 1.5 }}>{b.desc}</div>
            </div>
          ))}
        </div>

        {/* Feature preview */}
        <div style={{ marginTop: 64, textAlign: "center", maxWidth: 680, width: "100%" }}>
          <div className="eyebrow" style={{ marginBottom: 16 }}>What you&apos;re getting access to</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              ["AI bio & CTA generator", "Write your bio in 10 seconds, optimized for conversions."],
              ["Email lead capture",      "Turn bio page visitors into subscribers automatically."],
              ["Real-time analytics",     "See what links convert, where traffic comes from, and more."],
              ["Link scheduling",         "Auto-show links for product drops and time-sensitive campaigns."],
              ["Custom domain",           "links.yourbrand.com — no generic URL."],
              ["Digital product sales",   "Sell presets, PDFs, and templates directly from your bio page."],
            ].map(([title, desc]) => (
              <div key={title} className="row gap-4" style={{ padding: "14px 18px", background: "var(--panel)", border: "1px solid var(--hair)", borderRadius: 12, textAlign: "left" }}>
                <span style={{ color: "var(--green)", flex: "none" }}><Icon name="check" size={16} /></span>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{title}</span>
                  <span style={{ fontSize: 13, color: "var(--tx-3)", marginLeft: 8 }}>{desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA (repeat) */}
        {!submitted && (
          <div style={{ marginTop: 56, textAlign: "center" }}>
            <p style={{ fontSize: 16, color: "var(--tx-2)", marginBottom: 20 }}>Don&apos;t miss your spot — spots are limited for the beta.</p>
            <button className="btn btn-primary btn-lg" onClick={() => { emailRef.current?.scrollIntoView({ behavior: "smooth" }); emailRef.current?.focus(); }}>
              Reserve my spot <Icon name="arrow" />
            </button>
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: 72, display: "flex", alignItems: "center", gap: 20, fontSize: 13, color: "var(--tx-4)", flexWrap: "wrap", justifyContent: "center" }}>
          <Logo size={40} />
          <span>·</span>
          <Link href="/" style={{ color: "var(--tx-4)", textDecoration: "none" }}>Home</Link>
          <Link href="/pricing" style={{ color: "var(--tx-4)", textDecoration: "none" }}>Pricing</Link>
          <Link href="/login"   style={{ color: "var(--tx-4)", textDecoration: "none" }}>Log in</Link>
          <span>·</span>
          <span>© 2025 LiinksIQ</span>
        </div>
      </main>
    </div>
  );
}
