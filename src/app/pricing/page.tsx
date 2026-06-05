"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";

const STRIPE_CONFIGURED = !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

const PLANS = [
  {
    name: "Free", m: 0, y: 0, desc: "Everything you need to launch.",
    cta: "Start Free", lead: "Includes",
    priceKey: null,
    feats: ["Unlimited links & clicks","6 starter themes","QR code generator","Basic analytics","Linktree importer"],
  },
  {
    name: "Creator", m: 7, y: 5, desc: "For creators growing an audience.",
    cta: "Start 14-day trial", pop: true, lead: "Everything in Free, plus",
    priceKey: { monthly: "creator_monthly", yearly: "creator_yearly" },
    feats: ["Remove LinkIQ branding","AI page generator","Email & lead capture","Link scheduling","Advanced themes & fonts","Detailed analytics"],
  },
  {
    name: "Pro", m: 15, y: 12, desc: "For selling & scaling.",
    cta: "Go Pro", lead: "Everything in Creator, plus",
    priceKey: { monthly: "pro_monthly", yearly: "pro_yearly" },
    feats: ["Custom domain","A/B testing","Meta & TikTok pixels","Digital product sales","AI weekly reports","Priority support"],
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [annual, setAnnual] = useState(true);
  const [loading, setLoading] = useState<string | null>(null);

  const handleCheckout = async (priceKey: string) => {
    if (!STRIPE_CONFIGURED) {
      // Not logged in yet — send to signup first
      router.push("/signup");
      return;
    }
    setLoading(priceKey);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceKey }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else if (data.error?.includes("Not authenticated")) router.push("/signup");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      <div className="bg-aura" />
      {/* nav */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, borderBottom: "1px solid var(--hair)", background: "rgba(8,9,12,.8)", backdropFilter: "blur(16px)" }}>
        <div className="container" style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Logo size={56} />
          <div className="row gap-3">
            <Link href="/login" className="btn btn-quiet btn-sm">Log in</Link>
            <Link href="/signup" className="btn btn-primary btn-sm">Start Free <Icon name="arrow" /></Link>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 1, padding: "70px 0 100px" }}>
        <div className="container" style={{ maxWidth: 1100 }}>
          {/* heading */}
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>Pricing</div>
            <h1 style={{ fontSize: "clamp(32px, 4.5vw, 52px)", lineHeight: 1.05 }}>Start free. Upgrade when it pays for itself.</h1>
            <p style={{ fontSize: 17, color: "var(--tx-2)", marginTop: 16, maxWidth: 500, margin: "16px auto 0" }}>No transaction fees on Pro. Cancel anytime.</p>
          </div>

          {/* billing toggle */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 40 }}>
            <div className="row" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 99, padding: 4, gap: 2 }}>
              {([["Monthly", false], ["Annual", true]] as [string, boolean][]).map(([l, v]) => (
                <button key={l} onClick={() => setAnnual(v)} style={{ padding: "9px 20px", borderRadius: 99, fontSize: 14, fontWeight: 600, color: annual === v ? "#fff" : "var(--tx-2)", background: annual === v ? "linear-gradient(180deg,var(--blue-2),var(--blue))" : "transparent", display: "flex", alignItems: "center", gap: 7 }}>
                  {l}{l === "Annual" && <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: annual ? "#fff" : "var(--green)", background: annual ? "rgba(255,255,255,.18)" : "rgba(52,232,158,.12)", padding: "2px 8px", borderRadius: 99 }}>−28%</span>}
                </button>
              ))}
            </div>
          </div>

          {/* plans */}
          <div className="pricing-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {PLANS.map((p) => {
              const price = annual ? p.y : p.m;
              return (
                <div key={p.name} className="glass" style={{ padding: 30, display: "flex", flexDirection: "column", position: "relative", overflow: "hidden", border: p.pop ? "1px solid rgba(62,116,255,.55)" : "1px solid var(--hair)", boxShadow: p.pop ? "0 28px 64px -22px rgba(62,116,255,.55)" : "var(--sh)" }}>
                  {p.pop && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 80% at 50% 0%, rgba(62,116,255,.12), transparent 60%)", pointerEvents: "none" }} />}
                  <div className="spread" style={{ position: "relative" }}>
                    <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 20 }}>{p.name}</div>
                    {p.pop && <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "#fff", background: "linear-gradient(180deg,var(--blue-2),var(--blue))", padding: "5px 11px", borderRadius: 99 }}>POPULAR</span>}
                  </div>
                  <p style={{ fontSize: 13.5, color: "var(--tx-2)", marginTop: 6, position: "relative" }}>{p.desc}</p>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 22, position: "relative" }}>
                    <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 50, letterSpacing: "-.03em" }}>${price}</span>
                    <span style={{ color: "var(--tx-3)", fontSize: 15 }}>/mo</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 5, minHeight: 18, position: "relative" }}>
                    {annual && price > 0 ? `Billed $${price * 12}/yr · save $${(p.m - p.y) * 12}` : price === 0 ? "Free forever" : "Billed monthly"}
                  </div>
                  {p.priceKey ? (
                    <button
                      className={"btn " + (p.pop ? "btn-primary" : "btn-ghost")}
                      style={{ marginTop: 22, width: "100%", justifyContent: "center", position: "relative" }}
                      onClick={() => handleCheckout(annual ? p.priceKey!.yearly : p.priceKey!.monthly)}
                      disabled={!!loading}
                    >
                      {loading === (annual ? p.priceKey.yearly : p.priceKey.monthly) ? "Loading…" : p.cta}
                    </button>
                  ) : (
                    <Link href="/signup" className={"btn " + (p.pop ? "btn-primary" : "btn-ghost")} style={{ marginTop: 22, justifyContent: "center", display: "flex", position: "relative" }}>{p.cta}</Link>
                  )}
                  <div style={{ height: 1, background: "var(--hair)", margin: "24px 0 18px", position: "relative" }} />
                  <div className="mono" style={{ fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--tx-3)", marginBottom: 16, position: "relative" }}>{p.lead}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14, position: "relative" }}>
                    {p.feats.map(f => (
                      <div key={f} className="row gap-3" style={{ fontSize: 14, alignItems: "flex-start" }}>
                        <span style={{ color: "var(--green)", flex: "none", marginTop: 1 }}><Icon name="check" size={15} /></span>{f}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* FAQ */}
          <div style={{ marginTop: 70, textAlign: "center" }}>
            <p style={{ color: "var(--tx-2)", fontSize: 16 }}>Have questions? <a href="/#faq" style={{ color: "var(--blue-2)", fontWeight: 600 }}>Read the FAQ</a> or <a href="mailto:hello@linkiq.co" style={{ color: "var(--blue-2)", fontWeight: 600 }}>contact us</a>.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
