"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { PLANS } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWorkspace } from "@/lib/workspace";

const TaskInput = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().max(2000).optional().nullable(),
  status: z.enum(["todo", "in_progress", "done"]).default("todo"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  due_date: z.string().trim().optional().nullable(),
  project_id: z.string().uuid().optional().nullable(),
});

export type TaskInputT = z.infer<typeof TaskInput>;

export async function createTask(input: TaskInputT) {
  const parsed = TaskInput.parse(input);
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();

  const planLimits = PLANS[ctx.workspace.plan].limits;
  if (planLimits.tasks !== Infinity) {
    const { count } = await supabase
      .from("tasks")
      .select("*", { head: true, count: "exact" })
      .eq("workspace_id", ctx.workspace.id);
    if ((count ?? 0) >= planLimits.tasks) {
      throw new Error(
        `You've hit the ${ctx.workspace.plan} plan limit of ${planLimits.tasks} tasks. Upgrade to Pro for unlimited tasks.`,
      );
    }
  }

  const { error } = await supabase.from("tasks").insert({
    workspace_id: ctx.workspace.id,
    title: parsed.title,
    description: parsed.description ?? null,
    status: parsed.status,
    priority: parsed.priority,
    due_date: parsed.due_date ? parsed.due_date : null,
    project_id: parsed.project_id ?? null,
    created_by: ctx.userId,
  });
  if (error) throw error;
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
}

export async function updateTask(
  id: string,
  patch: Partial<TaskInputT> & { status?: TaskInputT["status"] },
) {
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();

  const partial = TaskInput.partial().parse(patch);
  const { error } = await supabase
    .from("tasks")
    .update({
      ...partial,
      due_date:
        partial.due_date === undefined
          ? undefined
          : partial.due_date
            ? partial.due_date
            : null,
    })
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id);
  if (error) throw error;
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
}

export async function deleteTask(id: string) {
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id);
  if (error) throw error;
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tasks");
}

export async function toggleTaskStatus(id: string, nextStatus: "todo" | "done") {
  await updateTask(id, { status: nextStatus });
}
