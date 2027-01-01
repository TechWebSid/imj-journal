import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthorShell } from "@/src/components/author/AuthorShell";
import { CopyrightForm } from "@/src/components/author/CopyrightForm";
import { PaymentCard } from "@/src/components/author/PaymentCard";
import { RevisionUpload } from "@/src/components/author/RevisionUpload";
import { StatusTimeline } from "@/src/components/author/StatusTimeline";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { requireServerUser } from "@/src/lib/auth/session";
import { getAuthorPaperDetail } from "@/src/lib/author/queries";

export const metadata: Metadata = {
  title: "Paper Status & Timeline",
  description: "Detailed editorial status timeline for your manuscript.",
};

async function PaperStatusContent({
  params,
}: {
  params: Promise<{ paperId: string }>;
}) {
  const { paperId } = await params;
  const user = await requireServerUser(["author", "admin"]);
  const { paper, history, latestPayment } = await getAuthorPaperDetail(
    user.uid,
    paperId,
    user.role === "admin"
  );

  if (!paper) {
    notFound();
  }

  return (
    <AuthorShell
      user={user}
      title={paper.title}
      subtitle={`${paper.paperId} · ${paper.subject}`}
    >
      <div className="mb-6">
        <Link
          href="/author/papers"
          className="text-xs font-medium uppercase tracking-widest text-ink-muted hover:text-crimson"
        >
          ← Back to My Papers
        </Link>
      </div>

      <div className="space-y-8">
        <StatusTimeline currentStatus={paper.status} history={history} />

        {paper.status === "revision_requested" ? (
          <RevisionUpload paperId={paper.paperId} />
        ) : null}

        {paper.status === "accepted" || paper.status === "payment_pending" ? (
          <PaymentCard
            paperId={paper.paperId}
            paperStatus={paper.status}
            defaultPayerName={user.name}
            latestPayment={latestPayment}
          />
        ) : null}

        {paper.status === "payment_done" ? (
          <CopyrightForm paperId={paper.paperId} paperTitle={paper.title} />
        ) : null}

        <div className="rounded-sm border border-rule bg-surface p-6">
          <h2 className="font-serif text-xl font-semibold text-ink">
            Manuscript Details
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {paper.abstract}
          </p>
          {paper.manuscriptFile ? (
            <p className="mt-4 font-mono text-xs text-ink-muted">
              Latest File: {paper.manuscriptFile.fileName}
            </p>
          ) : null}

          {paper.status === "published" && paper.finalPdf?.url ? (
            <div className="mt-5 flex flex-wrap gap-3 border-t border-rule pt-4">
              <a
                href={`/api/papers/${paper.paperId}/pdf`}
                download={`${paper.paperId}.pdf`}
                className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-xs font-medium text-white hover:bg-crimson-hover"
              >
                Download Published PDF
              </a>
              <Link
                href={`/papers/${paper.slug}`}
                className="rounded-sm border border-rule-strong bg-paper px-5 py-2.5 text-xs font-medium text-ink hover:bg-stone"
              >
                View Public Article Page
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </AuthorShell>
  );
}

export default function AuthorPaperDetailPage({
  params,
}: {
  params: Promise<{ paperId: string }>;
}) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <PaperStatusContent params={params} />
    </Suspense>
  );
}
