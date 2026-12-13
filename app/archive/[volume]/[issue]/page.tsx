import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PaperCard } from "@/src/components/papers/PaperCard";
import { EmptyState } from "@/src/components/ui/States";
import {
  getIssue,
  getPapersByIssue,
  sampleIssues,
} from "@/src/data/sample-papers";

interface IssuePageProps {
  params: Promise<{ volume: string; issue: string }>;
}

export function generateStaticParams() {
  return sampleIssues.map((i) => ({
    volume: String(i.volume),
    issue: String(i.number),
  }));
}

export async function generateMetadata({
  params,
}: IssuePageProps): Promise<Metadata> {
  const { volume, issue } = await params;
  return {
    title: `Volume ${volume}, Issue ${issue}`,
    description: `Published sample papers in Volume ${volume}, Issue ${issue}.`,
  };
}

export default async function IssueDetailPage({ params }: IssuePageProps) {
  const { volume, issue } = await params;
  const volNum = Number(volume);
  const issueNum = Number(issue);
  const issueObj = getIssue(volNum, issueNum);

  if (!issueObj) {
    notFound();
  }

  const papers = getPapersByIssue(volNum, issueNum);

  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="border-b border-rule pb-8">
        <Link
          href="/archive"
          className="text-xs font-medium uppercase tracking-widest text-ink-muted hover:text-crimson"
        >
          ← Back to Archive
        </Link>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ink">
          Volume {issueObj.volume}, Issue {issueObj.number} — {issueObj.month}{" "}
          {issueObj.year}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
          {issueObj.summary}
        </p>
      </div>

      <div className="mt-10">
        {papers.length === 0 ? (
          <EmptyState
            title="No papers in this issue"
            description="Sample papers for this issue have not been added yet."
            actionLabel="Return to Archive"
            actionHref="/archive"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {papers.map((paper) => (
              <PaperCard key={paper.paperId} paper={paper} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
