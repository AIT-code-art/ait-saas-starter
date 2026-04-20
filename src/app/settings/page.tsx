import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUserWorkspace } from "@/lib/workspace";
import { ProfileForm } from "@/components/settings/profile-form";

export const metadata = { title: "Profile" };

export default async function ProfileSettingsPage() {
  const ctx = await getCurrentUserWorkspace();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          This is how your name appears in the app and on tasks you create.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileForm
          defaultFullName={ctx.fullName ?? ""}
          email={ctx.email}
        />
      </CardContent>
    </Card>
  );
}
