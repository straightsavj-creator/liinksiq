"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import Sparkline from "@/components/Sparkline";
import PhoneFrame from "@/components/PhoneFrame";
import BioPagePreview from "@/components/BioPagePreview";
import { TEMPLATES } from "@/lib/templates";

/* ---- Reveal on scroll ---- */
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const timer = setTimeout(() => {
      const obs = new IntersectionObserver(
        ([e]) => { if (e.isIntersecting) { node.classList.add("in"); obs.disconnect(); } },
        { threshold: 0.08 }
      );
      obs.observe(node);
      return () => obs.disconnect();
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);
  return <div ref={ref} className="reveal">{children}</div>;
}

/* PhoneFrame and BioPagePreview imported from components */

/* ---- Landing Nav ---- */
function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <div style={{ position: "sticky", top: 0, zIndex: 50, transition: "background .3s, border-color .3s", background: scrolled ? "rgba(8,9,12,.78)" : "transparent", backdropFilter: scrolled ? "blur(16px)" : "none", borderBottom: scrolled ? "1px solid var(--hair)" : "1px solid transparent" }}>
      <div className="container" style={{ height: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Logo size={40} />
        <div className="row gap-6 lp-navlinks" style={{ fontSize: 14.5, color: "var(--tx-2)", fontWeight: 500 }}>
          {["Features","AI","Templates","Pricing","FAQ"].map(x => (
            <a key={x} href={`#${x.toLowerCase()}`} style={{ transition: "color .15s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "var(--tx)")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--tx-2)")}>{x}</a>
          ))}
        </div>
        <div className="row gap-3">
          <Link href="/login"    className="btn btn-quiet btn-sm">Log in</Link>
          <Link href="/waitlist" className="btn btn-ghost btn-sm"><span style={{ color: "var(--green)" }}>●</span> Early Access</Link>
          <Link href="/signup"   className="btn btn-primary btn-sm">Start Free <Icon name="arrow" /></Link>
        </div>
      </div>
    </div>
  );
}

