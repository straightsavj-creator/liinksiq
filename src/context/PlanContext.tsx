"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Plan } from "@/lib/stripe";

interface PlanContextValue {
  plan: Plan;
  loading: boolean;
  /** true if user is on this plan or higher */
  hasAccess: (required: Plan) => boolean;
  refresh: () => void;
}

const PLAN_RANK: Record<Plan, number> = { free: 0, creator: 1, pro: 2 };

const PlanContext = createContext<PlanContextValue>({
  plan: "free",
  loading: true,
  hasAccess: () => false,
  refresh: () => {},
});

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [plan, setPlan] = useState<Plan>("free");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setPlan("free"); return; }

      // Check subscriptions table first (most up-to-date), fall back to profiles
      const { data: sub } = await supabase
        .from("subscriptions")
        .select("plan, status")
        .eq("user_id", user.id)
        .maybeSingle();

      if (sub?.plan && sub.status !== "canceled") {
        setPlan(sub.plan as Plan);
      } else {
        const { data: profile } = await supabase
          .from("profiles")
          .select("plan")
          .eq("id", user.id)
          .maybeSingle();
        setPlan((profile?.plan as Plan) ?? "free");
      }
    } catch {
      setPlan("free");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const hasAccess = (required: Plan) =>
    PLAN_RANK[plan] >= PLAN_RANK[required];

  return (
    <PlanContext.Provider value={{ plan, loading, hasAccess, refresh: load }}>
      {children}
    </PlanContext.Provider>
  );
}

export function usePlan() {
  return useContext(PlanContext);
}
