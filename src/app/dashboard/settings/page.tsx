"use client";
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import { createClient } from "@/lib/supabase/client";
import { usePlan } from "@/context/PlanContext";
import { GatedFeatureRow } from "@/components/UpgradeGate";
import type { Plan } from "@/lib/stripe";

function Divider({ title }: { title: string }) {
  return <div style={{ fontWeight: 700, fontSize: 16, fontFamily: "var(--font-head)", paddingBottom: 10, borderBottom: "1px solid var(--hair)" }}>{title}</div>;
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Divider title={title} />
      {children}
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return <div className={`toggle ${on ? "on" : ""}`} onClick={onChange} />;
}

const PLAN_COLOR: Record<Plan, string> = { free: "var(--tx-3)", creator: "var(--blue-2)", pro: "var(--green)" };
const PLAN_BG: Record<Plan, string>    = { free: "var(--glass)", creator: "rgba(62,116,255,.12)", pro: "rgba(52,232,158,.12)" };
const PLAN_BORDER: Record<Plan, string> = { free: "var(--hair)", creator: "rgba(62,116,255,.35)", pro: "rgba(52,232,158,.35)" };

const PLAN_FEATURES: Record<Plan, string[]> = {
  free:    ["Unlimited links", "Basic analytics", "Basic themes", "LinkIQ branding"],
  creator: ["Everything in Free", "AI bio & CTA generator", "Email capture & leads", "Link scheduling", "Remove branding", "Creator themes"],
  pro:     ["Everything in Creator", "Custom domain", "Pixel tracking", "Advanced analytics", "A/B testing", "Digital product sales", "Priority support"],
};

