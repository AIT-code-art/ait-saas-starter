import Stripe from "stripe";

let cachedStripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!cachedStripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    cachedStripe = new Stripe(key, {
      // Using the SDK's default, pinned API version.
      typescript: true,
    });
  }
  return cachedStripe;
}

export const PLANS = {
  free: {
    id: "free" as const,
    name: "Free",
    priceMonthly: 0,
    description: "For individuals getting organized.",
    features: [
      "1 workspace",
      "Up to 50 tasks",
      "1 project",
      "Community support",
    ],
    limits: {
      tasks: 50,
      projects: 1,
      members: 1,
    },
  },
  pro: {
    id: "pro" as const,
    name: "Pro",
    priceMonthly: 1200, // cents
    description: "For small teams that ship.",
    features: [
      "Unlimited tasks",
      "Unlimited projects",
      "Up to 10 teammates",
      "Priority support",
    ],
    limits: {
      tasks: Infinity,
      projects: Infinity,
      members: 10,
    },
  },
} as const;

export type PlanId = keyof typeof PLANS;
