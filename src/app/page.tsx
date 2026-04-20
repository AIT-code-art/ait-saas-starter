import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Layers,
  Lock,
  Sparkles,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PricingTable } from "@/components/marketing/pricing-table";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

const FEATURES = [
  {
    icon: Lock,
    title: "Auth that just works",
    body: "Email/password and OAuth, session cookies managed by middleware, Row Level Security on every table.",
  },
  {
    icon: Users,
    title: "Multi-tenant by default",
    body: "Workspaces, members, and roles baked into Postgres — never leak data between tenants.",
  },
  {
    icon: CreditCard,
    title: "Stripe billing wired up",
    body: "Checkout, Customer Portal, and webhooks update plan state so your app gates features correctly.",
  },
  {
    icon: Layers,
    title: "Typed, end-to-end",
    body: "Hand-written `Database` types keep Postgres, the server, and the client in sync.",
  },
  {
    icon: Sparkles,
    title: "Task manager, included",
    body: "Projects, tasks, priorities, due dates, and status filters — replace it with your own core feature.",
  },
  {
    icon: CheckCircle2,
    title: "Production-ready",
    body: "Middleware-based route protection, server actions, Vercel-ready — ship in an afternoon.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-background via-background to-muted/40">
      <SiteHeader />
      <main className="flex-1">
        <section className="container flex flex-col items-center py-20 text-center md:py-28">
          <span className="mb-6 inline-flex items-center rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="mr-2 h-3.5 w-3.5 text-primary" />
            The productivity SaaS starter you can ship today
          </span>
          <h1 className="max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            Ship your SaaS in an{" "}
            <span className="bg-gradient-to-r from-primary to-fuchsia-500 bg-clip-text text-transparent">
              afternoon
            </span>
            , not a quarter.
          </h1>
          <p className="mt-6 max-w-2xl text-balance text-base leading-7 text-muted-foreground md:text-lg">
            AIT Tasks is a complete, opinionated SaaS starter — Next.js,
            Supabase auth with Row Level Security, multi-tenant workspaces,
            Stripe subscriptions, and a working task-manager app — so you can
            focus on your core product.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/signup">
                Start building free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/pricing">See pricing</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            No credit card required. Free plan forever.
          </p>
        </section>

        <section id="features" className="container py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need to launch
            </h2>
            <p className="mt-3 text-muted-foreground">
              The boring-but-critical SaaS plumbing is done. You focus on the
              part that makes your product distinct.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                className="border-muted-foreground/10 bg-background/60 backdrop-blur"
              >
                <CardHeader>
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.body}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <section id="pricing" className="container py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Simple pricing. Grow when you are ready.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Start free. Upgrade to Pro when your team needs unlimited tasks
              and teammates.
            </p>
          </div>
          <div className="mt-12">
            <PricingTable />
          </div>
        </section>

        <section className="container py-20">
          <Card className="overflow-hidden border-primary/20 bg-primary text-primary-foreground">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <h3 className="text-2xl font-semibold md:text-3xl">
                Ready to ship your SaaS?
              </h3>
              <p className="max-w-xl text-primary-foreground/80">
                Sign up and you will land in a real multi-tenant dashboard
                with your own workspace in under ten seconds.
              </p>
              <Button asChild size="lg" variant="secondary">
                <Link href="/signup">
                  Create your workspace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
