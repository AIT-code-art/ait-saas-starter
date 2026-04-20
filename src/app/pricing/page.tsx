import { PricingTable } from "@/components/marketing/pricing-table";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export const metadata = {
  title: "Pricing",
};

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container flex-1 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Pricing built for teams that ship.
          </h1>
          <p className="mt-3 text-muted-foreground">
            Start free, upgrade when you outgrow the limits. Cancel any time
            from the Stripe Customer Portal.
          </p>
        </div>
        <div className="mt-12">
          <PricingTable />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
