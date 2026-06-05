"use client";
import React from "react";

interface SparklineProps {
  data: number[];
  w?: number;
  h?: number;
  color?: string;
}

export default function Sparkline({
  data,
  w = 80,
  h = 28,
  color = "var(--blue-2)",
}: SparklineProps) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map(
    (d, i) =>
      `${(i / (data.length - 1)) * w},${h - ((d - min) / range) * (h - 4) - 2}`
  );
  const line = pts.join(" ");
  const area = `${pts[0]} ${pts.slice(1).join(" ")} ${w},${h} 0,${h}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id={`sg-${color}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.3" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={area}
        fill={`url(#sg-${color})`}
        stroke="none"
      />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
