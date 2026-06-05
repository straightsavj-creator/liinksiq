/**
 * Stripe server-side client + plan helpers.
 * All Stripe calls happen server-side only (secret key never reaches the browser).
 */
import Stripe from "stripe";

// Lazy singleton — only instantiated when actually called (avoids build-time crash when key is absent)
let _stripe: Stripe | null = null;
export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    _stripe = new Stripe(key, { apiVersion: "2026-05-27.dahlia", typescript: true });
  }
  return _stripe;
}
// Convenience re-export for callers that already guard with STRIPE_CONFIGURED
export const stripe = { get: getStripe };

export const STRIPE_CONFIGURED =
  !!process.env.STRIPE_SECRET_KEY &&
  process.env.STRIPE_SECRET_KEY !== "sk_test_placeholder" &&
  !process.env.STRIPE_SECRET_KEY.startsWith("sk_test_placeholder");

/* ---- Price IDs (set in .env.local) ---- */
export const PRICES = {
  creator_monthly: process.env.STRIPE_PRICE_CREATOR_MONTHLY ?? "",
  creator_yearly:  process.env.STRIPE_PRICE_CREATOR_YEARLY  ?? "",
  pro_monthly:     process.env.STRIPE_PRICE_PRO_MONTHLY     ?? "",
  pro_yearly:      process.env.STRIPE_PRICE_PRO_YEARLY      ?? "",
} as const;

export type PriceKey = keyof typeof PRICES;

export type Plan = "free" | "creator" | "pro";

export const PLAN_LIMITS: Record<Plan, {
  label: string;
  ai: boolean;
  customDomain: boolean;
  removeBranding: boolean;
  analytics: "basic" | "full";
  abTest: boolean;
  pixels: boolean;
}> = {
  free: {
    label: "Free",
    ai: false,
    customDomain: false,
    removeBranding: false,
    analytics: "basic",
    abTest: false,
    pixels: false,
  },
  creator: {
    label: "Creator",
    ai: true,
    customDomain: false,
    removeBranding: true,
    analytics: "full",
    abTest: false,
    pixels: false,
  },
  pro: {
    label: "Pro",
    ai: true,
    customDomain: true,
    removeBranding: true,
    analytics: "full",
    abTest: true,
    pixels: true,
  },
};
