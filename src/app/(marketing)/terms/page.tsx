import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export const metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container flex-1 py-16 prose prose-slate max-w-3xl dark:prose-invert">
        <h1>Terms of service</h1>
        <p>
          This is a placeholder terms-of-service page for the AIT Tasks SaaS
          starter. Replace it with your real terms before going to production.
          By using the app you agree not to abuse it and you accept that it is
          provided as is.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
