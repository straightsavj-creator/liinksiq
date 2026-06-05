/* LinkIQ — shared data types */

export interface BioLink {
  id: number;
  title: string;
  sub?: string;
  url: string;
  icon: string;
  active: boolean;
  hot: boolean;
  // Scheduling (Creator+)
  schedule_enabled?: boolean;
  start_at?: string; // ISO datetime — null means no restriction
  end_at?: string;   // ISO datetime — null means no restriction
}

export interface BioSocial {
  platform: "instagram" | "tiktok" | "youtube" | "music" | "mail" | "globe" | "twitter";
  url: string;
}

export interface BioFeatured {
  emoji: string;
  title: string;
  sub: string;
  url: string;
}

export interface BioProduct {
  title: string;
  price: string;
  sub: string;
  tag: string;
  url: string;
}

export interface BioTheme {
  bg: string;
  card: string;
  text: string;
  accent: string;
  accent2: string;
  avatar: string;
  preset: string; // theme id from lib/themes.ts
}

export interface BioPageData {
  id: string;
  username: string;
  name: string;
  handle: string;
  role: string;
  niche: string;
  bio: string;
  stats: [string, string][];
  theme: BioTheme;
  socials: BioSocial[];
  featured: BioFeatured;
  featured_enabled?: boolean; // default true
  links: BioLink[];
  product?: BioProduct;
  email_capture: boolean;
  show_branding?: boolean; // default true; Creator+ can disable
}
