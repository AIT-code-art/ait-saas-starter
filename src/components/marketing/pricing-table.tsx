import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PLANS } from "@/lib/stripe";
import { cn, formatCurrency } from "@/lib/utils";

export function PricingTable({ isAuthed }: { isAuthed?: boolean } = {}) {
  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      {Object.values(PLANS).map((plan) => {
        const isPro = plan.id === "pro";
        return (
          <Card
            key={plan.id}
            className={cn(
              "flex flex-col",
              isPro && "border-primary/40 shadow-[0_0_0_1px_hsl(var(--primary))]",
            )}
          >
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {plan.name}
                {isPro && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                    Most popular
                  </span>
                )}
              </CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">
                  {plan.priceMonthly === 0
                    ? "$0"
                    : formatCurrency(plan.priceMonthly)}
                </span>
                <span className="text-sm text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-6">
              <ul className="space-y-2 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {isPro ? (
                <Button
                  asChild
                  className="w-full"
                  variant={isPro ? "default" : "outline"}
                >
                  <Link href={isAuthed ? "/settings/billing" : "/signup"}>
                    {isAuthed ? "Upgrade to Pro" : "Start 14-day trial"}
                  </Link>
                </Button>
              ) : (
                <Button asChild className="w-full" variant="outline">
                  <Link href={isAuthed ? "/dashboard" : "/signup"}>
                    {isAuthed ? "Stay on Free" : "Get started free"}
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
