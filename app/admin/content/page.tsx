import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { SiteContentForm } from "@/src/components/admin/SiteContentForm";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Site Content",
  description: "Manage editorial board and announcement content.",
};

async function AdminSiteContentInner() {
  const user = await requireServerUser(["admin"]);

  return (
    <AdminShell
      user={user}
      title="Site Content"
      subtitle="Update editorial leadership details and Call for Papers announcements."
    >
      <SiteContentForm />
    </AdminShell>
  );
}

export default function AdminSiteContentPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminSiteContentInner />
    </Suspense>
  );
}
