"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckSquare,
  FolderKanban,
  Home,
  Settings,
  Sparkles,
} from "lucide-react";

import type { Database } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: Home, exact: true },
  { href: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar({
  workspace,
}: {
  workspace: Database["public"]["Tables"]["workspaces"]["Row"];
}) {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-background md:flex">
      <div className="flex h-16 items-center gap-2 border-b px-5 font-semibold">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <CheckSquare className="h-4 w-4" />
        </span>
        AIT Tasks
      </div>
      <div className="px-4 pb-3 pt-4">
        <div className="rounded-md border bg-muted/40 p-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Workspace
          </p>
          <p className="mt-1 truncate font-medium">{workspace.name}</p>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "inline-flex h-1.5 w-1.5 rounded-full",
                workspace.plan === "pro"
                  ? "bg-emerald-500"
                  : "bg-muted-foreground/40",
              )}
            />
            {workspace.plan === "pro" ? "Pro plan" : "Free plan"}
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      {workspace.plan !== "pro" ? (
        <div className="m-3 rounded-lg border bg-gradient-to-br from-primary/10 to-fuchsia-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-primary" />
            Upgrade to Pro
          </div>
          <p className="text-xs text-muted-foreground">
            Unlimited tasks and projects. Invite up to 10 teammates.
          </p>
          <Link
            href="/settings/billing"
            className="mt-3 inline-flex text-xs font-medium text-primary hover:underline"
          >
            See Pro plan →
          </Link>
        </div>
      ) : null}
    </aside>
  );
}
