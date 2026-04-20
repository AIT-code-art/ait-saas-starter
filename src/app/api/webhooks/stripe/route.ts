import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function updateWorkspaceFromSubscription(
  subscription: Stripe.Subscription,
) {
  const admin = createAdminClient();
  const workspaceId = subscription.metadata?.workspace_id;
  const stripeCustomerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const pro = ["active", "trialing"].includes(subscription.status);
  const firstItem = subscription.items.data[0];
  const priceId = firstItem?.price?.id ?? null;
  const rawPeriodEnd =
    (firstItem?.current_period_end as number | undefined) ??
    ((subscription as unknown as { current_period_end?: number })
      .current_period_end ?? null);
  const periodEnd = rawPeriodEnd
    ? new Date(rawPeriodEnd * 1000).toISOString()
    : null;

  const patch = {
    plan: pro ? ("pro" as const) : ("free" as const),
    stripe_subscription_id: subscription.id,
    stripe_customer_id: stripeCustomerId,
    stripe_price_id: priceId,
    current_period_end: periodEnd,
  };

  if (workspaceId) {
    await admin.from("workspaces").update(patch).eq("id", workspaceId);
  } else {
    await admin
      .from("workspaces")
      .update(patch)
      .eq("stripe_customer_id", stripeCustomerId);
  }
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not set" },
      { status: 500 },
    );
  }

  const payload = await request.text();
  const signature = headers().get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 },
    );
  }

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.error("[webhook] signature verification failed", err);
    return NextResponse.json(
      {
        error: `Webhook signature failed: ${
          err instanceof Error ? err.message : "unknown"
        }`,
      },
      { status: 400 },
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription) {
          const sub = await stripe.subscriptions.retrieve(
            session.subscription as string,
          );
          await updateWorkspaceFromSubscription(sub);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await updateWorkspaceFromSubscription(sub);
        break;
      }
      default:
        break;
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[webhook] handler error", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Webhook handler failed",
      },
      { status: 500 },
    );
  }
}
