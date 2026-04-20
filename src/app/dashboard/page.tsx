import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, ListTodo } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export const metadata = { title: "Overview" };

export default async function DashboardOverviewPage() {
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();

  const [{ count: total }, { count: done }, { count: overdue }] =
    await Promise.all([
      supabase
        .from("tasks")
        .select("*", { head: true, count: "exact" })
        .eq("workspace_id", ctx.workspace.id),
      supabase
        .from("tasks")
        .select("*", { head: true, count: "exact" })
        .eq("workspace_id", ctx.workspace.id)
        .eq("status", "done"),
      supabase
        .from("tasks")
        .select("*", { head: true, count: "exact" })
        .eq("workspace_id", ctx.workspace.id)
        .lt("due_date", new Date().toISOString())
        .neq("status", "done"),
    ]);

  const { data: recent } = await supabase
    .from("tasks")
    .select("id, title, status, priority, due_date")
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Good to see you, {ctx.fullName ?? "there"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening in {ctx.workspace.name}.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/tasks">
            Go to tasks
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={ListTodo}
          label="Total tasks"
          value={total ?? 0}
          hint="across all projects"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={done ?? 0}
          hint="nice work"
        />
        <StatCard
          icon={Clock}
          label="Overdue"
          value={overdue ?? 0}
          hint="past due date"
          tone={overdue && overdue > 0 ? "warning" : undefined}
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent tasks</CardTitle>
          <CardDescription>The 5 most recently created tasks.</CardDescription>
        </CardHeader>
        <CardContent>
          {recent && recent.length > 0 ? (
            <ul className="divide-y">
              {recent.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          t.status === "done"
                            ? "#10b981"
                            : t.status === "in_progress"
                              ? "#f59e0b"
                              : "#9ca3af",
                      }}
                    />
                    <span className="font-medium">{t.title}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {t.priority} priority
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No tasks yet. Create your first task to get started.
              </p>
              <Button asChild size="sm">
                <Link href="/dashboard/tasks">Create a task</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  hint: string;
  tone?: "warning";
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardDescription>{label}</CardDescription>
        <Icon
          className={
            tone === "warning"
              ? "h-4 w-4 text-amber-500"
              : "h-4 w-4 text-muted-foreground"
          }
        />
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}
