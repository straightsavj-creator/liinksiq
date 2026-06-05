"use client";
import React from "react";
import Link from "next/link";
import Icon from "./Icon";
import { usePlan } from "@/context/PlanContext";
import type { Plan } from "@/lib/stripe";

const PLAN_LABEL: Record<Plan, string> = { free: "Free", creator: "Creator", pro: "Pro" };
const PLAN_COLOR: Record<Plan, string> = {
  free: "var(--tx-3)",
  creator: "var(--blue-2)",
  pro: "var(--green)",
};
const PLAN_GRADIENT: Record<Plan, string> = {
  free: "var(--glass)",
  creator: "linear-gradient(135deg, rgba(62,116,255,.18), rgba(62,116,255,.06))",
  pro: "linear-gradient(135deg, rgba(52,232,158,.18), rgba(62,116,255,.08))",
};

/* ---- Plan badge pill ---- */
export function PlanBadge({ plan }: { plan: Plan }) {
  return (
    <span style={{
      fontSize: 10, fontFamily: "var(--font-mono)", fontWeight: 700,
      color: PLAN_COLOR[plan],
      background: plan === "pro" ? "rgba(52,232,158,.12)" : plan === "creator" ? "rgba(62,116,255,.12)" : "var(--glass)",
      border: `1px solid ${PLAN_COLOR[plan]}44`,
      padding: "2px 7px", borderRadius: 99, letterSpacing: ".06em",
      textTransform: "uppercase",
    }}>
      {PLAN_LABEL[plan]}
    </span>
  );
}

/* ---- Lock icon for inline feature locks ---- */
export function FeatureLock({ required, label }: { required: Plan; label?: string }) {
  const { hasAccess } = usePlan();
  if (hasAccess(required)) return null;
  return (
    <Link href="/pricing" style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 99, background: PLAN_GRADIENT[required], border: `1px solid ${PLAN_COLOR[required]}33`, fontSize: 11.5, fontWeight: 600, color: PLAN_COLOR[required], textDecoration: "none", whiteSpace: "nowrap", transition: "opacity .15s" }}
      onMouseEnter={e => (e.currentTarget.style.opacity = ".8")}
      onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
    >
      <Icon name="bolt" size={12} />
      {label ?? `${PLAN_LABEL[required]} feature`}
    </Link>
  );
}

/* ---- Inline feature row that shows a lock overlay ---- */
export function GatedFeatureRow({ required, children, lockedLabel }: {
  required: Plan;
  children: React.ReactNode;
  lockedLabel?: string;
}) {
  const { hasAccess, loading } = usePlan();
  if (loading) return <>{children}</>;
  if (hasAccess(required)) return <>{children}</>;

  return (
    <div style={{ position: "relative" }}>
      <div style={{ opacity: .35, pointerEvents: "none", userSelect: "none" }}>{children}</div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Link href="/pricing" style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 99, background: PLAN_GRADIENT[required], border: `1px solid ${PLAN_COLOR[required]}44`, fontSize: 12.5, fontWeight: 700, color: PLAN_COLOR[required], textDecoration: "none", backdropFilter: "blur(4px)" }}>
          <Icon name="bolt" size={14} />
          {lockedLabel ?? `Upgrade to ${PLAN_LABEL[required]}`}
        </Link>
      </div>
    </div>
  );
}

/* ---- Full page gate — wraps an entire page ---- */
interface PageGateProps {
  required: Plan;
  feature: string;
  description: string;
  bullets?: string[];
  children: React.ReactNode;
}

export function PageGate({ required, feature, description, bullets, children }: PageGateProps) {
  const { hasAccess, loading } = usePlan();

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300 }}>
        <div className="row gap-2" style={{ color: "var(--tx-3)" }}>
          {[0,1,2].map(d => (
            <span key={d} style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--blue-2)", animation: "pulseGlow 1.2s ease-in-out infinite", animationDelay: `${d*.2}s`, display: "inline-block" }} />
          ))}
        </div>
      </div>
    );
  }

  if (hasAccess(required)) return <>{children}</>;

  return (
    <div style={{ maxWidth: 560, margin: "60px auto 0", textAlign: "center", padding: "0 24px" }}>
      {/* icon */}
      <div style={{ width: 64, height: 64, borderRadius: 20, background: PLAN_GRADIENT[required], border: `1px solid ${PLAN_COLOR[required]}33`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", color: PLAN_COLOR[required] }}>
        <Icon name="bolt" size={28} />
      </div>

      {/* badge + title */}
      <div className="row gap-2" style={{ justifyContent: "center", marginBottom: 12 }}>
        <PlanBadge plan={required} />
        <span style={{ fontSize: 13, color: "var(--tx-3)" }}>feature</span>
      </div>
      <h2 style={{ fontSize: 26, marginBottom: 12 }}>{feature}</h2>
      <p style={{ fontSize: 16, color: "var(--tx-2)", lineHeight: 1.6, marginBottom: 24 }}>{description}</p>

      {/* bullets */}
      {bullets && (
        <div style={{ display: "inline-flex", flexDirection: "column", gap: 10, textAlign: "left", marginBottom: 32 }}>
          {bullets.map(b => (
            <div key={b} className="row gap-3" style={{ fontSize: 14.5 }}>
              <span style={{ color: PLAN_COLOR[required], flex: "none" }}><Icon name="check" size={16} /></span>
              {b}
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      <div className="row gap-3" style={{ justifyContent: "center" }}>
        <Link href="/pricing" className="btn btn-primary">
          Upgrade to {PLAN_LABEL[required]} <Icon name="arrow" />
        </Link>
        <Link href="/dashboard" className="btn btn-ghost">Back to dashboard</Link>
      </div>

      {/* social proof */}
      <p style={{ fontSize: 12.5, color: "var(--tx-4)", marginTop: 24 }}>
        No contracts · Cancel anytime · Upgrade takes seconds
      </p>
    </div>
  );
}

/* ---- Soft banner — sits at top of a page, doesn't block ---- */
export function UpgradeBanner({ required, message, cta = "Upgrade" }: {
  required: Plan;
  message: string;
  cta?: string;
}) {
  const { hasAccess, loading } = usePlan();
  const [dismissed, setDismissed] = React.useState(false);
  if (loading || hasAccess(required) || dismissed) return null;

  return (
    <div style={{ marginBottom: 20, padding: "12px 18px", borderRadius: 12, background: PLAN_GRADIENT[required], border: `1px solid ${PLAN_COLOR[required]}33`, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <span style={{ color: PLAN_COLOR[required] }}><Icon name="bolt" size={16} /></span>
      <span style={{ flex: 1, fontSize: 14, color: "var(--tx-2)", lineHeight: 1.4 }}>{message}</span>
      <div className="row gap-2">
        <Link href="/pricing" style={{ fontSize: 13.5, fontWeight: 700, color: PLAN_COLOR[required], textDecoration: "none", padding: "5px 12px", borderRadius: 99, background: `${PLAN_COLOR[required]}18`, border: `1px solid ${PLAN_COLOR[required]}33`, transition: "opacity .15s" }}>
          {cta} →
        </Link>
        <button onClick={() => setDismissed(true)} style={{ color: "var(--tx-4)", padding: "5px 8px" }}>
          <Icon name="x" size={14} />
        </button>
      </div>
    </div>
  );
}
