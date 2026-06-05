"use client";
import React, { useState, useEffect } from "react";
import Icon from "@/components/Icon";
import StatCard from "@/components/StatCard";
import SectionCard from "@/components/SectionCard";
import { createClient } from "@/lib/supabase/client";
import { GatedFeatureRow, FeatureLock } from "@/components/UpgradeGate";
import { usePlan } from "@/context/PlanContext";

/* ─── Chart components ──────────────────────────────────── */

function LineChart({ data }: { data: number[] }) {
  const w = 640, h = 200;
  const pad = { l: 8, r: 8, t: 14, b: 22 };
  const max = Math.max(...data) * 1.1 || 1;
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const pts = data.map((d, i) => [
    pad.l + (i / (data.length - 1)) * iw,
    pad.t + ih - (d / max) * ih,
  ] as [number, number]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pad.l + iw} ${pad.t + ih} L${pad.l} ${pad.t + ih} Z`;
  const labels = ["W1","W2","W3","W4","W5","W6","W7","W8","W9","W10","W11","W12"];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="lcg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--blue-2)" stopOpacity=".35" />
          <stop offset="1" stopColor="var(--blue-2)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0,.25,.5,.75,1].map(g => <line key={g} x1={pad.l} x2={w - pad.r} y1={pad.t + ih * g} y2={pad.t + ih * g} stroke="var(--hair)" strokeWidth="1" />)}
      <path d={area} fill="url(#lcg)" />
      <path d={line} fill="none" stroke="var(--blue-2)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => i === pts.length - 1 ? <circle key={i} cx={x} cy={y} r="5" fill="var(--green)" stroke="var(--bg)" strokeWidth="2" /> : null)}
      {pts.map(([x], i) => (
        <text key={`t${i}`} x={x} y={h - 4} fill="var(--tx-4)" fontSize="9.5" fontFamily="var(--font-mono)" textAnchor="middle">{labels[i]}</text>
      ))}
    </svg>
  );
}

function Donut({ segments }: { segments: [string, number, string][] }) {
  const total = segments.reduce((s, [,v]) => s + v, 0) || 1;
  let cum = 0;
  const r = 60, cx = 80, cy = 80;
  const paths = segments.map(([label, val, color]) => {
    const pct = val / total;
    const a0 = (cum / total) * Math.PI * 2 - Math.PI / 2;
    cum += val;
    const a1 = (cum / total) * Math.PI * 2 - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const large = pct > 0.5 ? 1 : 0;
    return { d: `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`, color, label, pct };
  });
  return (
    <div className="row gap-6" style={{ alignItems: "center" }}>
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx={cx} cy={cy} r={r} fill="var(--panel)" />
        {paths.map((p, i) => <path key={i} d={p.d} fill={p.color} />)}
        <circle cx={cx} cy={cy} r={r * 0.6} fill="var(--panel-2)" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {segments.map(([label, val, color]) => (
          <div key={label} className="row gap-2">
            <span style={{ width: 10, height: 10, borderRadius: 3, background: color, flex: "none" }} />
            <span style={{ fontSize: 13.5 }}>{label}</span>
            <span style={{ color: "var(--tx-2)", fontFamily: "var(--font-mono)", fontSize: 13, marginLeft: "auto" }}>{val}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────── */

export default function AnalyticsPage() {
  const { plan, hasAccess } = usePlan();
  const [range, setRange]   = useState("30d");
  const [realStats, setRealStats] = useState<{ views: number; clicks: number; ctr: number } | null>(null);
  const [leadCount, setLeadCount] = useState<number | null>(null);

  const viewData = [820,910,870,1050,990,1180,1240,1190,1380,1460,1520,1690];

  const topLinks: [string, number, string][] = [
    ["Book me for a UGC campaign", 4210, "var(--green)"],
    ["Watch my latest TikTok",     3180, "var(--blue-2)"],
    ["Content presets & LUTs",     2040, "var(--blue-2)"],
    ["Get my 2025 Media Kit",      1620, "var(--green)"],
    ["Brands I've worked with",     980, "var(--blue-2)"],
  ];
  const maxLink = topLinks[0][1];

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const days  = range === "7d" ? 7 : range === "90d" ? 90 : 30;
      const since = new Date(Date.now() - days * 86400_000).toISOString();

      const { data } = await supabase
        .from("analytics_events")
        .select("type")
        .eq("user_id", user.id)
        .gte("created_at", since);

      if (data) {
        const v = data.filter(e => e.type === "page_view").length;
        const c = data.filter(e => e.type === "link_click").length;
        setRealStats({ views: v, clicks: c, ctr: v ? Math.round((c / v) * 1000) / 10 : 0 });
      }

      if (hasAccess("creator")) {
        const { count } = await supabase
          .from("leads")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .gte("created_at", since);
        setLeadCount(count ?? 0);
      }
    });
  }, [range, hasAccess]);

  const handleExport = () => {
    showToast("Export available — integrate real data to CSV");
  };
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(null), 3000); };

  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);

  return (
    <div style={{ maxWidth: 1200 }}>
      {/* Header */}
      <div className="spread" style={{ marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 24 }}>Analytics</h2>
          <p className="muted" style={{ marginTop: 5, fontSize: 14.5 }}>
            {plan === "free"
              ? "Basic analytics — upgrade to Creator for CTR, leads, and top link stats."
              : plan === "creator"
              ? "Creator analytics — upgrade to Pro for charts, traffic sources, and data export."
              : "Advanced analytics — full visibility into your page performance."}
          </p>
        </div>
        <div className="row gap-3">
          <div className="row" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 10, padding: 3 }}>
            {["7d","30d","90d"].map(r => (
              <button key={r} onClick={() => setRange(r)} style={{ padding: "7px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, color: range === r ? "var(--tx)" : "var(--tx-3)", background: range === r ? "var(--glass-2)" : "transparent" }}>{r}</button>
            ))}
          </div>
          {hasAccess("pro")
            ? <button className="btn btn-ghost btn-sm" onClick={handleExport}><Icon name="download" size={15} /> Export CSV</button>
            : <FeatureLock required="pro" label="Export CSV" />
          }
        </div>
      </div>

      {/* ── FREE: basic stats ── */}
      <div style={{ display: "grid", gridTemplateColumns: hasAccess("creator") ? "repeat(4,1fr)" : "repeat(2,1fr)", gap: 16, marginBottom: 18 }}>
        <StatCard label="Page views"  value={realStats?.views  ?? 0} delta="18%" icon="eye"    spark={[12,14,13,18,17,22,26]} />
        <StatCard label="Link clicks" value={realStats?.clicks ?? 0} delta="34%" icon="cursor" color="var(--green)" spark={[8,9,11,10,15,18,24]} />

        {/* ── CREATOR+: CTR + leads ── */}
        {hasAccess("creator") && (
          <>
            <StatCard label="Click-through rate" value={realStats ? `${realStats.ctr}%` : "—"} icon="target" />
            <StatCard label="Leads captured" value={leadCount ?? "—"} icon="users" color="var(--green)" spark={[4,5,4,6,7,8,9]} />
          </>
        )}
      </div>

      {/* Creator gate for top links */}
      {!hasAccess("creator") && (
        <GatedFeatureRow required="creator" lockedLabel="Upgrade to Creator for CTR, top links & lead stats">
          <SectionCard title="Top links by clicks">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {topLinks.slice(0, 3).map(([t, c, col]) => (
                <div key={t}>
                  <div className="spread" style={{ fontSize: 13, marginBottom: 6 }}>
                    <span>{t}</span>
                    <span style={{ fontWeight: 600, color: "var(--tx-2)" }}>{c.toLocaleString()}</span>
                  </div>
                  <div style={{ height: 9, borderRadius: 99, background: "var(--panel)" }}>
                    <div style={{ width: (c / maxLink * 100) + "%", height: "100%", borderRadius: 99, background: col }} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </GatedFeatureRow>
      )}

      {/* ── CREATOR: top links (full) ── */}
      {hasAccess("creator") && (
        <div style={{ marginBottom: 18 }}>
          <SectionCard title="Top links by clicks" action={
            <span style={{ fontSize: 12, color: "var(--tx-3)", fontFamily: "var(--font-mono)" }}>{planLabel} analytics</span>
          }>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {topLinks.map(([t, c, col]) => (
                <div key={t}>
                  <div className="spread" style={{ fontSize: 13, marginBottom: 6 }}>
                    <span>{t}</span>
                    <span style={{ fontWeight: 600, color: "var(--tx-2)" }}>{c.toLocaleString()}</span>
                  </div>
                  <div style={{ height: 9, borderRadius: 99, background: "var(--panel)" }}>
                    <div style={{ width: (c / maxLink * 100) + "%", height: "100%", borderRadius: 99, background: col, transition: "width .8s cubic-bezier(.2,.7,.3,1)" }} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {/* ── PRO: advanced charts ── */}
      <GatedFeatureRow required="pro" lockedLabel="Upgrade to Pro for charts, traffic sources & device breakdown">
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr", gap: 18, marginBottom: 18 }}>
            <SectionCard title="Page views over time" action={<span className="chip" style={{ padding: "5px 11px" }}><span className="dot" /> +18% vs prev</span>}>
              <LineChart data={viewData} />
            </SectionCard>
            <SectionCard title="Device type">
              <Donut segments={[["Mobile",78,"var(--blue-2)"],["Desktop",17,"var(--green)"],["Tablet",5,"#a877ff"]]} />
            </SectionCard>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, marginBottom: 18 }}>
            <SectionCard title="Revenue (placeholder)" action={<span style={{ fontSize: 11, color: "var(--amber)", fontFamily: "var(--font-mono)" }}>Connect Stripe</span>}>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[["Digital sales","$0","var(--green)"],["Tips","$0","var(--blue-2)"],["Total","$0","var(--tx)"]].map(([l, v, c]) => (
                  <div key={l} className="spread" style={{ padding: "10px 14px", borderRadius: 10, background: "var(--panel)", border: "1px solid var(--hair)" }}>
                    <span style={{ fontSize: 13.5 }}>{l}</span>
                    <span style={{ fontWeight: 700, fontSize: 15, color: c }}>{v}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
            <SectionCard title="Traffic sources">
              <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                {([["Instagram","54%","var(--blue-2)","18.2k"],["TikTok","28%","var(--green)","9.4k"],["YouTube","12%","#a877ff","4.1k"],["Direct","6%","var(--tx-3)","2.0k"]] as [string,string,string,string][]).map(([s,p,c,v]) => (
                  <div key={s} style={{ padding: "12px 14px", borderRadius: 12, background: "var(--panel)", border: "1px solid var(--hair)" }}>
                    <div className="spread" style={{ marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 13.5 }}>{s}</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: c }}>{p}</span>
                    </div>
                    <div className="spread" style={{ fontSize: 12, color: "var(--tx-3)" }}>
                      <div style={{ height: 4, borderRadius: 99, background: "var(--panel-2)", flex: 1, marginRight: 12 }}>
                        <div style={{ width: p, height: "100%", borderRadius: 99, background: c }} />
                      </div>
                      {v} clicks
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      </GatedFeatureRow>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
