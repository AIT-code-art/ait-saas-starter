"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { PLANS } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWorkspace } from "@/lib/workspace";

const ProjectInput = z.object({
  name: z.string().trim().min(1).max(80),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#6366f1"),
});

export async function createProject(input: z.infer<typeof ProjectInput>) {
  const parsed = ProjectInput.parse(input);
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();

  const planLimits = PLANS[ctx.workspace.plan].limits;
  if (planLimits.projects !== Infinity) {
    const { count } = await supabase
      .from("projects")
      .select("*", { head: true, count: "exact" })
      .eq("workspace_id", ctx.workspace.id);
    if ((count ?? 0) >= planLimits.projects) {
      throw new Error(
        `The ${ctx.workspace.plan} plan is limited to ${planLimits.projects} project. Upgrade to Pro for unlimited projects.`,
      );
    }
  }

  const { error } = await supabase.from("projects").insert({
    workspace_id: ctx.workspace.id,
    name: parsed.name,
    color: parsed.color,
  });
  if (error) throw error;
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard/tasks");
}

export async function deleteProject(id: string) {
  const ctx = await getCurrentUserWorkspace();
  const supabase = createClient();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id);
  if (error) throw error;
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard/tasks");
}
