import { cache } from "react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type WorkspaceRow = Database["public"]["Tables"]["workspaces"]["Row"];

export type CurrentUserWorkspace = {
  userId: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  workspace: WorkspaceRow;
  role: Database["public"]["Tables"]["workspace_members"]["Row"]["role"];
};

export const getCurrentUserWorkspace = cache(
  async (): Promise<CurrentUserWorkspace> => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login");
    }

    type MembershipRow = {
      role: Database["public"]["Tables"]["workspace_members"]["Row"]["role"];
      workspace: WorkspaceRow | null;
    };

    const { data, error } = await supabase
      .from("workspace_members")
      .select("role, workspace:workspaces(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    const membership = data as unknown as MembershipRow | null;

    if (error || !membership || !membership.workspace) {
      throw new Error(
        "No workspace found for current user. Re-run the SQL schema in supabase/schema.sql — the auth.users trigger is required.",
      );
    }

    return {
      userId: user.id,
      email: user.email ?? "",
      fullName:
        (user.user_metadata?.full_name as string | undefined) ??
        (user.email ? user.email.split("@")[0] : null),
      avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
      workspace: membership.workspace,
      role: membership.role,
    };
  },
);