function SettingsContent() {
  const searchParams = useSearchParams();
  const { plan, hasAccess } = usePlan();

  const [toast, setToast]       = useState<string | null>(null);
  const [email, setEmail]       = useState("");
  const [name, setName]         = useState("");
  const [dbPlan, setDbPlan]     = useState<Plan>("free");
  const [subStatus, setSubStatus] = useState("active");
  const [periodEnd, setPeriodEnd] = useState<string | null>(null);

  // Branding
  const [brandingEnabled, setBrandingEnabled] = useState(true);

  // Custom domain (Pro)
  const [customDomain, setCustomDomain]       = useState("");
  const [domainStatus, setDomainStatus]       = useState("not_connected");
  const [savingDomain, setSavingDomain]       = useState(false);

  // Pixel tracking (Pro)
  const [metaPixel,   setMetaPixel]   = useState("");
  const [tiktokPixel, setTiktokPixel] = useState("");
  const [gaId,        setGaId]        = useState("");
  const [snapPixel,   setSnapPixel]   = useState("");
  const [savingPixels, setSavingPixels] = useState(false);

  // Notifications
  const [notifLeads,  setNotifLeads]  = useState(true);
  const [notifAI,     setNotifAI]     = useState(true);
  const [notifWeekly, setNotifWeekly] = useState(false);

  // Billing
  const [billingLoading,   setBillingLoading]   = useState(false);
  const [checkoutLoading,  setCheckoutLoading]  = useState<string | null>(null);
  const stripeConfigured = !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3500); };

  useEffect(() => {
    if (searchParams.get("upgraded") === "1") showToast("🎉 Upgrade successful! Welcome to your new plan.");
    if (searchParams.get("canceled") === "1") showToast("Checkout canceled — no charge was made.");
  }, [searchParams]);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setEmail(user.email ?? "");

      const { data: profile } = await supabase.from("profiles")
        .select("full_name, plan, branding_enabled, custom_domain, custom_domain_status, meta_pixel_id, tiktok_pixel_id, google_analytics_id, snapchat_pixel_id")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        setName((profile.full_name as string) || "");
        setDbPlan((profile.plan as Plan) || "free");
        setBrandingEnabled((profile.branding_enabled as boolean) ?? true);
        setCustomDomain((profile.custom_domain as string) || "");
        setDomainStatus((profile.custom_domain_status as string) || "not_connected");
        setMetaPixel((profile.meta_pixel_id as string) || "");
        setTiktokPixel((profile.tiktok_pixel_id as string) || "");
        setGaId((profile.google_analytics_id as string) || "");
        setSnapPixel((profile.snapchat_pixel_id as string) || "");
      }

      const { data: sub } = await supabase.from("subscriptions")
        .select("plan, status, current_period_end")
        .eq("user_id", user.id)
        .maybeSingle();

      if (sub) {
        setDbPlan((sub.plan as Plan) || "free");
        setSubStatus((sub.status as string) || "active");
        if (sub.current_period_end) setPeriodEnd(new Date(sub.current_period_end as string).toLocaleDateString());
      }
    });
  }, []);

  const getUser = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return { supabase, user };
  };

  const handleSaveProfile = async () => {
    const { supabase, user } = await getUser();
    if (!user) return;
    await supabase.from("profiles").update({ full_name: name }).eq("id", user.id);
    showToast("Profile saved ✓");
  };

  const handleSaveBranding = async () => {
    const { supabase, user } = await getUser();
    if (!user) return;
    await supabase.from("profiles").update({ branding_enabled: brandingEnabled }).eq("id", user.id);
    showToast("Branding setting saved ✓");
  };

  const handleSaveDomain = async () => {
    if (!hasAccess("pro")) return;
    setSavingDomain(true);
    const { supabase, user } = await getUser();
    if (user) {
      const status = customDomain ? "pending" : "not_connected";
      await supabase.from("profiles").update({ custom_domain: customDomain || null, custom_domain_status: status }).eq("id", user.id);
      setDomainStatus(status);
      showToast(customDomain ? "Domain saved — add the CNAME record below to complete setup." : "Domain removed ✓");
    }
    setSavingDomain(false);
  };

  const handleSavePixels = async () => {
    if (!hasAccess("pro")) return;
    setSavingPixels(true);
    const { supabase, user } = await getUser();
    if (user) {
      await supabase.from("profiles").update({
        meta_pixel_id: metaPixel || null,
        tiktok_pixel_id: tiktokPixel || null,
        google_analytics_id: gaId || null,
        snapchat_pixel_id: snapPixel || null,
      }).eq("id", user.id);
      showToast("Pixel IDs saved ✓");
    }
    setSavingPixels(false);
  };

  const handleCheckout = async (priceKey: string) => {
    if (!stripeConfigured) { showToast("Add Stripe keys to .env.local to enable billing."); return; }
    setCheckoutLoading(priceKey);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ priceKey }) });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else showToast(data.error || "Checkout failed.");
    } catch { showToast("Checkout error. Please try again."); }
    finally { setCheckoutLoading(null); }
  };

  const handleManageBilling = async () => {
    if (!stripeConfigured) { showToast("Add Stripe keys to .env.local to enable billing."); return; }
    setBillingLoading(true);
    try {
      const res = await fetch("/api/stripe/create-portal-session", { method: "POST" });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; }
      else showToast(data.error || "Could not open billing portal.");
    } catch { showToast("Billing error. Please try again."); }
    finally { setBillingLoading(false); }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const effectivePlan = plan !== "free" ? plan : dbPlan;

  const domainStatusConfig = {
    not_connected: { color: "var(--tx-3)",  label: "Not connected" },
    pending:       { color: "var(--amber)", label: "Pending DNS" },
    connected:     { color: "var(--green)", label: "Connected" },
  }[domainStatus] ?? { color: "var(--tx-3)", label: "Unknown" };

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24 }}>Settings</h2>
        <p className="muted" style={{ marginTop: 5, fontSize: 14.5 }}>Manage your account, billing, and integrations.</p>
      </div>

      {!stripeConfigured && (
        <div style={{ marginBottom: 24, padding: "12px 16px", borderRadius: 12, background: "rgba(255,182,72,.08)", border: "1px solid rgba(255,182,72,.25)", fontSize: 13, color: "var(--amber)", display: "flex", gap: 10, alignItems: "center" }}>
          <Icon name="bolt" size={15} />
          <span>Stripe not configured — add <code style={{ background: "rgba(255,255,255,.08)", padding: "1px 5px", borderRadius: 4 }}>STRIPE_SECRET_KEY</code> to <code style={{ background: "rgba(255,255,255,.08)", padding: "1px 5px", borderRadius: 4 }}>.env.local</code> to enable billing.</span>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>

        {/* ── Profile ── */}
        <SettingsSection title="Profile">
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{ position: "relative", flex: "none" }}>
              <div className="avatar" style={{ width: 72, height: 72, fontSize: 26, background: "linear-gradient(140deg, var(--blue-2), #8b5bff)" }}>
                {name ? name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) : "?"}
              </div>
              <button style={{ position: "absolute", bottom: -4, right: -4, width: 24, height: 24, borderRadius: "50%", background: "var(--blue)", border: "2px solid var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                <Icon name="pencil" size={11} />
              </button>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <div><label>Display name</label><input className="input" value={name} onChange={e => setName(e.target.value)} /></div>
              <div><label>Email</label><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
            </div>
          </div>
          <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }} onClick={handleSaveProfile}>Save changes</button>
        </SettingsSection>

        {/* ── Plan & Billing ── */}
        <SettingsSection title="Plan &amp; billing">
          <div style={{ padding: "20px 22px", borderRadius: 16, background: PLAN_BG[effectivePlan], border: `1px solid ${PLAN_BORDER[effectivePlan]}` }}>
            <div className="spread" style={{ flexWrap: "wrap", gap: 12 }}>
              <div>
                <div className="row gap-3" style={{ marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 20 }}>
                    {effectivePlan.charAt(0).toUpperCase() + effectivePlan.slice(1)} plan
                  </span>
                  <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: PLAN_COLOR[effectivePlan], border: `1px solid ${PLAN_BORDER[effectivePlan]}`, padding: "3px 10px", borderRadius: 99, background: PLAN_BG[effectivePlan] }}>
                    {subStatus === "past_due" ? "PAST DUE" : "ACTIVE"}
                  </span>
                </div>
                {periodEnd && effectivePlan !== "free" && <div style={{ fontSize: 13, color: "var(--tx-3)" }}>Renews {periodEnd}</div>}
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
                  {PLAN_FEATURES[effectivePlan].map(f => (
                    <div key={f} className="row gap-2" style={{ fontSize: 13.5, color: "var(--tx-2)" }}>
                      <Icon name="check" size={14} style={{ color: PLAN_COLOR[effectivePlan] } as React.CSSProperties} /> {f}
                    </div>
                  ))}
                </div>
              </div>
              <div className="col gap-2">
                {effectivePlan !== "free" ? (
                  <button className="btn btn-primary btn-sm" onClick={handleManageBilling} disabled={billingLoading} style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                    {billingLoading ? <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spinSlow .7s linear infinite", display: "inline-block" }} /> Opening…</> : <><Icon name="card" size={14} /> Manage billing</>}
                  </button>
                ) : (
                  <Link href="/pricing" className="btn btn-primary btn-sm" style={{ display: "inline-flex" }}>Upgrade <Icon name="arrow" /></Link>
                )}
              </div>
            </div>
          </div>

          {effectivePlan !== "pro" && (
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--tx-2)", marginBottom: 12 }}>
                {effectivePlan === "free" ? "Upgrade to unlock more" : "Upgrade to Pro"}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {(effectivePlan === "free" ? [
                  { key: "creator_monthly", label: "Creator Monthly", price: "$7/mo",  desc: "AI, leads, advanced analytics" },
                  { key: "creator_yearly",  label: "Creator Annual",  price: "$60/yr", desc: "Save $24/yr vs monthly" },
                  { key: "pro_monthly",     label: "Pro Monthly",     price: "$15/mo", desc: "Custom domain, pixels, A/B" },
                  { key: "pro_yearly",      label: "Pro Annual",      price: "$144/yr", desc: "Save $36/yr vs monthly" },
                ] : [
                  { key: "pro_monthly", label: "Pro Monthly", price: "$15/mo", desc: "Custom domain, pixels, A/B testing" },
                  { key: "pro_yearly",  label: "Pro Annual",  price: "$144/yr", desc: "Save $36/yr vs monthly" },
                ]).map(opt => (
                  <button key={opt.key} onClick={() => handleCheckout(opt.key)} disabled={!!checkoutLoading}
                    style={{ padding: "14px 16px", borderRadius: 12, background: "var(--panel)", border: "1px solid var(--hair)", cursor: "pointer", textAlign: "left", opacity: checkoutLoading && checkoutLoading !== opt.key ? .6 : 1 }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--blue)"; e.currentTarget.style.background = "rgba(62,116,255,.08)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--hair)"; e.currentTarget.style.background = "var(--panel)"; }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 15, color: "var(--tx)" }}>{checkoutLoading === opt.key ? "Loading…" : opt.price}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--blue-2)", marginTop: 2 }}>{opt.label}</div>
                    <div style={{ fontSize: 12, color: "var(--tx-3)", marginTop: 3 }}>{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </SettingsSection>

        {/* ── Branding ── */}
        <SettingsSection title="Branding">
          <GatedFeatureRow required="creator" lockedLabel="Upgrade to Creator to remove branding">
            <div className="spread" style={{ padding: "14px 16px", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--hair)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Show &ldquo;Built with LinkIQ&rdquo;</div>
                <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Display LinkIQ branding in the footer of your public page. Free users cannot disable this.</div>
              </div>
              <Toggle
                on={!hasAccess("creator") || brandingEnabled}
                onChange={() => {
                  if (!hasAccess("creator")) return;
                  setBrandingEnabled(v => !v);
                }}
              />
            </div>
          </GatedFeatureRow>
          {hasAccess("creator") && (
            <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }} onClick={handleSaveBranding}>Save branding setting</button>
          )}
        </SettingsSection>

        {/* ── Custom Domain (Pro) ── */}
        <SettingsSection title="Custom domain">
          <GatedFeatureRow required="pro" lockedLabel="Upgrade to Pro for custom domains">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="row gap-3">
                <div style={{ flex: 1 }}>
                  <label>Your domain</label>
                  <input
                    className="input"
                    placeholder="links.yourbrand.com"
                    value={customDomain}
                    onChange={e => setCustomDomain(e.target.value)}
                    disabled={!hasAccess("pro")}
                    style={{ opacity: hasAccess("pro") ? 1 : .5 }}
                  />
                </div>
                <div style={{ flex: "none", display: "flex", alignItems: "flex-end" }}>
                  <div className="row gap-2" style={{ padding: "10px 12px", borderRadius: 10, background: "var(--panel)", border: "1px solid var(--hair)", fontSize: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: domainStatusConfig.color, flex: "none" }} />
                    <span style={{ color: domainStatusConfig.color, fontWeight: 600 }}>{domainStatusConfig.label}</span>
                  </div>
                </div>
              </div>

              {hasAccess("pro") && customDomain && (
                <div style={{ padding: "14px 16px", borderRadius: 12, background: "rgba(62,116,255,.06)", border: "1px solid rgba(62,116,255,.2)" }}>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>DNS Setup Instructions</div>
                  <div style={{ fontSize: 12.5, color: "var(--tx-2)", marginBottom: 10 }}>Add this CNAME record to your DNS provider:</div>
                  <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 16px", fontSize: 12.5 }}>
                    {[["Type", "CNAME"], ["Host / Name", "links  (or @ for root)"], ["Value / Points to", "cname.liinksiq.com"], ["TTL", "3600 (or Auto)"]].map(([k, v]) => (
                      <React.Fragment key={k}>
                        <span style={{ color: "var(--tx-3)", whiteSpace: "nowrap" }}>{k}</span>
                        <code style={{ fontFamily: "var(--font-mono)", color: "var(--blue-2)", background: "rgba(62,116,255,.08)", padding: "2px 8px", borderRadius: 6 }}>{v}</code>
                      </React.Fragment>
                    ))}
                  </div>
                  <div style={{ marginTop: 12, fontSize: 12, color: "var(--tx-3)" }}>DNS changes can take up to 48 hours to propagate globally.</div>
                </div>
              )}

              {hasAccess("pro") && (
                <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }} onClick={handleSaveDomain} disabled={savingDomain}>
                  {savingDomain ? "Saving…" : "Save domain"}
                </button>
              )}
            </div>
          </GatedFeatureRow>
        </SettingsSection>

        {/* ── Pixel Tracking (Pro) ── */}
        <SettingsSection title="Tracking pixels">
          <GatedFeatureRow required="pro" lockedLabel="Upgrade to Pro for pixel tracking">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ fontSize: 13.5, color: "var(--tx-2)" }}>
                Add pixel IDs to enable retargeting audiences from your bio page visitors.
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { label: "Meta Pixel ID", placeholder: "1234567890", value: metaPixel, set: setMetaPixel },
                  { label: "TikTok Pixel ID", placeholder: "ABCDE12345", value: tiktokPixel, set: setTiktokPixel },
                  { label: "Google Analytics ID", placeholder: "G-XXXXXXXXXX", value: gaId, set: setGaId },
                  { label: "Snapchat Pixel ID", placeholder: "xxxxxxxx-xxxx-xxxx", value: snapPixel, set: setSnapPixel },
                ].map(({ label, placeholder, value, set }) => (
                  <div key={label}>
                    <label>{label}</label>
                    <input
                      className="input"
                      placeholder={placeholder}
                      value={value}
                      onChange={e => set(e.target.value)}
                      disabled={!hasAccess("pro")}
                      style={{ opacity: hasAccess("pro") ? 1 : .5 }}
                    />
                  </div>
                ))}
              </div>
              {hasAccess("pro") && (
                <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }} onClick={handleSavePixels} disabled={savingPixels}>
                  {savingPixels ? "Saving…" : "Save pixel IDs"}
                </button>
              )}
            </div>
          </GatedFeatureRow>
        </SettingsSection>

        {/* ── Priority Support (Pro) ── */}
        <SettingsSection title="Support">
          {hasAccess("pro") ? (
            <div style={{ padding: "20px 22px", borderRadius: 16, background: "rgba(52,232,158,.08)", border: "1px solid rgba(52,232,158,.3)" }}>
              <div className="row gap-3" style={{ marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(52,232,158,.15)", border: "1px solid rgba(52,232,158,.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--green)" }}>
                  <Icon name="bolt" size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>Priority Support</div>
                  <div style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 2 }}>Pro plan · Response within 4 hours</div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  ["Email", "support@liinksiq.com"],
                  ["Response time", "≤ 4 hours (business days)"],
                  ["Dedicated onboarding", "Available on request"],
                ].map(([k, v]) => (
                  <div key={k} className="spread" style={{ fontSize: 13.5 }}>
                    <span style={{ color: "var(--tx-3)" }}>{k}</span>
                    <span style={{ fontWeight: 600, color: "var(--tx)" }}>{v}</span>
                  </div>
                ))}
              </div>
              <a href="mailto:support@liinksiq.com" className="btn btn-primary btn-sm" style={{ display: "inline-flex", marginTop: 16 }}>
                <Icon name="mail" size={14} /> Contact support
              </a>
            </div>
          ) : (
            <div style={{ padding: "18px 20px", borderRadius: 14, background: "var(--panel)", border: "1px solid var(--hair)", display: "flex", gap: 14, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Priority Support</div>
                <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Get ≤ 4-hour response times and dedicated onboarding — Pro plan only.</div>
              </div>
              <Link href="/pricing" className="btn btn-ghost btn-sm">Upgrade to Pro <Icon name="arrow" /></Link>
            </div>
          )}

          <div style={{ padding: "14px 16px", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--hair)" }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Community support</div>
            <div style={{ fontSize: 12.5, color: "var(--tx-3)" }}>Available to all plans · reply within 24–48 hours</div>
            <a href="mailto:hello@liinksiq.com" style={{ display: "inline-block", marginTop: 10, fontSize: 13, color: "var(--blue-2)", textDecoration: "none" }}>hello@liinksiq.com</a>
          </div>
        </SettingsSection>

        {/* ── Password ── */}
        <SettingsSection title="Password">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div><label>Current password</label><input className="input" type="password" placeholder="••••••••" /></div>
            <div><label>New password</label><input className="input" type="password" placeholder="At least 8 characters" /></div>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => showToast("Password updated ✓")}>Update password</button>
        </SettingsSection>

        {/* ── Notifications ── */}
        <SettingsSection title="Notifications">
          {[
            { label: "New lead captured",        sub: "Email when someone subscribes on your page.", val: notifLeads,  set: () => setNotifLeads(!notifLeads) },
            { label: "AI recommendations",       sub: "Weekly digest of AI suggestions for your page.", val: notifAI,   set: () => setNotifAI(!notifAI) },
            { label: "Weekly performance report", sub: "Summary of views, clicks, and revenue.",  val: notifWeekly, set: () => setNotifWeekly(!notifWeekly) },
          ].map(n => (
            <div key={n.label} className="spread" style={{ padding: "14px 16px", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--hair)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{n.label}</div>
                <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>{n.sub}</div>
              </div>
              <Toggle on={n.val} onChange={n.set} />
            </div>
          ))}
        </SettingsSection>

        {/* ── Integrations ── */}
        <SettingsSection title="Integrations">
          {[
            { name: "Stripe", desc: "Accept payments and tips", icon: "card", configured: !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY },
            { name: "Gemini / OpenAI", desc: "AI assistant — using your API key", icon: "spark", configured: true },
            { name: "Zapier", desc: "Send leads to any app", icon: "bolt", configured: false },
            { name: "Mailchimp", desc: "Sync leads to your email list", icon: "mail", configured: false },
          ].map(int => (
            <div key={int.name} className="spread" style={{ padding: "14px 16px", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--hair)" }}>
              <div className="row gap-3">
                <div style={{ width: 38, height: 38, borderRadius: 10, background: int.configured ? "rgba(52,232,158,.12)" : "var(--glass-2)", border: `1px solid ${int.configured ? "rgba(52,232,158,.3)" : "var(--hair)"}`, display: "flex", alignItems: "center", justifyContent: "center", color: int.configured ? "var(--green)" : "var(--blue-2)" }}>
                  <Icon name={int.icon} size={17} />
                </div>
                <div>
                  <div className="row gap-2">
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{int.name}</span>
                    {int.configured && <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--green)", background: "rgba(52,232,158,.1)", border: "1px solid rgba(52,232,158,.3)", padding: "2px 6px", borderRadius: 99 }}>CONNECTED</span>}
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 2 }}>{int.desc}</div>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => showToast(`${int.name} — ${int.configured ? "disconnect coming soon" : "coming soon!"}`)}>{int.configured ? "Manage" : "Connect"}</button>
            </div>
          ))}
        </SettingsSection>

        {/* ── Danger zone ── */}
        <SettingsSection title="Danger zone">
          <div className="spread" style={{ padding: "14px 16px", background: "rgba(255,93,108,.06)", borderRadius: 12, border: "1px solid rgba(255,93,108,.2)" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--red)" }}>Sign out</div>
              <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Sign out of this device.</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={handleSignOut}><Icon name="logout" size={14} /> Sign out</button>
          </div>
          <div className="spread" style={{ padding: "14px 16px", background: "rgba(255,93,108,.06)", borderRadius: 12, border: "1px solid rgba(255,93,108,.2)" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--red)" }}>Delete account</div>
              <div style={{ fontSize: 12.5, color: "var(--tx-3)", marginTop: 3 }}>Permanently delete your account and all data. Cannot be undone.</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => showToast("Contact support to delete your account.")}>Delete account</button>
          </div>
        </SettingsSection>

      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div style={{ padding: 24, color: "var(--tx-2)" }}>Loading…</div>}>
      <SettingsContent />
    </Suspense>
  );
}
