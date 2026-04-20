import { NextResponse } from "next/server";

import { getStripe } from "@/lib/stripe";
import { getBaseUrl } from "@/lib/utils";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export async function POST() {
  try {
    const ctx = await getCurrentUserWorkspace();
    if (!ctx.workspace.stripe_customer_id) {
      return NextResponse.json(
        { error: "No Stripe customer on file. Start a subscription first." },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    const session = await stripe.billingPortal.sessions.create({
      customer: ctx.workspace.stripe_customer_id,
      return_url: `${getBaseUrl()}/settings/billing`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[billing/portal]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Portal failed" },
      { status: 500 },
    );
  }
}
