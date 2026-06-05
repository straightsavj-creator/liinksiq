"use client";
import React from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import StatCard from "@/components/StatCard";
import SectionCard from "@/components/SectionCard";

const RECS = [
  { ic: "arrow", green: true, t: 'Move "Book me" above "Watch my TikTok"', d: "On weekends your booking link converts at 38% vs 22% — promoting it could add ~$420/mo.", tag: "+2.3× conv.", conf: 94 },
  { ic: "pencil", green: false, t: 'Shorten your bio CTA to "Work with me"', d: "Buttons under 3 words get 18% more taps. Yours is 5 words.", tag: "+18% clicks", conf: 88 },
  { ic: "calendar", green: false, t: "Schedule your merch drop for Fri–Sun", d: "Your traffic peaks 2.1× on weekends — auto-feature merch then.", tag: "Timing", conf: 81 },
];

const ACTIVITY = [
  { ic: "mail", c: "var(--green)", t: "New lead captured", d: "jordan.m@gmail.com · from Instagram", time: "2m" },
  { ic: "bag", c: "var(--blue-2)", t: "Sale — UGC Starter Pack", d: "$39.00 · Stripe", time: "21m" },
  { ic: "cursor", c: "var(--blue-2)", t: '"Book me" reached 1,000 clicks', d: "this week", time: "1h" },
  { ic: "users", c: "var(--green)", t: "12 new followers from your page", d: "Instagram + TikTok", time: "3h" },
  { ic: "spark", c: "#a877ff", t: "AI reordered your links", d: "applied your weekend layout", time: "5h" },
];

const TOP_LINKS = [
  { t: "Book me for a UGC campaign", clicks: 4210, cr: 38.2 },
  { t: "Watch my latest TikTok", clicks: 3180, cr: 22.4 },
  { t: "Content presets & LUTs", clicks: 2040, cr: 31.0 },
  { t: "Get my 2025 Media Kit", clicks: 1620, cr: 44.1 },
];

