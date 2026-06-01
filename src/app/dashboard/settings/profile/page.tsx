import { requireUser } from "@/lib/session";
import { getProfile } from "@/features/auth/profile-actions";
import { ProfileForm } from "@/features/auth/profile-form";

export default async function ProfileSettingsPage() {
  await requireUser();
  const profile = await getProfile();

  return (
    <>
      <p className="text-sm text-muted-foreground">
        Your personal account information.
      </p>
      <div className="mt-6">
        <ProfileForm
          defaultValues={{
            name:  profile.name  ?? "",
            email: profile.email,
            phone: profile.phone ?? "",
          }}
        />
      </div>
    </>
  );
}
