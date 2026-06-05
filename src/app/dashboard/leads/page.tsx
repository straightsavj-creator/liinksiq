"use client";
import React, { useState, useEffect } from "react";
import Icon from "@/components/Icon";
import StatCard from "@/components/StatCard";
import { createClient } from "@/lib/supabase/client";
import { PageGate } from "@/components/UpgradeGate";

interface Lead {
  id: string;
  email: string;
  name: string | null;
  source_link: string | null;
  referrer: string | null;
  created_at: string;
}

const TAG_COLOR: Record<string, string> = { Hot: "var(--red)", Warm: "var(--amber)", New: "var(--green)" };
const TAG_BG: Record<string, string> = { Hot: "rgba(255,93,108,.12)", Warm: "rgba(255,182,72,.12)", New: "rgba(52,232,158,.12)" };

// Simple tag heuristic based on age
function getTag(createdAt: string): string {
  const days = (Date.now() - new Date(createdAt).getTime()) / 86400_000;
  if (days < 1) return "New";
  if (days < 4) return "Warm";
  return "Hot";
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { setLoading(false); return; }
      const { data } = await supabase
        .from("leads")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(200);
      setLeads((data as Lead[]) ?? []);
      setLoading(false);
    });
  }, []);

  const filtered = leads.filter(l => {
    const tag = getTag(l.created_at);
    const matchTag = filter === "All" || tag === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || l.email.toLowerCase().includes(q) || (l.name ?? "").toLowerCase().includes(q) || (l.source_link ?? "").toLowerCase().includes(q);
    return matchTag && matchSearch;
  });

  const thisWeek = leads.filter(l => (Date.now() - new Date(l.created_at).getTime()) < 7 * 86400_000).length;

  const handleExport = () => {
    const csv = [
      ["Email","Name","Source Link","Referrer","Date"].join(","),
      ...leads.map(l => [l.email, l.name ?? "", l.source_link ?? "", l.referrer ?? "", formatDate(l.created_at)].map(v => `"${v}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "linkiq-leads.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageGate
      required="creator"
      feature="Email Lead Capture"
      description="Collect subscriber emails from your public bio page, track where they came from, and export your list anytime."
      bullets={["Email capture form on your bio page", "Lead source & referrer tracking", "Hot / Warm / New lead tagging", "Export to CSV"]}
    >
    <div style={{ maxWidth: 1100 }}>
      <div className="spread" style={{ marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 24 }}>Leads</h2>
          <p className="muted" style={{ marginTop: 5, fontSize: 14.5 }}>Every email captured from your public bio page.</p>
        </div>
        <div className="row gap-3">
          {leads.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={handleExport}><Icon name="download" size={14} /> Export CSV</button>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 22 }}>
        <StatCard label="Total leads" value={leads.length} icon="users" />
        <StatCard label="This week" value={thisWeek} icon="mail" color="var(--green)" />
        <StatCard label="Sources" value={new Set(leads.map(l => l.source_link).filter(Boolean)).size || "—"} icon="globe" />
      </div>

      {/* filters */}
      <div className="spread" style={{ marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div className="row gap-2" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 10, padding: 3 }}>
          {["All","New","Warm","Hot"].map(t => (
            <button key={t} onClick={() => setFilter(t)} style={{ padding: "7px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, color: filter === t ? "var(--tx)" : "var(--tx-3)", background: filter === t ? "var(--glass-2)" : "transparent" }}>{t}</button>
          ))}
        </div>
        <div className="row gap-2" style={{ background: "var(--glass)", border: "1px solid var(--hair)", borderRadius: 10, padding: "8px 14px", width: 240 }}>
          <Icon name="search" size={14} style={{ color: "var(--tx-3)" } as React.CSSProperties} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads…" style={{ flex: 1, background: "none", border: "none", outline: "none", color: "var(--tx)", fontSize: 13.5 }} />
        </div>
      </div>

      {/* table */}
      <div className="glass" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 2.4fr 1.4fr 1fr 1fr", gap: 12, padding: "14px 22px", borderBottom: "1px solid var(--hair)", fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".08em", color: "var(--tx-3)", textTransform: "uppercase" }}>
          <span>Email</span><span>Source link</span><span>Referrer</span><span>Date</span><span>Status</span>
        </div>

        {loading ? (
          <div style={{ padding: "40px 22px", textAlign: "center", color: "var(--tx-3)" }}>
            <div style={{ display: "inline-flex", gap: 6 }}>
              {[0,1,2].map(d => <span key={d} style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--blue-2)", animation: "pulseGlow 1.2s ease-in-out infinite", animationDelay: `${d*.2}s`, display: "inline-block" }} />)}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "52px 22px", textAlign: "center" }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--glass-2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", color: "var(--tx-3)" }}>
              <Icon name="users" size={22} />
            </div>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>{leads.length === 0 ? "No leads yet" : "No matches"}</div>
            <div style={{ fontSize: 13.5, color: "var(--tx-3)" }}>
              {leads.length === 0
                ? "Leads appear here when visitors submit the email form on your public bio page."
                : "Try a different search or filter."}
            </div>
          </div>
        ) : (
          filtered.map((l, i) => {
            const tag = getTag(l.created_at);
            return (
              <div key={l.id} style={{ display: "grid", gridTemplateColumns: "2fr 2.4fr 1.4fr 1fr 1fr", gap: 12, padding: "14px 22px", borderBottom: i < filtered.length - 1 ? "1px solid var(--hair)" : "none", alignItems: "center", transition: "background .12s" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--glass)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                <div className="row gap-3">
                  <div className="avatar" style={{ width: 32, height: 32, fontSize: 12, flex: "none", background: "linear-gradient(140deg, var(--blue-2), #8b5bff)" }}>
                    {l.email[0].toUpperCase()}
                  </div>
                  <span className="mono" style={{ fontSize: 12.5, color: "var(--tx-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.email}</span>
                </div>
                <span style={{ fontSize: 13, color: "var(--tx-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.source_link || "—"}</span>
                <span style={{ fontSize: 12.5, color: "var(--tx-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.referrer ? new URL(l.referrer).hostname : "Direct"}</span>
                <span style={{ fontSize: 13, color: "var(--tx-3)" }}>{formatDate(l.created_at)}</span>
                <span style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: 99, fontSize: 11.5, fontWeight: 700, fontFamily: "var(--font-mono)", color: TAG_COLOR[tag], background: TAG_BG[tag] }}>{tag}</span>
              </div>
            );
          })
        )}
      </div>

      {!loading && <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--tx-3)" }}>Showing {filtered.length} of {leads.length} leads</div>}
    </div>
    </PageGate>
  );
}
