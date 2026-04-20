import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopbar } from "@/components/dashboard/topbar";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const ctx = await getCurrentUserWorkspace();

  return (
    <div className="flex min-h-screen bg-muted/20">
      <DashboardSidebar workspace={ctx.workspace} />
      <div className="flex flex-1 flex-col">
        <DashboardTopbar user={ctx} />
        <main className="flex-1 p-6 md:p-10">
          <div className="mb-6 flex items-center gap-3 border-b pb-4">
            <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          </div>
          <div className="grid gap-8 md:grid-cols-[180px_1fr]">
            <nav className="space-y-1 text-sm">
              <Link
                href="/settings"
                className="block rounded-md px-3 py-2 hover:bg-accent"
              >
                Profile
              </Link>
              <Link
                href="/settings/workspace"
                className="block rounded-md px-3 py-2 hover:bg-accent"
              >
                Workspace
              </Link>
              <Link
                href="/settings/billing"
                className="block rounded-md px-3 py-2 hover:bg-accent"
              >
                Billing
              </Link>
            </nav>
            <div>{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
