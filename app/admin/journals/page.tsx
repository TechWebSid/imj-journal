import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { JournalsManagerClient } from "@/src/components/admin/JournalsManagerClient";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { requireServerUser } from "@/src/lib/auth/session";
import { ensureSeededJournals } from "@/src/lib/journals";

export const metadata: Metadata = {
  title: "Our Journals & Editorial Boards",
  description:
    "Add journals and manage journal-wise editorial boards and reviewers.",
};

async function AdminJournalsContent() {
  const user = await requireServerUser(["admin"]);
  const journals = await ensureSeededJournals();

  return (
    <AdminShell
      user={user}
      title="Our Journals & Editorial Boards"
      subtitle="Admin-only control to create journals and assign journal-wise editorial board members and reviewers."
    >
      <JournalsManagerClient initialJournals={journals} />
    </AdminShell>
  );
}

export default function AdminJournalsPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminJournalsContent />
    </Suspense>
  );
}
