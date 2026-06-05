"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import { createClient } from "@/lib/supabase/client";
import { PlanProvider, usePlan } from "@/context/PlanContext";
import { PlanBadge } from "@/components/UpgradeGate";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "home", href: "/dashboard" },
  { id: "builder", label: "Bio Page Builder", icon: "pencil", href: "/dashboard/builder" },
  { id: "analytics", label: "Analytics", icon: "chart", href: "/dashboard/analytics" },
  { id: "leads", label: "Leads", icon: "users", href: "/dashboard/leads" },
  { id: "ai", label: "AI Assistant", icon: "spark", href: "/dashboard/ai", badge: "AI" },
  { id: "settings", label: "Settings", icon: "gear", href: "/dashboard/settings" },
];

function Sidebar() {
  const path = usePathname();
  const { plan } = usePlan();

  return (
    <aside
      className="app-sidebar"
      style={{
        width: 244,
        flex: "none",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid var(--hair)",
        background: "var(--bg-2)",
        padding: "18px 14px",
        overflowY: "auto",
      }}
    >
      <div style={{ padding: "4px 8px 18px" }} className="sidebar-logo">
        <Logo size={56} href="/dashboard" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {NAV.map((it) => {
          const active = it.href === "/dashboard" ? path === "/dashboard" : path.startsWith(it.href);
          return (
            <Link
              key={it.id}
              href={it.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: "10px 12px",
                borderRadius: 12,
                fontSize: 14.5,
                fontWeight: 500,
                textAlign: "left",
                position: "relative",
                color: active ? "var(--tx)" : "var(--tx-2)",
                background: active ? "var(--glass-2)" : "transparent",
                border: active ? "1px solid var(--hair)" : "1px solid transparent",
                transition: "background .15s, color .15s",
                textDecoration: "none",
              }}
            >
              {active && (
                <span
                  style={{
                    position: "absolute",
                    left: -13,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 3,
                    height: 20,
                    borderRadius: 99,
                    background: "var(--blue-2)",
                    boxShadow: "0 0 10px var(--blue)",
                  }}
                />
              )}
              <span style={{ color: active ? "var(--blue-2)" : "inherit" }}>
                <Icon name={it.icon} size={19} />
              </span>
              <span style={{ flex: 1 }} className="nav-label">{it.label}</span>
              {it.badge && (
                <span
                  className="nav-label"
                  style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--green)", border: "1px solid rgba(52,232,158,.4)", background: "rgba(52,232,158,.1)", padding: "2px 6px", borderRadius: 99 }}
                >
                  {it.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      <div style={{ flex: 1 }} />
      {/* upgrade card — hidden for Pro users */}
      {plan !== "pro" && (
        <div
          className="glass upgrade-card"
          style={{
            padding: 15, marginBottom: 12,
            background: plan === "free"
              ? "linear-gradient(160deg, rgba(62,116,255,.16), rgba(52,232,158,.08))"
              : "linear-gradient(160deg, rgba(52,232,158,.16), rgba(62,116,255,.08))",
            border: plan === "free" ? "1px solid rgba(62,116,255,.3)" : "1px solid rgba(52,232,158,.3)",
          }}
        >
          <div className="row gap-2" style={{ marginBottom: 8 }}>
            <span style={{ color: plan === "free" ? "var(--blue-2)" : "var(--green)" }}><Icon name="bolt" size={16} /></span>
            <span style={{ fontSize: 13.5, fontWeight: 700, fontFamily: "var(--font-head)" }}>
              {plan === "free" ? "Go Creator" : "Go Pro"}
            </span>
          </div>
          <p style={{ fontSize: 12, color: "var(--tx-2)", lineHeight: 1.45, marginBottom: 12 }}>
            {plan === "free"
              ? "AI assistant, email leads & advanced themes."
              : "Custom domain, A/B tests & pixel tracking."}
          </p>
          <Link href="/pricing" className="btn btn-primary btn-sm" style={{ width: "100%", justifyContent: "center", display: "flex" }}>Upgrade</Link>
        </div>
      )}
      {/* bottom: view public page */}
      <Link
        href="/u/mayacreates"
        target="_blank"
        style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12, fontSize: 14.5, fontWeight: 500, color: "var(--tx-2)", border: "1px solid transparent", transition: "color .15s", textDecoration: "none" }}
      >
        <Icon name="eye" size={19} />
        <span className="nav-label">View public page</span>
      </Link>
    </aside>
  );
}

function Topbar() {
  const path = usePathname();
  const router = useRouter();
  const { plan } = usePlan();
  const [user, setUser] = useState<{ email?: string; name?: string; initials?: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const titles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/dashboard/builder": "Bio Page Builder",
    "/dashboard/analytics": "Analytics",
    "/dashboard/leads": "Leads",
    "/dashboard/ai": "AI Assistant",
    "/dashboard/settings": "Settings",
  };
  const title = titles[path] ?? "Dashboard";

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      if (u) {
        const name = u.user_metadata?.full_name || u.email?.split("@")[0] || "User";
        const initials = name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
        setUser({ email: u.email, name, initials });
      } else {
        // Fallback for dev mode (no Supabase)
        setUser({ name: "Maya Creates", email: "maya@email.com", initials: "MC" });
      }
    });
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header
      style={{
        height: 64, flex: "none", borderBottom: "1px solid var(--hair)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px", background: "rgba(8,9,12,.6)", backdropFilter: "blur(12px)",
      }}
    >
      <div className="row gap-3">
        <h3 style={{ fontSize: 18, fontWeight: 600 }}>{title}</h3>
      </div>
      <div className="row gap-3">
        <div className="row gap-2" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 99, padding: "8px 14px", width: 220 }}>
          <span style={{ color: "var(--tx-3)" }}><Icon name="search" size={16} /></span>
          <input placeholder="Search…" style={{ flex: 1, background: "none", border: "none", outline: "none", color: "var(--tx)", fontSize: 13.5 }} />
          <span className="mono" style={{ fontSize: 11, color: "var(--tx-4)", border: "1px solid var(--hair)", borderRadius: 5, padding: "1px 5px" }}>⌘K</span>
        </div>
        <Link href="/u/mayacreates" target="_blank" className="btn btn-ghost btn-sm">
          <Icon name="eye" size={15} /> View site
        </Link>
        {/* User menu */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="row gap-2"
            style={{ padding: "4px 10px 4px 4px", borderRadius: 99, background: "var(--glass)", border: "1px solid var(--hair)", cursor: "pointer" }}
          >
            <div className="avatar" style={{ width: 28, height: 28, fontSize: 11, background: "linear-gradient(140deg, var(--blue-2), #8b5bff)" }}>
              {user?.initials || "…"}
            </div>
            <span style={{ fontSize: 13.5, fontWeight: 600, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.name || ""}
            </span>
            <Icon name="chevD" size={14} style={{ color: "var(--tx-3)" } as React.CSSProperties} />
          </button>
          {menuOpen && (
            <>
              <div style={{ position: "fixed", inset: 0, zIndex: 49 }} onClick={() => setMenuOpen(false)} />
              <div className="glass" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", width: 220, borderRadius: 14, padding: "6px", zIndex: 50, boxShadow: "var(--sh-lg)" }}>
                <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--hair)", marginBottom: 4 }}>
                  <div className="row gap-2" style={{ marginBottom: 2 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name}</div>
                    <PlanBadge plan={plan} />
                  </div>
                  <div style={{ fontSize: 12, color: "var(--tx-3)", marginTop: 2 }}>{user?.email}</div>
                </div>
                {[
                  { label: "Settings", icon: "gear", href: "/dashboard/settings" },
                  { label: "View public page", icon: "eye", href: "/u/mayacreates", external: true },
                  { label: "Upgrade to Pro", icon: "bolt", href: "/pricing" },
                ].map(item => (
                  <Link key={item.label} href={item.href} target={item.external ? "_blank" : undefined}
                    onClick={() => setMenuOpen(false)}
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, color: "var(--tx-2)", fontSize: 14, fontWeight: 500, textDecoration: "none", transition: "background .12s" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--glass-2)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <Icon name={item.icon} size={15} /> {item.label}
                  </Link>
                ))}
                <div style={{ height: 1, background: "var(--hair)", margin: "4px 0" }} />
                <button
                  onClick={handleSignOut}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, color: "var(--red)", fontSize: 14, fontWeight: 500, width: "100%", transition: "background .12s" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,93,108,.08)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <Icon name="logout" size={15} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlanProvider>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--bg)" }}>
        <div className="bg-aura" />
        <Sidebar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, position: "relative", zIndex: 1 }}>
          <Topbar />
          <main style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
            {children}
          </main>
        </div>
      </div>
    </PlanProvider>
  );
}
