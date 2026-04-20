import { Suspense } from "react";

import { TasksView } from "@/components/tasks/tasks-view";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export const metadata = { title: "Tasks" };

export default async function TasksPage({
  searchParams,
}: {
  searchParams: { status?: string; priority?: string; project?: string };
}) {
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();

  let query = supabase
    .from("tasks")
    .select("*")
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false });

  if (searchParams.status && searchParams.status !== "all") {
    query = query.eq(
      "status",
      searchParams.status as "todo" | "in_progress" | "done",
    );
  }
  if (searchParams.priority && searchParams.priority !== "all") {
    query = query.eq(
      "priority",
      searchParams.priority as "low" | "medium" | "high",
    );
  }
  if (searchParams.project && searchParams.project !== "all") {
    query = query.eq("project_id", searchParams.project);
  }

  const [{ data: tasks }, { data: projects }] = await Promise.all([
    query,
    supabase
      .from("projects")
      .select("*")
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: true }),
  ]);

  return (
    <Suspense>
      <TasksView
        tasks={tasks ?? []}
        projects={projects ?? []}
        filters={{
          status: searchParams.status ?? "all",
          priority: searchParams.priority ?? "all",
          project: searchParams.project ?? "all",
        }}
        plan={ctx.workspace.plan}
      />
    </Suspense>
  );
}
