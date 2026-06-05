"use client";
import React from "react";

interface PhoneFrameProps {
  children: React.ReactNode;
  width?: number;
  glow?: boolean;
}

export default function PhoneFrame({ children, width = 300, glow = true }: PhoneFrameProps) {
  const h = width * 2.04;
  const scale = 1;
  const statusColor = "#fff";

  return (
    <div style={{ width: width * scale, height: h * scale, flex: "none" }}>
      <div style={{
        width, height: h,
        transform: `scale(${scale})`, transformOrigin: "top left",
        borderRadius: 46, padding: 11, position: "relative",
        background: "linear-gradient(155deg, #2c2f3a 0%, #16181f 42%, #0a0b0e 100%)",
        boxShadow: glow
          ? "0 50px 110px -34px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.1), inset 0 1px 1px rgba(255,255,255,.18), 0 0 70px -22px rgba(62,116,255,.4)"
          : "0 34px 78px -30px rgba(0,0,0,.82), 0 0 0 1px rgba(255,255,255,.07), inset 0 1px 1px rgba(255,255,255,.12)",
      }}>
        {/* side buttons */}
        <span style={{ position: "absolute", left: -2, top: 116, width: 3, height: 28, borderRadius: 3, background: "linear-gradient(90deg,#0a0b0e,#2c2f3a)" }} />
        <span style={{ position: "absolute", left: -2, top: 156, width: 3, height: 46, borderRadius: 3, background: "linear-gradient(90deg,#0a0b0e,#2c2f3a)" }} />
        <span style={{ position: "absolute", left: -2, top: 212, width: 3, height: 46, borderRadius: 3, background: "linear-gradient(90deg,#0a0b0e,#2c2f3a)" }} />
        <span style={{ position: "absolute", right: -2, top: 178, width: 3, height: 62, borderRadius: 3, background: "linear-gradient(270deg,#0a0b0e,#2c2f3a)" }} />

        <div style={{ width: "100%", height: "100%", borderRadius: 36, overflow: "hidden", background: "#0a0b0e", position: "relative" }}>
          {/* dynamic island */}
          <div style={{ position: "absolute", top: 11, left: "50%", transform: "translateX(-50%)", width: 86, height: 27, background: "#000", borderRadius: 99, zIndex: 32, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 9 }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: "radial-gradient(circle at 35% 30%, #1f3a4d, #050608)", boxShadow: "inset 0 0 2px rgba(80,140,200,.6)" }} />
          </div>

          {/* status bar */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 48, zIndex: 31, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", paddingTop: 14, color: statusColor, pointerEvents: "none" }}>
            <span style={{ fontSize: 13.5, fontWeight: 700, fontFamily: "Manrope, sans-serif", letterSpacing: ".02em" }}>9:41</span>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              {/* signal */}
              <svg width="17" height="11" viewBox="0 0 17 11" fill={statusColor}>
                <rect x="0" y="7" width="3" height="4" rx="1"/>
                <rect x="4.5" y="5" width="3" height="6" rx="1"/>
                <rect x="9" y="2.5" width="3" height="8.5" rx="1"/>
                <rect x="13.5" y="0" width="3" height="11" rx="1"/>
              </svg>
              {/* wifi */}
              <svg width="16" height="11" viewBox="0 0 16 12" fill={statusColor}>
                <path d="M8 2.5c2.7 0 5.2 1 7 2.7l-1.5 1.6A8 8 0 0 0 8 4.8 8 8 0 0 0 2.5 6.8L1 5.2A10.2 10.2 0 0 1 8 2.5z"/>
                <path d="M8 6.4c1.6 0 3 .6 4.1 1.6l-1.6 1.7A3.6 3.6 0 0 0 8 8.7c-1 0-1.9.4-2.5 1l-1.6-1.7A6 6 0 0 1 8 6.4z"/>
                <circle cx="8" cy="10.4" r="1.5"/>
              </svg>
              {/* battery */}
              <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                <div style={{ width: 22, height: 11, borderRadius: 3, border: `1px solid ${statusColor}`, opacity: .55, padding: 1.5, display: "flex" }}>
                  <div style={{ width: "78%", height: "100%", borderRadius: 1.5, background: statusColor }} />
                </div>
                <div style={{ width: 1.5, height: 4, borderRadius: 1, background: statusColor, opacity: .55 }} />
              </div>
            </div>
          </div>

          {/* scrollable content */}
          <div style={{ position: "absolute", inset: 0, overflowY: "auto", overflowX: "hidden", zIndex: 10 }}
            className="phone-scroll">
            {children}
          </div>

          {/* home bar */}
          <div style={{ position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)", width: 110, height: 4, background: statusColor, opacity: .85, borderRadius: 99, zIndex: 30 }} />
        </div>
      </div>
    </div>
  );
}
