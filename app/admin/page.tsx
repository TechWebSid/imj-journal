import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { StatusBadge } from "@/src/components/author/StatusTimeline";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { getAdminOverviewData } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Admin Overview",
  description: "Editorial overview of submissions, reviewers, and issues.",
};

async function AdminOverviewContent() {
  const user = await requireServerUser(["admin"]);
  const { dbReady, stats, recentSubmissions } = await getAdminOverviewData();

  return (
    <AdminShell
      user={user}
      title="Editorial Overview"
      subtitle="Monitor incoming manuscripts, peer-review progress, and journal operations."
    >
      {!dbReady ? (
        <div className="mb-6 rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson">
          Firestore Admin credentials are not active yet in{" "}
          <code className="font-mono">.env.local</code>.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Submissions", value: stats.totalSubmissions },
          { label: "Awaiting Assignment", value: stats.submitted },
          { label: "Under Review", value: stats.underReview },
          { label: "Active Reviewers", value: stats.reviewers },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-sm border border-rule bg-surface p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              {card.label}
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-ink">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between border-b border-rule pb-4">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Recent Submissions
          </h2>
          <Link
            href="/admin/submissions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-crimson hover:underline"
          >
            View all submissions
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5">
          {recentSubmissions.length === 0 ? (
            <EmptyState
              title="No submissions yet"
              description="Submitted manuscripts from authors will appear here for reviewer assignment."
            />
          ) : (
            <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
              {recentSubmissions.map((sub) => (
                <div
                  key={sub.paperId}
                  className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-crimson">
                        {sub.paperId}
                      </span>
                      <StatusBadge status={sub.status} />
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-ink">
                      {sub.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {sub.subject} · {sub.correspondingEmail}
                    </p>
                  </div>
                  <Link
                    href={`/admin/submissions/${sub.paperId}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-secondary"
                  >
                    Manage
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