export default function DashboardPage() {
  return (
    <div style={{ maxWidth: 1200 }}>
      {/* greeting */}
      <div className="spread" style={{ marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
        <div>
          <h2 style={{ fontSize: 26 }}>Good morning, Maya 👋</h2>
          <p style={{ color: "var(--tx-2)", marginTop: 6, fontSize: 15 }}>Your page is performing well. Here&apos;s what&apos;s moving today.</p>
        </div>
        <div className="row gap-3">
          <Link href="/dashboard/analytics" className="btn btn-ghost btn-sm"><Icon name="chart" size={15} /> View analytics</Link>
          <Link href="/dashboard/builder" className="btn btn-primary btn-sm"><Icon name="pencil" size={15} /> Edit page</Link>
        </div>
      </div>

      {/* stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 20 }}>
        <StatCard label="Page views" value={48243} delta="18%" icon="eye" spark={[12,14,13,18,17,22,26]} />
        <StatCard label="Total clicks" value={12914} delta="34%" icon="cursor" color="var(--green)" spark={[8,9,11,10,15,18,24]} />
        <StatCard label="Leads captured" value={342} delta="12%" icon="users" spark={[4,5,4,6,7,8,9]} />
        <StatCard label="Revenue" value="$3,420" delta="22%" icon="card" color="var(--green)" spark={[4,6,5,8,9,11,14]} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        {/* left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* AI recommendations */}
          <SectionCard
            title={
              <span className="row gap-2">
                <span style={{ width: 26, height: 26, borderRadius: 8, background: "linear-gradient(140deg,var(--blue-2),var(--blue))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                  <Icon name="spark" size={15} />
                </span>
                AI recommendations
              </span>
            }
            action={<Link href="/dashboard/ai" className="btn btn-quiet btn-sm">Open assistant <Icon name="arrowUR" size={14} /></Link>}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
              {RECS.map((r, i) => (
                <div key={i} className="rec-row" style={{ display: "flex", gap: 13, alignItems: "center", padding: 13, borderRadius: 13, background: "var(--panel)", border: "1px solid var(--hair)", borderLeft: `2px solid ${r.green ? "var(--green)" : "var(--blue)"}` }}>
                  <span style={{ width: 34, height: 34, flex: "none", borderRadius: 10, background: r.green ? "rgba(52,232,158,.12)" : "rgba(62,116,255,.14)", color: r.green ? "var(--green)" : "var(--blue-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon name={r.ic} size={17} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14.5 }}>{r.t}</div>
                    <div style={{ fontSize: 12.5, color: "var(--tx-2)", marginTop: 2 }}>{r.d}</div>
                  </div>
                  <div style={{ flex: "none", textAlign: "right", minWidth: 76 }}>
                    <div style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", fontWeight: 700, color: r.green ? "var(--green)" : "var(--blue-2)" }}>{r.tag}</div>
                    <div className="row gap-2" style={{ justifyContent: "flex-end", marginTop: 5 }}>
                      <div style={{ width: 40, height: 4, borderRadius: 99, background: "var(--panel-2)" }}>
                        <div style={{ width: r.conf + "%", height: "100%", borderRadius: 99, background: r.green ? "var(--green)" : "var(--blue-2)" }} />
                      </div>
                      <span style={{ fontSize: 10, color: "var(--tx-3)", fontFamily: "var(--font-mono)" }}>{r.conf}%</span>
                    </div>
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ padding: "7px 13px", flex: "none" }}>Apply</button>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Top links */}
          <SectionCard title="Top performing links" action={<Link href="/dashboard/analytics" className="btn btn-quiet btn-sm">See all <Icon name="chevR" size={14} /></Link>}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {TOP_LINKS.map((l) => (
                <div key={l.t}>
                  <div className="spread" style={{ fontSize: 13, marginBottom: 6 }}>
                    <span style={{ fontWeight: 500 }}>{l.t}</span>
                    <div className="row gap-3">
                      <span style={{ color: "var(--tx-2)", fontWeight: 600 }}>{l.clicks.toLocaleString()}</span>
                      <span style={{ color: l.cr > 30 ? "var(--green)" : "var(--tx-2)", fontWeight: 700, fontFamily: "var(--font-mono)", fontSize: 12 }}>{l.cr}%</span>
                    </div>
                  </div>
                  <div style={{ height: 6, borderRadius: 99, background: "var(--panel)" }}>
                    <div style={{ width: (l.clicks / TOP_LINKS[0].clicks * 100) + "%", height: "100%", borderRadius: 99, background: "linear-gradient(90deg,var(--blue-2),var(--blue))", transition: "width .8s cubic-bezier(.2,.7,.3,1)" }} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* right */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Live page status */}
          <SectionCard title="Your page">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="spread">
                <div>
                  <div style={{ fontSize: 13, color: "var(--tx-2)" }}>Public URL</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--blue-2)", marginTop: 3 }}>linkiq.co/mayacreates</div>
                </div>
                <span className="chip" style={{ padding: "5px 10px" }}><span className="dot" /> Live</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[["6","Links active"],["1","CTA featured"],["1","Lead form"]].map(([v,l]) => (
                  <div key={l} style={{ background: "var(--panel)", borderRadius: 10, padding: "10px 12px", textAlign: "center", border: "1px solid var(--hair)" }}>
                    <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 22 }}>{v}</div>
                    <div style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 3 }}>{l}</div>
                  </div>
                ))}
              </div>
              <Link href="/dashboard/builder" className="btn btn-ghost btn-sm" style={{ justifyContent: "center", display: "flex" }}><Icon name="pencil" size={14} /> Edit page</Link>
            </div>
          </SectionCard>

          {/* Recent activity */}
          <SectionCard title="Recent activity" action={<Link href="/dashboard/leads" className="btn btn-quiet btn-sm">View leads</Link>}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {ACTIVITY.map((a, i) => (
                <div key={i} className="row gap-3" style={{ fontSize: 13 }}>
                  <span style={{ width: 32, height: 32, borderRadius: 9, background: "var(--panel)", border: "1px solid var(--hair)", color: a.c, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                    <Icon name={a.ic} size={15} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.t}</div>
                    <div style={{ fontSize: 11.5, color: "var(--tx-3)", marginTop: 1 }}>{a.d}</div>
                  </div>
                  <span style={{ fontSize: 11, color: "var(--tx-4)", fontFamily: "var(--font-mono)", flex: "none" }}>{a.time}</span>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
