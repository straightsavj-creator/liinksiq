"use client";
import React from "react";
import Icon from "./Icon";
import Sparkline from "./Sparkline";

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  icon: string;
  color?: string;
  spark?: number[];
}

export default function StatCard({
  label,
  value,
  delta,
  icon,
  color = "var(--blue-2)",
  spark,
}: StatCardProps) {
  const isUp = delta && !delta.startsWith("-");
  return (
    <div
      className="glass lift"
      style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10 }}
    >
      <div className="spread">
        <span style={{ fontSize: 13, color: "var(--tx-2)", fontWeight: 600 }}>{label}</span>
        <span
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: `color-mix(in srgb, ${color} 15%, transparent)`,
            color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={icon} size={15} />
        </span>
      </div>
      <div className="spread" style={{ alignItems: "flex-end" }}>
        <div>
          <div
            style={{
              fontFamily: "var(--font-head)",
              fontSize: 26,
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            {typeof value === "number" ? value.toLocaleString() : value}
          </div>
          {delta && (
            <div
              className="row gap-2"
              style={{ marginTop: 5, fontSize: 12, fontWeight: 700, fontFamily: "var(--font-mono)" }}
            >
              <span style={{ color: isUp ? "var(--green)" : "var(--red)" }}>
                {isUp ? "↑" : "↓"} {delta}
              </span>
              <span style={{ color: "var(--tx-3)" }}>vs last period</span>
            </div>
          )}
        </div>
        {spark && <Sparkline data={spark} color={color} />}
      </div>
    </div>
  );
}
