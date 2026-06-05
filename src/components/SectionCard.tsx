"use client";
import React from "react";

interface SectionCardProps {
  title: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export default function SectionCard({ title, action, children, style }: SectionCardProps) {
  return (
    <div className="glass" style={{ padding: "18px 20px", ...style }}>
      <div className="spread" style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, fontFamily: "var(--font-head)" }}>{title}</div>
        {action && <div>{action}</div>}
      </div>
      {children}
    </div>
  );
}
