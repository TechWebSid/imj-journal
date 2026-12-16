import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { StatusBadge } from "@/src/components/author/StatusTimeline";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { getAdminSubmissions } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Submissions",
  description: "Manage all manuscript submissions.",
};

async function AdminSubmissionsContent() {
  const user = await requireServerUser(["admin"]);
  const { submissions } = await getAdminSubmissions();

  return (
    <AdminShell
      user={user}
      title="All Submissions"
      subtitle="Open any submission to assign reviewers, download manuscripts, and record decisions."
    >
      {submissions.length === 0 ? (
        <EmptyState
          title="No submissions recorded"
          description="Author submissions will appear here once submitted."
        />
      ) : (
        <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
          {submissions.map((sub) => (
            <div
              key={sub.paperId}
              className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-crimson">
                    {sub.paperId}
                  </span>
                  <StatusBadge status={sub.status} />
                </div>
                <h2 className="mt-1.5 break-words font-serif text-xl font-semibold text-ink">
                  {sub.title}
                </h2>
                <p className="mt-1 break-all text-xs text-ink-muted">
                  {sub.subject} · {sub.authorsCount} author(s) ·{" "}
                  {sub.correspondingEmail}
                </p>
              </div>
              <Link
                href={`/admin/submissions/${sub.paperId}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-secondary"
              >
                Open Detail
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminSubmissionsPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminSubmissionsContent />
    </Suspense>
  );
}
