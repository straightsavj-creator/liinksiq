/**
 * Plan feature access utility.
 * Import Plan type from stripe.ts to avoid duplication.
 */
import type { Plan } from "@/lib/stripe";
export type { Plan };

export const PLAN_RANK: Record<Plan, number> = { free: 0, creator: 1, pro: 2 };

export const FEATURES = {
  // Creator tier
  remove_branding:   "creator",
  ai_bio:            "creator",
  ai_cta:            "creator",
  ai_suggestions:    "creator",
  email_capture:     "creator",
  link_scheduling:   "creator",
  advanced_themes:   "creator",
  featured_cta:      "creator",
  creator_analytics: "creator",
  // Pro tier
  pro_themes:         "pro",
  custom_domain:      "pro",
  pixel_tracking:     "pro",
  advanced_analytics: "pro",
  ab_testing:         "pro",
  digital_products:   "pro",
  priority_support:   "pro",
  export_leads:       "pro",
} as const satisfies Record<string, Plan>;

export type Feature = keyof typeof FEATURES;

export function hasFeature(userPlan: Plan, feature: Feature): boolean {
  return PLAN_RANK[userPlan] >= PLAN_RANK[FEATURES[feature]];
}

export function minPlanFor(feature: Feature): Plan {
  return FEATURES[feature];
}
