import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { PaymentVerificationActions } from "@/src/components/admin/PaymentVerificationActions";
import { PublishPaperForm } from "@/src/components/admin/PublishPaperForm";
import { SubmissionActions } from "@/src/components/admin/SubmissionActions";
import { StatusBadge } from "@/src/components/author/StatusTimeline";
import { ManuscriptDownloadButton } from "@/src/components/shared/ManuscriptDownloadButton";
import { DownloadButton } from "@/src/components/ui/DownloadButton";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { getAdminSubmissionDetail } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";
import { isConvertApiConfigured } from "@/src/lib/branding/docx-to-pdf";
import { PAYMENT_METHOD_LABELS } from "@/src/lib/payments";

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
  const { paper, reviews, reviewers, payments } =
    await getAdminSubmissionDetail(paperId);
  const latestPayment = payments[0] ?? null;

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
          {latestPayment ? (
            <div className="rounded-sm border border-rule bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Manual Payment Verification
                </h2>
                <span
                  className={`inline-flex items-center rounded-sm px-2.5 py-0.5 text-[11px] font-medium ${
                    latestPayment.status === "verified"
                      ? "bg-ink text-paper"
                      : latestPayment.status === "rejected"
                        ? "bg-crimson text-white"
                        : "border border-ink/30 bg-stone text-ink"
                  }`}
                >
                  {latestPayment.status === "verified"
                    ? "Verified"
                    : latestPayment.status === "rejected"
                      ? "Rejected"
                      : "Pending Verification"}
                </span>
              </div>

              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">UTR / Ref ID</dt>
                  <dd className="break-all font-mono font-semibold text-ink">
                    {latestPayment.transactionId}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Amount</dt>
                  <dd className="font-semibold text-ink">
                    ₹{latestPayment.amount.toLocaleString("en-IN")}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Method</dt>
                  <dd className="text-ink-secondary">
                    {PAYMENT_METHOD_LABELS[latestPayment.paymentMethod]}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Payer</dt>
                  <dd className="text-right text-ink">
                    {latestPayment.payerName || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">Paid Date</dt>
                  <dd className="font-mono text-ink-secondary">
                    {latestPayment.paidAtDate}
                  </dd>
                </div>
                {latestPayment.proofUrl ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">Receipt</dt>
                    <dd>
                      <a
                        href={latestPayment.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-crimson hover:underline"
                      >
                        View Receipt ↗
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>

              {latestPayment.authorNote ? (
                <p className="mt-3 rounded-sm bg-paper px-3 py-2 text-xs text-ink-secondary">
                  <strong className="text-ink">Author Note:</strong>{" "}
                  {latestPayment.authorNote}
                </p>
              ) : null}

              {latestPayment.adminNote ? (
                <p className="mt-3 rounded-sm bg-paper px-3 py-2 text-xs text-ink-secondary">
                  <strong className="text-ink">Editorial Note:</strong>{" "}
                  {latestPayment.adminNote}
                </p>
              ) : null}

              {latestPayment.status === "pending_verification" ? (
                <div className="mt-4">
                  <PaymentVerificationActions
                    paymentId={latestPayment.id}
                    transactionId={latestPayment.transactionId}
                    compact
                  />
                </div>
              ) : null}
            </div>
          ) : null}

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
