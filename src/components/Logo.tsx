"use client";
import React from "react";
import Link from "next/link";

interface LogoProps {
  size?: number;
  href?: string;
}

export default function Logo({ size = 30, href = "/" }: LogoProps) {
  const inner = (
    <div className="row gap-3" style={{ alignItems: "center", cursor: "pointer" }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.3,
          background: "linear-gradient(150deg, var(--blue-2), var(--blue))",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow:
            "0 6px 18px -6px rgba(62,116,255,.9), inset 0 1px 0 rgba(255,255,255,.4)",
          position: "relative",
          flex: "none",
        }}
      >
        <svg
          width={size * 0.58}
          height={size * 0.58}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" fill="#fff" stroke="none" />
        </svg>
        <span
          style={{
            position: "absolute",
            right: -2,
            bottom: -2,
            width: size * 0.26,
            height: size * 0.26,
            borderRadius: "50%",
            background: "var(--green)",
            border: "2px solid var(--bg)",
            boxShadow: "0 0 8px var(--green)",
          }}
        />
      </div>
      <span
        style={{
          fontFamily: "var(--font-head)",
          fontWeight: 700,
          fontSize: size * 0.62,
          letterSpacing: "-.03em",
        }}
      >
        Link<span style={{ color: "var(--blue-2)" }}>IQ</span>
      </span>
    </div>
  );

  return <Link href={href}>{inner}</Link>;
}
