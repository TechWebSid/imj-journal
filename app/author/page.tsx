import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthorShell } from "@/src/components/author/AuthorShell";
import { StatusBadge } from "@/src/components/author/StatusTimeline";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { requireServerUser } from "@/src/lib/auth/session";
import { getAuthorPapers } from "@/src/lib/author/queries";

export const metadata: Metadata = {
  title: "Author Dashboard",
  description: "Overview of your submitted manuscripts and editorial status.",
};

async function AuthorDashboardContent() {
  const user = await requireServerUser(["author", "admin"]);
  const { papers, dbReady } = await getAuthorPapers(user.uid);

  const inReview = papers.filter(
    (p) => p.status === "submitted" || p.status === "under_review"
  ).length;
  const actionRequired = papers.filter(
    (p) =>
      p.status === "revision_requested" ||
      p.status === "accepted" ||
      p.status === "payment_done"
  ).length;
  const published = papers.filter((p) => p.status === "published").length;

  return (
    <AuthorShell
      user={user}
      title="Author Dashboard"
      subtitle="Track manuscript peer review, revisions, payments, and publication status."
    >
      {!dbReady ? (
        <div className="mb-6 rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson">
          Firestore Admin credentials are not yet active in{" "}
          <code className="font-mono">.env.local</code>. Add your Service
          Account key to load live submissions.
        </div>
      ) : null}

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Submissions", value: papers.length },
          { label: "In Review", value: inReview },
          { label: "Action Required", value: actionRequired },
          { label: "Published", value: published },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-sm border border-rule bg-surface p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-ink">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Submissions */}
      <div className="mt-10">
        <div className="flex items-center justify-between border-b border-rule pb-4">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Recent Submissions
          </h2>
          <Link
            href="/author/submit"
            className="inline-flex items-center gap-1.5 rounded-sm bg-crimson px-4 py-2 text-xs font-medium text-white hover:bg-crimson-hover"
          >
            Submit New Paper
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5">
          {papers.length === 0 ? (
            <EmptyState
              title="No manuscripts submitted yet"
              description="Prepare your DOC or DOCX manuscript and submit it for double-blind peer review."
              actionLabel="Submit Your First Paper"
              actionHref="/author/submit"
            />
          ) : (
            <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
              {papers.slice(0, 5).map((paper) => (
                <div
                  key={paper.paperId}
                  className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-crimson">
                        {paper.paperId}
                      </span>
                      <StatusBadge status={paper.status} />
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-ink">
                      {paper.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {paper.subject}
                    </p>
                  </div>
                  <Link
                    href={`/author/papers/${paper.paperId}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2 text-xs font-medium text-ink hover:bg-stone"
                  >
                    View Timeline
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AuthorShell>
  );
}

export default function AuthorDashboardPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AuthorDashboardContent />
    </Suspense>
  );
}
