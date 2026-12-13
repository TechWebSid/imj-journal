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
  title: "My Papers",
  description: "View all manuscripts submitted under your author account.",
};

async function MyPapersContent() {
  const user = await requireServerUser(["author", "admin"]);
  const { papers } = await getAuthorPapers(user.uid);

  return (
    <AuthorShell
      user={user}
      title="My Submitted Papers"
      subtitle="Select any manuscript to inspect its status timeline or upload revisions."
    >
      {papers.length === 0 ? (
        <EmptyState
          title="No manuscripts found"
          description="You have not submitted any manuscripts yet."
          actionLabel="Submit Manuscript"
          actionHref="/author/submit"
        />
      ) : (
        <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
          {papers.map((paper) => (
            <div
              key={paper.paperId}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-crimson">
                    {paper.paperId}
                  </span>
                  <StatusBadge status={paper.status} />
                </div>
                <h2 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                  {paper.title}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  {paper.subject} · Submitted{" "}
                  {new Date(paper.createdAtIso).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <Link
                href={`/author/papers/${paper.paperId}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-secondary"
              >
                Track Status
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </AuthorShell>
  );
}

export default function MyPapersPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <MyPapersContent />
    </Suspense>
  );
}
