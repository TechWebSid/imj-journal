import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReviewerShell } from "@/src/components/reviewer/ReviewerShell";
import { ReviewForm } from "@/src/components/reviewer/ReviewForm";
import { ManuscriptDownloadButton } from "@/src/components/shared/ManuscriptDownloadButton";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { requireServerUser } from "@/src/lib/auth/session";
import { getBlindPaperForReviewer } from "@/src/lib/reviewer/queries";

export const metadata: Metadata = {
  title: "Blind Manuscript Review",
  description: "Evaluate assigned manuscript under double-blind peer review.",
};

async function ReviewerPaperContent({
  params,
}: {
  params: Promise<{ paperId: string }>;
}) {
  const { paperId } = await params;
  const user = await requireServerUser(["reviewer", "admin"]);
  const { paper, review } = await getBlindPaperForReviewer(
    user.uid,
    paperId,
    user.role === "admin"
  );

  if (!paper) {
    notFound();
  }

  return (
    <ReviewerShell
      user={user}
      title={paper.title}
      subtitle={`${paper.paperId} · ${paper.subject} (Blind View)`}
    >
      <div className="mb-6">
        <Link
          href="/reviewer"
          className="text-xs font-medium uppercase tracking-widest text-ink-muted hover:text-crimson"
        >
          ← Back to Assigned Papers
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-sm border border-rule bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Abstract
            </h2>
            <p className="mt-3 text-sm leading-[1.8] text-ink-secondary">
              {paper.abstract}
            </p>
            {paper.keywords.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-rule pt-4">
                {paper.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-sm bg-stone px-2.5 py-1 text-xs text-ink-secondary"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {paper.hasManuscript ? (
            <div className="rounded-sm border border-rule bg-surface p-6">
              <h3 className="font-serif text-lg font-semibold text-ink">
                Manuscript Document
              </h3>
              <p className="mt-1.5 text-xs text-ink-muted">
                Downloads via short-lived authenticated URL.
              </p>
              <div className="mt-4">
                <ManuscriptDownloadButton paperId={paper.paperId} />
              </div>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-5">
          <ReviewForm
            paperId={paper.paperId}
            initialComments={review?.comments ?? ""}
            initialPrivateNote={review?.privateNote ?? ""}
            initialRecommendation={review?.recommendation ?? null}
          />
        </div>
      </div>
    </ReviewerShell>
  );
}

export default function ReviewerPaperPage({
  params,
}: {
  params: Promise<{ paperId: string }>;
}) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <ReviewerPaperContent params={params} />
    </Suspense>
  );
}
