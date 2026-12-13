import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthorShell } from "@/src/components/author/AuthorShell";
import { ProfileForm } from "@/src/components/author/ProfileForm";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { requireServerUser } from "@/src/lib/auth/session";
import { getAuthorProfile } from "@/src/lib/author/queries";

export const metadata: Metadata = {
  title: "Author Profile",
  description: "Update your name, institution, and contact details.",
};

async function ProfileContent() {
  const user = await requireServerUser(["author", "admin"]);
  const { profile } = await getAuthorProfile(user.uid, user.email, user.name);

  return (
    <AuthorShell
      user={user}
      title="Author Profile"
      subtitle="Manage your academic affiliation and contact details."
    >
      <ProfileForm initial={profile} />
    </AuthorShell>
  );
}

export default function AuthorProfilePage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
