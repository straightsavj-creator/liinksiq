import type { Plan } from "@/lib/stripe";

export interface Theme {
  id: string;
  name: string;
  tier: Plan;
  bg: string;
  card: string;
  text: string;
  accent: string;
  accent2: string;
  avatar: string;
}

export const THEMES: Theme[] = [
  // ── FREE ──────────────────────────────────────────
  {
    id: "clean-dark",
    name: "Clean Dark",
    tier: "free",
    bg: "#08090c",
    card: "rgba(255,255,255,0.06)",
    text: "#f3f5fb",
    accent: "#3e74ff",
    accent2: "#34e89e",
    avatar: "linear-gradient(140deg,#5b8cff,#3e74ff)",
  },
  {
    id: "simple-light",
    name: "Simple Light",
    tier: "free",
    bg: "#f7f9fc",
    card: "rgba(0,0,0,0.05)",
    text: "#1a1c24",
    accent: "#3e74ff",
    accent2: "#34e89e",
    avatar: "linear-gradient(140deg,#5b8cff,#3e74ff)",
  },
  {
    id: "forest-night",
    name: "Forest Night",
    tier: "free",
    bg: "#0c1210",
    card: "rgba(52,232,158,0.06)",
    text: "#e8f5ee",
    accent: "#34e89e",
    accent2: "#5b8cff",
    avatar: "linear-gradient(140deg,#34e89e,#1c8f63)",
  },
  // ── CREATOR ───────────────────────────────────────
  {
    id: "neon-creator",
    name: "Neon Creator",
    tier: "creator",
    bg: "#0c0a14",
    card: "rgba(168,119,255,0.08)",
    text: "#f4f1ff",
    accent: "#a877ff",
    accent2: "#34e89e",
    avatar: "linear-gradient(140deg,#b18cff,#6d4bff)",
  },
  {
    id: "service-pro",
    name: "Service Pro",
    tier: "creator",
    bg: "#0b0d0c",
    card: "rgba(52,232,158,0.07)",
    text: "#f1f5f2",
    accent: "#34e89e",
    accent2: "#3e74ff",
    avatar: "linear-gradient(140deg,#34e89e,#1c8f63)",
  },
  {
    id: "music-drop",
    name: "Music Drop",
    tier: "creator",
    bg: "#0a0c14",
    card: "rgba(255,93,177,0.08)",
    text: "#eef1ff",
    accent: "#ff5db1",
    accent2: "#a877ff",
    avatar: "linear-gradient(140deg,#ff5db1,#c2389a)",
  },
  {
    id: "soft-luxury",
    name: "Soft Luxury",
    tier: "creator",
    bg: "#141019",
    card: "rgba(255,182,72,0.07)",
    text: "#f8f4ef",
    accent: "#ffb648",
    accent2: "#ff5d6c",
    avatar: "linear-gradient(140deg,#ffb648,#ff7a45)",
  },
  // ── PRO ───────────────────────────────────────────
  {
    id: "cyber-glass",
    name: "Cyber Glass",
    tier: "pro",
    bg: "#080c10",
    card: "rgba(62,116,255,0.12)",
    text: "#e8f0ff",
    accent: "#5b8cff",
    accent2: "#34e89e",
    avatar: "linear-gradient(140deg,#5b8cff,#a877ff)",
  },
  {
    id: "elite-brand",
    name: "Elite Brand",
    tier: "pro",
    bg: "#0e0c09",
    card: "rgba(201,162,39,0.07)",
    text: "#f5f0e8",
    accent: "#c9a227",
    accent2: "#e8d5a0",
    avatar: "linear-gradient(140deg,#c9a227,#8b6914)",
  },
  {
    id: "agency-dark",
    name: "Agency Dark",
    tier: "pro",
    bg: "#080910",
    card: "rgba(255,255,255,0.04)",
    text: "#f0f2ff",
    accent: "#3e74ff",
    accent2: "#00d4aa",
    avatar: "linear-gradient(140deg,#3e74ff,#1a4bcc)",
  },
];

const PLAN_RANK: Record<Plan, number> = { free: 0, creator: 1, pro: 2 };

export function getThemesForPlan(plan: Plan): { theme: Theme; locked: boolean }[] {
  return THEMES.map(theme => ({
    theme,
    locked: PLAN_RANK[theme.tier] > PLAN_RANK[plan],
  }));
}

/** Resolves legacy preset names (Aurora, Electric, etc.) plus new ids. */
export function findTheme(id: string): Theme {
  const LEGACY: Record<string, string> = {
    Aurora: "neon-creator",
    Electric: "clean-dark",
    Mint: "service-pro",
    Sunset: "soft-luxury",
    Rose: "music-drop",
  };
  const resolvedId = LEGACY[id] ?? id;
  return THEMES.find(t => t.id === resolvedId) ?? THEMES[0];
}

export const TIER_LABEL: Record<Plan, string> = { free: "Free", creator: "Creator", pro: "Pro" };
export const TIER_COLOR: Record<Plan, string> = {
  free: "var(--tx-3)",
  creator: "var(--blue-2)",
  pro: "var(--green)",
};
