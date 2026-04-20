import { ProjectsView } from "@/components/projects/projects-view";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export const metadata = { title: "Projects" };

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
type ProjectWithCount = ProjectRow & { tasks: { count: number }[] };

export default async function ProjectsPage() {
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();

  const { data } = await supabase
    .from("projects")
    .select("*, tasks:tasks(count)")
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: true });

  const projects = (data as unknown as ProjectWithCount[] | null) ?? [];

  return (
    <ProjectsView
      projects={projects.map((p) => ({
        id: p.id,
        workspace_id: p.workspace_id,
        name: p.name,
        color: p.color,
        created_at: p.created_at,
        taskCount: Array.isArray(p.tasks) && p.tasks[0] ? p.tasks[0].count : 0,
      }))}
      plan={ctx.workspace.plan}
    />
  );
}
