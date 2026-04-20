import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUserWorkspace } from "@/lib/workspace";
import { WorkspaceForm } from "@/components/settings/workspace-form";

export const metadata = { title: "Workspace" };

export default async function WorkspaceSettingsPage() {
  const ctx = await getCurrentUserWorkspace();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace</CardTitle>
        <CardDescription>
          You are the{" "}
          <span className="font-medium text-foreground">{ctx.role}</span> of
          this workspace. The slug is used for URLs and cannot be changed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <WorkspaceForm
          id={ctx.workspace.id}
          name={ctx.workspace.name}
          slug={ctx.workspace.slug}
          canEdit={ctx.role === "owner" || ctx.role === "admin"}
        />
      </CardContent>
    </Card>
  );
}
