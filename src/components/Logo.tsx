"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  size?: number;  // controls height in px
  href?: string;
  showTagline?: boolean;
}

export default function Logo({ size = 36, href = "/", showTagline = false }: LogoProps) {
  // Width is calculated to maintain the logo's aspect ratio (~4:1 without tagline, ~3:1 with)
  const width = showTagline ? size * 5 : size * 3.8;

  const inner = (
    <Image
      src="/liinksiq_primary_logo_transparent.png"
      alt="LiinksIQ"
      height={showTagline ? size * 1.4 : size}
      width={Math.round(width)}
      style={{ objectFit: "contain", display: "block" }}
      priority
    />
  );

  return <Link href={href} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>{inner}</Link>;
}
