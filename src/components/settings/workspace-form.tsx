"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function WorkspaceForm({
  id,
  name,
  slug,
  canEdit,
}: {
  id: string;
  name: string;
  slug: string;
  canEdit: boolean;
}) {
  const [workspaceName, setWorkspaceName] = useState(name);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase
        .from("workspaces")
        .update({ name: workspaceName })
        .eq("id", id);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Workspace updated");
    });
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-4">
      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" value={slug} disabled readOnly />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={workspaceName}
          onChange={(e) => setWorkspaceName(e.target.value)}
          required
          disabled={!canEdit}
        />
      </div>
      {canEdit ? (
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save workspace"}
        </Button>
      ) : (
        <p className="text-xs text-muted-foreground">
          Only admins and owners can edit workspace settings.
        </p>
      )}
    </form>
  );
}