/* ---- Hero ---- */
function Hero() {
  return (
    <section style={{ position: "relative", paddingTop: 76, paddingBottom: 48 }}>
      <div className="container hero-grid" style={{ display: "grid", gridTemplateColumns: "1.08fr .92fr", gap: 48, alignItems: "center" }}>
        <div>
          <Reveal>
            <div className="row gap-2" style={{ marginBottom: 24, flexWrap: "wrap" }}>
              <div className="chip" style={{ paddingRight: 6 }}>
                <span className="dot" /> <span>AI-powered link-in-bio</span>
                <span style={{ color: "var(--tx-4)" }}>·</span>
                <span className="tag-blue" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>New: weekly AI reports <Icon name="arrow" size={12} /></span>
              </div>
              <Link href="/waitlist" className="chip" style={{ textDecoration: "none", gap: 7, background: "rgba(52,232,158,.08)", border: "1px solid rgba(52,232,158,.3)", color: "var(--green)" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 6px var(--green)", flex: "none" }} />
                <span style={{ fontWeight: 600 }}>Join early access →</span>
              </Link>
            </div>
          </Reveal>
          <Reveal delay={60}>
            <h1 style={{ fontSize: "clamp(40px, 5.2vw, 66px)", lineHeight: 1.0, fontWeight: 700, letterSpacing: "-.035em" }}>
              Turn your bio link into a{" "}
              <span style={{ background: "linear-gradient(100deg, var(--blue-2), var(--green))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                smart sales page.
              </span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <p style={{ fontSize: 18.5, color: "var(--tx-2)", lineHeight: 1.55, marginTop: 22, maxWidth: 520 }}>
              LinkIQ builds beautiful, AI-optimized bio pages with links, lead capture, payments, and analytics — then tells you exactly what to change to convert more.
            </p>
          </Reveal>
          <Reveal delay={180}>
            <div className="row gap-3" style={{ marginTop: 32, flexWrap: "wrap" }}>
              <Link href="/signup" className="btn btn-primary btn-lg">Start Free <Icon name="arrow" /></Link>
              <Link href="/dashboard/builder" className="btn btn-ghost btn-lg"><Icon name="play" /> View Demo</Link>
            </div>
            <p style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 14 }}>Free forever · No card required · Set up in under 2 minutes</p>
          </Reveal>
          <Reveal delay={240}>
            <div className="row gap-4" style={{ marginTop: 34, flexWrap: "wrap" }}>
              <div style={{ display: "flex" }}>
                {([["MR","linear-gradient(140deg,#b18cff,#6d4bff)"],["JL","linear-gradient(140deg,#5b8cff,#3e74ff)"],["AK","linear-gradient(140deg,#34e89e,#1c8f63)"],["TB","linear-gradient(140deg,#ffb648,#ff7a45)"],["SD","linear-gradient(140deg,#ff5db1,#c2389a)"]] as [string,string][]).map(([i, g], idx) => (
                  <span key={idx} className="avatar" style={{ width: 34, height: 34, fontSize: 12, background: g, border: "2px solid var(--bg)", marginLeft: idx ? -10 : 0 }}>{i}</span>
                ))}
              </div>
              <div>
                <div className="row gap-2" style={{ color: "var(--amber)" }}>
                  {[0,1,2,3,4].map(s => <Icon key={s} name="star" size={14} fill="currentColor" strokeWidth={0} />)}
                  <span style={{ color: "var(--tx)", fontSize: 13.5, fontWeight: 700, marginLeft: 2 }}>4.9/5</span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Loved by <b style={{ color: "var(--tx-2)" }}>40,000+</b> creators &amp; brands</div>
              </div>
            </div>
          </Reveal>
        </div>
        {/* phone + floating cards */}
        <Reveal delay={150}>
          <div style={{ position: "relative", display: "flex", justifyContent: "center", padding: "10px 0" }}>
            <div style={{ position: "absolute", width: 340, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(62,116,255,.22), transparent 65%)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", filter: "blur(10px)" }} />
            <div style={{ animation: "floaty 7s ease-in-out infinite", position: "relative" }}>
              <PhoneFrame width={280} glow>
                <BioPagePreview data={TEMPLATES.creator} />
              </PhoneFrame>
            </div>
            {/* floating analytics chip */}
            <div className="glass hero-float" style={{ position: "absolute", top: 54, left: -34, padding: "14px 16px", borderRadius: 18, width: 172, animation: "floaty 6s ease-in-out infinite" }}>
              <div className="spread" style={{ marginBottom: 8 }}>
                <span className="eyebrow" style={{ fontSize: 9.5 }}>Clicks today</span>
                <span className="pill-delta up">↑ 34%</span>
              </div>
              <div style={{ fontFamily: "var(--font-head)", fontSize: 26, fontWeight: 700 }}>2,481</div>
              <Sparkline data={[8,10,9,14,13,18,16,22,24]} w={140} h={30} color="var(--green)" />
            </div>
            {/* floating AI chip */}
            <div className="glass hero-float" style={{ position: "absolute", bottom: 76, right: -38, padding: "14px 15px", borderRadius: 18, width: 196, animation: "floaty 7.5s ease-in-out infinite", animationDelay: ".4s" }}>
              <div className="row gap-2" style={{ marginBottom: 7 }}>
                <span style={{ width: 22, height: 22, borderRadius: 7, background: "linear-gradient(140deg,var(--blue-2),var(--blue))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><Icon name="spark" size={13} /></span>
                <span style={{ fontSize: 11.5, fontWeight: 700 }}>LinkIQ suggests</span>
              </div>
              <p style={{ fontSize: 12, color: "var(--tx-2)", lineHeight: 1.45 }}>Move your booking link to the top — it converts <span className="tag-green" style={{ fontWeight: 700 }}>2.3×</span> better.</p>
            </div>
          </div>
        </Reveal>
      </div>
      {/* trust strip */}
      <div className="container" style={{ marginTop: 44 }}>
        <Reveal>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginBottom: 30 }}>
            {([["check","Unlimited links"],["spark","AI optimized"],["globe","Custom domains"],["users","Built for creators"]] as [string,string][]).map(([ic, t]) => (
              <span key={t} className="chip" style={{ padding: "8px 14px" }}><span style={{ color: "var(--green)" }}><Icon name={ic} size={14} /></span> {t}</span>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 34, flexWrap: "wrap", justifyContent: "center", paddingTop: 26, borderTop: "1px solid var(--hair)" }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--tx-4)", letterSpacing: ".14em" }}>TRUSTED BY TEAMS AT</span>
            {["LUMEN","Volt","Studio9","NorthPeak","Cadence","Rivet"].map(b => (
              <span key={b} style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 17, color: "var(--tx-3)", letterSpacing: "-.02em", opacity: .7 }}>{b}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Section heading ---- */
function SectionHead({ eyebrow, title, sub, center }: { eyebrow: string; title: string; sub?: string; center?: boolean }) {
  return (
    <Reveal>
      <div style={{ textAlign: center ? "center" : "left", maxWidth: center ? 640 : 560, margin: center ? "0 auto" : 0 }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>{eyebrow}</div>
        <h2 style={{ fontSize: "clamp(28px, 3.4vw, 40px)", lineHeight: 1.08 }}>{title}</h2>
        {sub && <p style={{ fontSize: 17, color: "var(--tx-2)", lineHeight: 1.55, marginTop: 16 }}>{sub}</p>}
      </div>
    </Reveal>
  );
}

/* ---- Why Switch ---- */
function WhySwitch() {
  const items = [
    { ic: "card", k: "Too expensive", v: "Premium tools lock basics behind $20+/mo plans. LinkIQ starts free, forever." },
    { ic: "layers", k: "Too basic", v: "Most pages are just a list of links. Yours becomes a real storefront + lead engine." },
    { ic: "chart", k: "Weak analytics", v: "Vanity counts aren't enough. See click-through, sources, and revenue per link." },
    { ic: "flag", k: "Platform branding", v: "Stop advertising someone else's logo. Remove branding and bring your own domain." },
    { ic: "target", k: "Clicks don't convert", v: "A link in a list isn't a funnel. AI reorders and rewrites to drive real action." },
  ];
  return (
    <section style={{ padding: "90px 0" }}>
      <div className="container">
        <SectionHead eyebrow="Why creators are switching" title="The bio link grew up. Most tools didn't." sub="Five reasons people move to LinkIQ — and never look back." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18, marginTop: 42 }}>
          {items.map((it, i) => (
            <Reveal key={it.k} delay={i * 70}>
              <div className="glass lift" style={{ padding: 22, height: "100%" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--glass-2)", border: "1px solid var(--hair)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--blue-2)", marginBottom: 16 }}>
                  <Icon name={it.ic} size={19} />
                </div>
                <div style={{ fontFamily: "var(--font-head)", fontWeight: 600, fontSize: 16.5, marginBottom: 8 }}>{it.k}</div>
                <p style={{ fontSize: 13.5, color: "var(--tx-2)", lineHeight: 1.5 }}>{it.v}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- Features ---- */
const FEATURES = [
  { ic: "spark", t: "AI Bio Page Builder", d: "Describe your brand — get a finished, on-brand page in seconds.", hot: true },
  { ic: "target", t: "Smart Link Optimization", d: "AI reorders links by what's converting right now." },
  { ic: "mail", t: "Lead Capture Forms", d: "Collect emails & booking requests straight from your page." },
  { ic: "bag", t: "Mini Store + Payments", d: "Sell digital products and take tips with Stripe or PayPal." },
  { ic: "globe", t: "Custom Domains", d: "Use yourname.com — no LinkIQ branding required." },
  { ic: "qr", t: "QR Code Generator", d: "Branded QR codes for flyers, packaging, and IRL events." },
  { ic: "chart", t: "Advanced Analytics", d: "Clicks, CTR, sources, devices, countries & revenue." },
  { ic: "calendar", t: "Link Scheduling", d: "Auto-show links for drops, launches, and limited offers." },
  { ic: "eye", t: "Pixel Tracking", d: "Fire Meta & TikTok pixels to retarget every visitor." },
  { ic: "download", t: "Linktree Importer", d: "Bring your existing page over in one click." },
];
function Features() {
  return (
    <section id="features" style={{ padding: "90px 0", background: "linear-gradient(180deg, transparent, rgba(255,255,255,.015), transparent)" }}>
      <div className="container">
        <SectionHead center eyebrow="Everything in one page" title="More than links. A conversion machine." sub="Ten tools that used to need five subscriptions — now in one bio page." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))", gap: 16, marginTop: 46 }}>
          {FEATURES.map((f, i) => (
            <Reveal key={f.t} delay={(i % 5) * 50}>
              <div className="glass lift" style={{ padding: 20, height: "100%", position: "relative", overflow: "hidden" }}>
                {f.hot && <span style={{ position: "absolute", top: 14, right: 14, fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--green)", border: "1px solid rgba(52,232,158,.4)", background: "rgba(52,232,158,.1)", padding: "3px 7px", borderRadius: 99 }}>POPULAR</span>}
                <div style={{ width: 42, height: 42, borderRadius: 12, background: f.hot ? "linear-gradient(140deg,var(--blue-2),var(--blue))" : "var(--glass-2)", border: f.hot ? "none" : "1px solid var(--hair)", display: "flex", alignItems: "center", justifyContent: "center", color: f.hot ? "#fff" : "var(--blue-2)", marginBottom: 15, boxShadow: f.hot ? "0 8px 20px -8px rgba(62,116,255,.8)" : "none" }}>
                  <Icon name={f.ic} size={20} />
                </div>
                <div style={{ fontFamily: "var(--font-head)", fontWeight: 600, fontSize: 16, marginBottom: 7 }}>{f.t}</div>
                <p style={{ fontSize: 13, color: "var(--tx-2)", lineHeight: 1.5 }}>{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- AI Section ---- */
function AISection() {
  const recs = [
    { ic: "arrow", t: "Move your booking link to the top on weekends.", tag: "+2.3× bookings", g: true },
    { ic: "target", t: "Your merch link performs 34% better from Instagram.", tag: "Source insight" },
    { ic: "pencil", t: "Shorten your CTA to \"Book now\" to increase clicks.", tag: "Copy fix" },
    { ic: "bolt", t: "Promote your new offer for the next 48 hours.", tag: "Timed boost", g: true },
  ];
  return (
    <section id="ai" style={{ padding: "90px 0" }}>
      <div className="container ai-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1.05fr", gap: 54, alignItems: "center" }}>
        <div>
          <SectionHead eyebrow="AI optimization" title="An AI growth marketer, built into your page." sub="LinkIQ watches what visitors actually do, then tells you the next best move — in plain English." />
          <Reveal delay={120}>
            <div className="row gap-3" style={{ marginTop: 28 }}>
              <Link href="/dashboard/ai" className="btn btn-ghost">See it in action <Icon name="arrowUR" /></Link>
            </div>
          </Reveal>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {recs.map((r, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="glass lift" style={{ padding: 18, display: "flex", gap: 14, alignItems: "center", borderLeft: `2px solid ${r.g ? "var(--green)" : "var(--blue)"}` }}>
                <span style={{ width: 38, height: 38, flex: "none", borderRadius: 11, background: r.g ? "rgba(52,232,158,.12)" : "rgba(62,116,255,.14)", color: r.g ? "var(--green)" : "var(--blue-2)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name={r.ic} size={18} /></span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.4 }}>{r.t}</p>
                  <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: r.g ? "var(--green)" : "var(--blue-2)" }}>{r.tag}</span>
                </div>
                <button className="btn btn-ghost btn-sm" style={{ padding: "7px 13px" }}>Apply</button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- Templates Preview ---- */
function TemplatesSection() {
  const niches = ["Musician","Barber","Realtor","Fitness Coach","UGC Creator","Streamer","Local Business","Podcast Host"];
  const previews = [
    { key: "creator", niche: "UGC Creator" },
    { key: "musician", niche: "Musician" },
    { key: "barber", niche: "Service Business" },
  ];
  return (
    <section id="templates" style={{ padding: "90px 0", background: "linear-gradient(180deg, transparent, rgba(255,255,255,.015), transparent)" }}>
      <div className="container">
        <SectionHead center eyebrow="Templates" title="Start from a page built for your niche." sub="Pick a starting point, then let AI tailor every word and link to you." />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 30 }}>
          {niches.map(n => <span key={n} className="chip">{n}</span>)}
        </div>
        <div style={{ display: "flex", gap: 36, justifyContent: "center", marginTop: 52, flexWrap: "wrap", alignItems: "flex-start" }}>
          {previews.map((p, i) => (
            <Reveal key={p.key} delay={i * 90}>
              <div style={{ textAlign: "center" }}>
                <div className="lift" style={{ transition: "transform .3s" }}>
                  <PhoneFrame width={220} glow={false}>
                    <BioPagePreview data={TEMPLATES[p.key as keyof typeof TEMPLATES]} />
                  </PhoneFrame>
                </div>
                <div style={{ marginTop: 16, fontFamily: "var(--font-head)", fontWeight: 600, fontSize: 15 }}>{p.niche}</div>
                <Link href="/dashboard/builder" className="btn btn-ghost btn-sm" style={{ marginTop: 10, display: "inline-flex" }}>Use template <Icon name="arrow" /></Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- Analytics Preview ---- */
function AnalyticsPreview() {
  const bars = [42, 58, 47, 70, 64, 88, 96];
  const days = ["M","T","W","T","F","S","S"];
  const stats = [["Page views","48.2k","+18%"],["Link clicks","12.9k","+34%"],["Click-through","26.8%","+4.1pt"],["Revenue","$3,420","+22%"]] as [string,string,string][];
  return (
    <section style={{ padding: "90px 0" }}>
      <div className="container">
        <SectionHead center eyebrow="Analytics" title="Know what links actually convert." sub="Real metrics, not vanity counts. Down to the source, device, and dollar." />
        <Reveal delay={100}>
          <div className="glass" style={{ marginTop: 44, padding: 26, borderRadius: "var(--r-xl)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
              {stats.map(([k,v,d]) => (
                <div key={k} style={{ padding: "4px 0" }}>
                  <div className="eyebrow" style={{ fontSize: 10 }}>{k}</div>
                  <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 28, marginTop: 6 }}>{v}</div>
                  <div className="pill-delta up" style={{ marginTop: 2 }}>↑ {d}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 22 }}>
              <div style={{ background: "var(--panel)", borderRadius: 16, padding: 20, border: "1px solid var(--hair)" }}>
                <div className="spread" style={{ marginBottom: 18 }}>
                  <span style={{ fontWeight: 600, fontSize: 14.5 }}>Clicks this week</span>
                  <span className="chip" style={{ padding: "5px 11px" }}>Last 7 days</span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 140 }}>
                  {bars.map((b, i) => (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                      <div style={{ width: "100%", height: b + "%", borderRadius: 8, background: i === 5 ? "linear-gradient(180deg,var(--green),var(--green-dim))" : "linear-gradient(180deg,var(--blue-2),var(--blue))", boxShadow: i===5 ? "0 0 18px -4px var(--green)" : "none" }} />
                      <span style={{ fontSize: 11, color: "var(--tx-3)" }}>{days[i]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ background: "var(--panel)", borderRadius: 16, padding: 20, border: "1px solid var(--hair)" }}>
                <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 16 }}>Top sources</div>
                {([["Instagram",54,"var(--blue-2)"],["TikTok",28,"var(--green)"],["YouTube",12,"#a877ff"],["Direct",6,"var(--tx-3)"]] as [string,number,string][]).map(([s,p,c]) => (
                  <div key={s} style={{ marginBottom: 13 }}>
                    <div className="spread" style={{ fontSize: 12.5, marginBottom: 6 }}><span className="muted">{s}</span><span style={{ fontWeight: 600 }}>{p}%</span></div>
                    <div style={{ height: 6, borderRadius: 99, background: "var(--glass)" }}><div style={{ width: p + "%", height: "100%", borderRadius: 99, background: c }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Pricing ---- */
function Pricing() {
  const [annual, setAnnual] = useState(true);
  const plans = [
    { name: "Free", m: 0, y: 0, desc: "Everything you need to launch.", cta: "Start Free", lead: "Includes", feats: ["Unlimited links & clicks","6 starter themes","QR code generator","Basic analytics","Linktree importer"] },
    { name: "Creator", m: 7, y: 5, desc: "For creators growing an audience.", cta: "Start 14-day trial", pop: true, lead: "Everything in Free, plus", feats: ["Remove LinkIQ branding","AI page generator","Email & lead capture","Link scheduling","Advanced themes & fonts","Detailed analytics"] },
    { name: "Pro", m: 15, y: 12, desc: "For selling & scaling.", cta: "Go Pro", lead: "Everything in Creator, plus", feats: ["Custom domain","A/B testing","Meta & TikTok pixels","Digital product sales","AI weekly reports","Priority support"] },
  ];
  return (
    <section id="pricing" style={{ padding: "96px 0" }}>
      <div className="container">
        <SectionHead center eyebrow="Pricing" title="Start free. Upgrade when it pays for itself." sub="No transaction fees on Pro. Cancel anytime." />
        <Reveal>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}>
            <div className="row" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 99, padding: 4, gap: 2 }}>
              {([["Monthly", false], ["Annual", true]] as [string, boolean][]).map(([l, v]) => (
                <button key={l} onClick={() => setAnnual(v)} style={{ padding: "9px 18px", borderRadius: 99, fontSize: 13.5, fontWeight: 600, color: annual === v ? "#fff" : "var(--tx-2)", background: annual === v ? "linear-gradient(180deg,var(--blue-2),var(--blue))" : "transparent", display: "flex", alignItems: "center", gap: 7 }}>
                  {l}{l === "Annual" && <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: annual ? "#fff" : "var(--green)", background: annual ? "rgba(255,255,255,.18)" : "rgba(52,232,158,.12)", padding: "2px 6px", borderRadius: 99 }}>−28%</span>}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
        <div className="pricing-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, marginTop: 36, alignItems: "stretch" }}>
          {plans.map((p, i) => {
            const price = annual ? p.y : p.m;
            return (
              <Reveal key={p.name} delay={i * 80}>
                <div className="glass" style={{ padding: 28, height: "100%", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden", border: p.pop ? "1px solid rgba(62,116,255,.55)" : "1px solid var(--hair)", boxShadow: p.pop ? "0 28px 64px -22px rgba(62,116,255,.55)" : "var(--sh)" }}>
                  {p.pop && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 80% at 50% 0%, rgba(62,116,255,.12), transparent 60%)", pointerEvents: "none" }} />}
                  <div className="spread" style={{ position: "relative" }}>
                    <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 19 }}>{p.name}</div>
                    {p.pop && <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "#fff", background: "linear-gradient(180deg,var(--blue-2),var(--blue))", padding: "5px 11px", borderRadius: 99 }}>POPULAR</span>}
                  </div>
                  <p style={{ fontSize: 13, color: "var(--tx-2)", marginTop: 6, position: "relative" }}>{p.desc}</p>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 20, position: "relative" }}>
                    <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 46, letterSpacing: "-.03em" }}>${price}</span>
                    <span style={{ color: "var(--tx-3)", fontSize: 14 }}>/mo</span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--tx-3)", marginTop: 4, minHeight: 17, position: "relative" }}>{annual && price > 0 ? `Billed $${price * 12}/yr · save $${(p.m - p.y) * 12}` : price === 0 ? "Free forever" : "Billed monthly"}</div>
                  <Link href="/signup" className={"btn " + (p.pop ? "btn-primary" : "btn-ghost")} style={{ marginTop: 20, width: "100%", position: "relative", justifyContent: "center" }}>{p.cta}</Link>
                  <div style={{ height: 1, background: "var(--hair)", margin: "24px 0 18px", position: "relative" }} />
                  <div className="mono" style={{ fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--tx-3)", marginBottom: 14, position: "relative" }}>{p.lead}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 13, position: "relative" }}>
                    {p.feats.map(f => (
                      <div key={f} className="row gap-3" style={{ fontSize: 13.5, alignItems: "flex-start" }}>
                        <span style={{ color: "var(--green)", flex: "none", marginTop: 1 }}><Icon name="check" size={15} /></span> {f}
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---- FAQ ---- */
function FAQ() {
  const qs: [string, string][] = [
    ["Is LinkIQ free?", "Yes — the Free plan is free forever with unlimited links, a QR code, and basic analytics. You only upgrade when you want AI, branding removal, or a store."],
    ["Can I import my Linktree?", "One click. Paste your existing URL and LinkIQ pulls your links, then suggests a smarter order automatically."],
    ["Can I use my own domain?", "On Pro you can connect yourname.com with a guided setup — no LinkIQ branding anywhere."],
    ["Can I sell products?", "Yes. Add digital products, take tips, and connect Stripe or PayPal. Buyers check out without leaving your page."],
    ["Can I collect emails?", "Add a lead-capture form to any page. Leads flow into your Leads dashboard with the source link attached."],
    ["Does LinkIQ take transaction fees?", "No transaction fees on Pro. Free and Creator plans carry a small platform fee on sales."],
    ["Can I remove branding?", "Yes — branding removal is included on Creator and Pro."],
  ];
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" style={{ padding: "90px 0" }}>
      <div className="container" style={{ maxWidth: 760 }}>
        <SectionHead center eyebrow="FAQ" title="Questions, answered." />
        <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 12 }}>
          {qs.map(([q, a], i) => (
            <Reveal key={i} delay={i * 40}>
              <div className="glass" style={{ padding: "4px 22px", cursor: "pointer" }} onClick={() => setOpen(open === i ? -1 : i)}>
                <div className="spread" style={{ padding: "18px 0" }}>
                  <span style={{ fontWeight: 600, fontSize: 16, fontFamily: "var(--font-head)" }}>{q}</span>
                  <span style={{ color: "var(--blue-2)", transition: "transform .25s", transform: open === i ? "rotate(180deg)" : "none", display: "block" }}><Icon name="chevD" size={18} /></span>
                </div>
                <div style={{ display: "grid", gridTemplateRows: open === i ? "1fr" : "0fr", transition: "grid-template-rows .3s" }}>
                  <div style={{ overflow: "hidden" }}>
                    <p style={{ fontSize: 14.5, color: "var(--tx-2)", lineHeight: 1.6, paddingBottom: 18 }}>{a}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- Final CTA ---- */
function FinalCTA() {
  return (
    <section style={{ padding: "70px 0 100px" }}>
      <div className="container">
        <Reveal>
          <div style={{ position: "relative", overflow: "hidden", borderRadius: "var(--r-2xl)", padding: "70px 40px", textAlign: "center", background: "radial-gradient(120% 140% at 50% 0%, rgba(62,116,255,.28), transparent 60%), var(--panel)", border: "1px solid var(--hair-2)" }}>
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 60% at 80% 120%, rgba(52,232,158,.14), transparent)", pointerEvents: "none" }} />
            <div style={{ position: "relative" }}>
              <h2 style={{ fontSize: "clamp(32px, 4.5vw, 52px)", lineHeight: 1.05 }}>Build your smart bio page<br/>in minutes.</h2>
              <p style={{ fontSize: 18, color: "var(--tx-2)", marginTop: 18, maxWidth: 480, margin: "18px auto 0" }}>Free to start. No card required. Your first AI-optimized page is one prompt away.</p>
              <Link href="/signup" className="btn btn-primary btn-lg" style={{ marginTop: 30, display: "inline-flex" }}>Start Free Today <Icon name="arrow" /></Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Footer ---- */
function Footer() {
  const cols: Record<string, string[]> = {
    Product: ["Features","Templates","Pricing","Analytics","Changelog"],
    Company: ["About","Blog","Careers","Press"],
    Resources: ["Help center","Importer","API","Status"],
    Legal: ["Privacy","Terms","Cookies"],
  };
  return (
    <footer style={{ borderTop: "1px solid var(--hair)", padding: "54px 0 40px" }}>
      <div className="container footer-grid" style={{ display: "grid", gridTemplateColumns: "1.5fr repeat(4, 1fr)", gap: 30 }}>
        <div>
          <Logo size={28} />
          <p style={{ fontSize: 13.5, color: "var(--tx-2)", marginTop: 16, maxWidth: 240, lineHeight: 1.5 }}>Your AI-powered link-in-bio that turns followers into customers.</p>
          <div className="chip" style={{ marginTop: 18 }}><span className="dot" /> All systems operational</div>
        </div>
        {Object.entries(cols).map(([h, items]) => (
          <div key={h}>
            <div className="eyebrow" style={{ marginBottom: 14, color: "var(--tx-3)" }}>{h}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
              {items.map(it => <a key={it} href="#" style={{ fontSize: 13.5, color: "var(--tx-2)", transition: "color .15s" }} onMouseEnter={e => (e.currentTarget.style.color = "var(--tx)")} onMouseLeave={e => (e.currentTarget.style.color = "var(--tx-2)")}>{it}</a>)}
            </div>
          </div>
        ))}
      </div>
      <div className="container" style={{ marginTop: 40, paddingTop: 22, borderTop: "1px solid var(--hair)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <span style={{ fontSize: 12.5, color: "var(--tx-3)" }}>© 2026 LinkIQ, Inc. All rights reserved.</span>
        <span className="mono" style={{ fontSize: 12, color: "var(--tx-4)" }}>Made for creators who sell.</span>
      </div>
    </footer>
  );
}

/* ---- Page ---- */
export default function LandingPage() {
  return (
    <>
      <div className="bg-aura" />
      <div style={{ position: "relative", zIndex: 1 }}>
        <LandingNav />
        <Hero />
        <WhySwitch />
        <Features />
        <AISection />
        <TemplatesSection />
        <AnalyticsPreview />
        <Pricing />
        <FAQ />
        <FinalCTA />
        <Footer />
      </div>
    </>
  );
}
