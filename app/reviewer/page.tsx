import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReviewerShell } from "@/src/components/reviewer/ReviewerShell";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { requireServerUser } from "@/src/lib/auth/session";
import { getReviewerAssignments } from "@/src/lib/reviewer/queries";

export const metadata: Metadata = {
  title: "Reviewer Portal",
  description: "View manuscripts assigned for double-blind peer review.",
};

async function ReviewerPortalContent() {
  const user = await requireServerUser(["reviewer", "admin"]);
  const { items, dbReady } = await getReviewerAssignments(user.uid);

  return (
    <ReviewerShell
      user={user}
      title="Assigned Manuscripts"
      subtitle="Author identities are concealed to maintain double-blind peer review integrity."
    >
      {!dbReady ? (
        <div className="mb-6 rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson">
          Firestore Admin credentials are not yet active in{" "}
          <code className="font-mono">.env.local</code>.
        </div>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title="No manuscripts assigned"
          description="You currently have no active peer-review assignments. You will receive an email notification when an editor assigns a paper."
        />
      ) : (
        <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
          {items.map((item) => (
            <div
              key={item.reviewId}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-mono font-semibold text-crimson">
                    {item.paperId}
                  </span>
                  <span className="rounded-sm bg-stone px-2 py-0.5 font-medium text-ink-secondary">
                    {item.submittedAtIso ? "Review Submitted" : "Pending Review"}
                  </span>
                </div>
                <h2 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                  {item.paperTitle}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  {item.paperSubject}
                </p>
              </div>
              <Link
                href={`/reviewer/papers/${item.paperId}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-secondary"
              >
                {item.submittedAtIso ? "Update Review" : "Open Review"}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </ReviewerShell>
  );
}

export default function ReviewerDashboardPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <ReviewerPortalContent />
    </Suspense>
  );
}
