import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import type Stripe from "stripe";
import { createServiceClient } from "@/lib/supabase/service";
import type { Plan } from "@/lib/stripe";

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";

function planFromPriceId(priceId: string): Plan {
  const creatorIds = [
    process.env.STRIPE_PRICE_CREATOR_MONTHLY,
    process.env.STRIPE_PRICE_CREATOR_YEARLY,
  ];
  const proIds = [
    process.env.STRIPE_PRICE_PRO_MONTHLY,
    process.env.STRIPE_PRICE_PRO_YEARLY,
  ];
  if (creatorIds.includes(priceId)) return "creator";
  if (proIds.includes(priceId)) return "pro";
  return "free";
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") ?? "";

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Use service role client — webhook has no user session so RLS would block writes
  const supabase = createServiceClient();

  try {
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.supabase_user_id;

        if (!userId) {
          console.warn("Webhook: no supabase_user_id in subscription metadata", sub.id);
          break;
        }

        const item = sub.items.data[0];
        const priceId = item?.price?.id ?? "";
        const plan = planFromPriceId(priceId);
        // current_period_end moved to the subscription item in newer Stripe API versions
        const periodEndTs: number =
          (item as unknown as { current_period_end?: number })?.current_period_end
          ?? (sub as unknown as { current_period_end?: number })?.current_period_end
          ?? 0;
        const periodEnd = periodEndTs ? new Date(periodEndTs * 1000).toISOString() : null;

        const { error: subError } = await supabase.from("subscriptions").upsert({
          user_id: userId,
          stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
          stripe_sub_id: sub.id,
          plan,
          status: sub.status === "active" ? "active" : "past_due",
          current_period_end: periodEnd,
        }, { onConflict: "user_id" });

        if (subError) {
          console.error("Webhook: subscriptions upsert failed", subError);
          return NextResponse.json({ error: subError.message }, { status: 500 });
        }

        const { error: profileError } = await supabase
          .from("profiles")
          .update({ plan })
          .eq("id", userId);

        if (profileError) {
          console.error("Webhook: profiles update failed", profileError);
        }

        console.log(`Webhook: user ${userId} upgraded to ${plan}`);
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.supabase_user_id;
        if (!userId) break;

        await supabase.from("subscriptions").update({
          plan: "free",
          status: "canceled",
          stripe_sub_id: null,
        }).eq("user_id", userId);

        await supabase.from("profiles").update({ plan: "free" }).eq("id", userId);
        console.log(`Webhook: user ${userId} downgraded to free`);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice & { subscription?: string };
        if (invoice.subscription) {
          const sub = await getStripe().subscriptions.retrieve(invoice.subscription);
          const userId = sub.metadata?.supabase_user_id;
          if (userId) {
            await supabase.from("subscriptions").update({ status: "past_due" }).eq("user_id", userId);
          }
        }
        break;
      }
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
    return NextResponse.json({ error: "Handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
