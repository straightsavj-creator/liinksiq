import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getStripe, PRICES, STRIPE_CONFIGURED, type PriceKey } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  // Guard: Stripe not yet configured
  if (!STRIPE_CONFIGURED) {
    return NextResponse.json(
      { error: "Stripe is not configured. Add STRIPE_SECRET_KEY to .env.local." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { priceKey } = await req.json() as { priceKey: PriceKey };
  const priceId = PRICES[priceKey];
  if (!priceId) {
    return NextResponse.json(
      { error: `Price ID for "${priceKey}" not set. Add it to .env.local.` },
      { status: 400 }
    );
  }

  // Fetch or create Stripe customer tied to this user
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  let customerId = sub?.stripe_customer_id as string | undefined;

  if (!customerId) {
    const customer = await getStripe().customers.create({
      email: user.email,
      metadata: { supabase_user_id: user.id },
    });
    customerId = customer.id;
    // Use service client to bypass RLS for the initial subscription row
    const serviceClient = createServiceClient();
    await serviceClient.from("subscriptions").upsert({
      user_id: user.id,
      stripe_customer_id: customerId,
      plan: "free",
      status: "active",
    }, { onConflict: "user_id" });
  }

  const origin = req.headers.get("origin") ?? "http://localhost:3000";

  const session = await getStripe().checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/dashboard/settings?upgraded=1`,
    cancel_url:  `${origin}/pricing?canceled=1`,
    subscription_data: {
      metadata: { supabase_user_id: user.id },
    },
    allow_promotion_codes: true,
    billing_address_collection: "auto",
  });

  return NextResponse.json({ url: session.url });
}
