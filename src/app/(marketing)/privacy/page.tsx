import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export const metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container flex-1 py-16 prose prose-slate max-w-3xl dark:prose-invert">
        <h1>Privacy policy</h1>
        <p>
          This is a placeholder privacy policy for the AIT Tasks SaaS starter.
          Replace it with your real policy before going to production. We only
          store the data you submit — your email, workspace name, tasks and
          projects — in your Supabase project. We never sell your data.
        </p>
        <h2>Questions</h2>
        <p>
          Email <a href="mailto:privacy@example.com">privacy@example.com</a>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
