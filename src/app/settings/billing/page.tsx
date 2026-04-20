import Link from "next/link";
import { format } from "date-fns";

import { PricingTable } from "@/components/marketing/pricing-table";
import { BillingActions } from "@/components/settings/billing-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PLANS } from "@/lib/stripe";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export const metadata = { title: "Billing" };

export default async function BillingPage() {
  const ctx = await getCurrentUserWorkspace();
  const plan = PLANS[ctx.workspace.plan];
  const stripeEnabled = Boolean(
    process.env.STRIPE_SECRET_KEY &&
      process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY,
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>Current plan</CardTitle>
            <CardDescription>
              You are on the{" "}
              <span className="font-medium text-foreground">
                {plan.name}
              </span>{" "}
              plan
              {ctx.workspace.current_period_end
                ? `, renewing ${format(
                    new Date(ctx.workspace.current_period_end),
                    "MMM d, yyyy",
                  )}.`
                : "."}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!stripeEnabled ? (
            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
              Stripe is not configured. Set{" "}
              <code>STRIPE_SECRET_KEY</code> and{" "}
              <code>NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY</code> in{" "}
              <code>.env.local</code> to enable checkout and the customer
              portal.
            </p>
          ) : (
            <BillingActions plan={ctx.workspace.plan} />
          )}
          <div className="text-xs text-muted-foreground">
            Need to change plans?{" "}
            <Link href="/pricing" className="underline underline-offset-2">
              Compare plans
            </Link>
            .
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plans</CardTitle>
          <CardDescription>
            Switch plans any time. No long-term contracts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PricingTable isAuthed />
        </CardContent>
      </Card>
    </div>
  );
}
