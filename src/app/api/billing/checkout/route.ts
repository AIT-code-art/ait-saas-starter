import { NextResponse } from "next/server";

import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/server";
import { getBaseUrl } from "@/lib/utils";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export async function POST() {
  try {
    const ctx = await getCurrentUserWorkspace();
    const priceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY;
    if (!priceId) {
      return NextResponse.json(
        { error: "Stripe price id not configured" },
        { status: 500 },
      );
    }

    const stripe = getStripe();
    const admin = createAdminClient();

    let customerId = ctx.workspace.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: ctx.email,
        name: ctx.fullName ?? ctx.email,
        metadata: {
          workspace_id: ctx.workspace.id,
          user_id: ctx.userId,
        },
      });
      customerId = customer.id;
      const { error } = await admin
        .from("workspaces")
        .update({ stripe_customer_id: customerId })
        .eq("id", ctx.workspace.id);
      if (error) throw error;
    }

    const baseUrl = getBaseUrl();
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: ctx.workspace.id,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      success_url: `${baseUrl}/settings/billing?status=success`,
      cancel_url: `${baseUrl}/settings/billing?status=cancelled`,
      subscription_data: {
        metadata: {
          workspace_id: ctx.workspace.id,
        },
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[billing/checkout]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 500 },
    );
  }
}
