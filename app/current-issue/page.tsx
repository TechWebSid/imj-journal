import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PaperCard } from "@/src/components/papers/PaperCard";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { PaperListSkeleton } from "@/src/components/ui/Skeletons";
import { getCurrentIssue } from "@/src/data/sample-papers";
import { getPublishedPapers } from "@/src/lib/public/papers";

export const metadata: Metadata = {
  title: "Current Issue",
  description: "Browse the latest published issue and research papers.",
};

async function CurrentIssueContent() {
  const papers = await getPublishedPapers();
  const hasLive = papers.some((p) => !p.isSample);
  const sampleIssue = getCurrentIssue();
  const latest = hasLive ? papers[0] : null;

  return (
    <>
      <div className="border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Current Issue {hasLive ? "· Published" : "· Sample Data"}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          {latest
            ? `Volume ${latest.volume}, Issue ${latest.issue} (${latest.month} ${latest.year})`
            : `Volume ${sampleIssue.volume}, Issue ${sampleIssue.number} (${sampleIssue.month} ${sampleIssue.year})`}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
          {hasLive
            ? "Open-access peer-reviewed research articles published in the latest issue."
            : sampleIssue.summary}
        </p>
        <div className="mt-5">
          <Link
            href="/archive"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-crimson"
          >
            Browse Past Volumes & Issues
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {papers.map((paper) => (
          <PaperCard key={paper.paperId} paper={paper} />
        ))}
      </div>
    </>
  );
}

export default function CurrentIssuePage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <Suspense fallback={<PaperListSkeleton count={4} />}>
        <CurrentIssueContent />
      </Suspense>
    </section>
  );
}
