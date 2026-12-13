import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { PublishPaperForm } from "@/src/components/admin/PublishPaperForm";
import { SubmissionActions } from "@/src/components/admin/SubmissionActions";
import { StatusBadge } from "@/src/components/author/StatusTimeline";
import { ManuscriptDownloadButton } from "@/src/components/shared/ManuscriptDownloadButton";
import { DownloadButton } from "@/src/components/ui/DownloadButton";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { getAdminSubmissionDetail } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";
import { isConvertApiConfigured } from "@/src/lib/branding/docx-to-pdf";

export const metadata: Metadata = {
  title: "Submission Detail",
  description: "Review submission details, assign reviewers, and decide.",
};

async function AdminSubmissionDetailContent({
  params,
}: {
  params: Promise<{ paperId: string }>;
}) {
  const { paperId } = await params;
  const user = await requireServerUser(["admin"]);
  const { paper, reviews, reviewers } = await getAdminSubmissionDetail(paperId);

  if (!paper) {
    notFound();
  }

  return (
    <AdminShell
      user={user}
      title={paper.title}
      subtitle={`${paper.paperId} · ${paper.subject}`}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/submissions"
          className="text-xs font-medium uppercase tracking-widest text-ink-muted hover:text-crimson"
        >
          ← Back to Submissions
        </Link>
        <StatusBadge status={paper.status} />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Abstract & File */}
          <div className="rounded-sm border border-rule bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Abstract & Manuscript
            </h2>
            <p className="mt-3 text-sm leading-[1.8] text-ink-secondary">
              {paper.abstract}
            </p>
            {paper.manuscriptFile ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
                <span className="font-mono text-xs text-ink-muted">
                  {paper.manuscriptFile.fileName}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <ManuscriptDownloadButton paperId={paper.paperId} />
                  {paper.manuscriptFile.format?.toLowerCase() === "docx" ? (
                    <DownloadButton
                      href={`/api/admin/papers/${paper.paperId}/branded-docx`}
                      fileName={`${paper.paperId}-branded.docx`}
                      label="Download Branded DOCX"
                      loadingLabel="Wrapping DOCX…"
                      className="inline-flex items-center gap-2 rounded-sm border border-crimson/40 bg-crimson/5 px-3 py-2 text-xs font-medium text-crimson transition-colors hover:bg-crimson hover:text-white disabled:opacity-60"
                    />
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          {/* Authors */}
          <div className="rounded-sm border border-rule bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Authors
            </h2>
            <div className="mt-4 divide-y divide-rule">
              {paper.authors.map((a, idx) => (
                <div key={idx} className="py-3 text-sm">
                  <p className="font-semibold text-ink">
                    {a.name}{" "}
                    {a.isCorresponding ? (
                      <span className="ml-1 rounded-sm bg-stone px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                        Corresponding
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {a.institute} · {a.email} · {a.mobile}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Reviewer Evaluations */}
          <div className="rounded-sm border border-rule bg-surface p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Reviewer Evaluations ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">
                No reviewers assigned yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-sm border border-rule bg-paper p-4 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink">
                        {rev.reviewerName}
                      </span>
                      <span className="rounded-sm bg-stone px-2 py-0.5 text-xs font-medium uppercase text-ink-secondary">
                        {rev.recommendation ?? "Pending"}
                      </span>
                    </div>
                    {rev.comments ? (
                      <p className="mt-2 text-ink-secondary">{rev.comments}</p>
                    ) : null}
                    {rev.privateNote ? (
                      <p className="mt-2 border-t border-rule pt-2 text-xs text-crimson">
                        Private Note: {rev.privateNote}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {paper.status === "copyright_signed" ? (
            <PublishPaperForm
              paperId={paper.paperId}
              convertApiReady={isConvertApiConfigured()}
            />
          ) : null}
          <SubmissionActions
            paperId={paper.paperId}
            currentStatus={paper.status}
            reviewers={reviewers}
          />
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminSubmissionDetailPage({
  params,
}: {
  params: Promise<{ paperId: string }>;
}) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminSubmissionDetailContent params={params} />
    </Suspense>
  );
}
