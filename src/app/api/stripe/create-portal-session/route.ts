import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getStripe, STRIPE_CONFIGURED } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  // 1. Guard: Stripe must be configured
  if (!STRIPE_CONFIGURED) {
    return NextResponse.json(
      { error: "Stripe is not configured." },
      { status: 503 }
    );
  }

  // 2. Require logged-in user
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // 3. Get stripe_customer_id from Supabase (use service client to bypass RLS)
  const serviceClient = createServiceClient();
  const { data: sub, error } = await serviceClient
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Portal: Supabase error", error);
    return NextResponse.json({ error: "Failed to fetch billing info." }, { status: 500 });
  }

  if (!sub?.stripe_customer_id) {
    return NextResponse.json(
      { error: "No billing account found. Please subscribe first." },
      { status: 404 }
    );
  }

  // 4. Create Stripe billing portal session
  const origin = req.headers.get("origin") ?? "http://localhost:3000";
  const returnUrl = `${origin}/dashboard/settings`;

  const session = await getStripe().billingPortal.sessions.create({
    customer: sub.stripe_customer_id as string,
    return_url: returnUrl,
  });

  // 5. Return the portal URL
  return NextResponse.json({ url: session.url });
}
