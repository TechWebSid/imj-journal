import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CitationPanel } from "@/src/components/papers/CitationPanel";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { siteConfig } from "@/src/config/site";
import { formatCitations, samplePapers } from "@/src/data/sample-papers";
import { getPublishedPaperBySlug } from "@/src/lib/public/papers";

interface PaperDetailProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return samplePapers.map((paper) => ({ slug: paper.slug }));
}

export async function generateMetadata({
  params,
}: PaperDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const paper = await getPublishedPaperBySlug(slug);
  if (!paper) return { title: "Paper Not Found" };

  return {
    title: paper.title,
    description: paper.abstract,
    openGraph: {
      title: paper.title,
      description: paper.abstract,
      type: "article",
    },
    other: {
      citation_title: paper.title,
      citation_journal_title: siteConfig.name,
      citation_publication_date: paper.publishedAt,
      citation_volume: String(paper.volume),
      citation_issue: String(paper.issue),
      citation_firstpage: paper.pages.split("–")[0] ?? "1",
      citation_lastpage: paper.pages.split("–")[1] ?? "1",
      citation_author: paper.authors.map((a) => a.name).join("; "),
      ...(paper.pdfUrl ? { citation_pdf_url: paper.pdfUrl } : {}),
    },
  };
}

async function PaperDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const paper = await getPublishedPaperBySlug(slug);

  if (!paper) {
    notFound();
  }

  const citations = formatCitations({ ...paper, isSample: true });
  const shareUrl = `${siteConfig.url}/papers/${paper.slug}`;

  return (
    <article className="editorial-container py-12 sm:py-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-ink-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-crimson">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/archive/${paper.volume}/${paper.issue}`}
              className="hover:text-crimson"
            >
              Vol. {paper.volume}, Issue {paper.issue}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-mono text-ink">{paper.paperId}</li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Main Reading Column */}
        <div className="lg:col-span-8">
          <div className="border-b border-rule pb-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-sm bg-crimson/10 px-2.5 py-1 font-mono font-semibold text-crimson">
                {paper.paperId}
              </span>
              <span className="font-medium text-ink-secondary">
                {paper.subject}
              </span>
              {paper.isSample ? (
                <span className="rounded-sm bg-stone px-2.5 py-1 font-medium uppercase tracking-wider text-ink-muted">
                  Sample Paper
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {paper.title}
            </h1>

            <div className="mt-6 space-y-2">
              {paper.authors.map((author) => (
                <div key={author.name} className="text-sm">
                  <span className="font-semibold text-ink">{author.name}</span>
                  {author.isCorresponding ? (
                    <span className="ml-2 rounded-sm bg-stone px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                      Corresponding Author
                    </span>
                  ) : null}
                  <p className="text-xs text-ink-muted">{author.affiliation}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-4 text-xs text-ink-muted">
              <span>
                <strong className="text-ink">Published:</strong> {paper.month}{" "}
                {paper.year}
              </span>
              <span>
                <strong className="text-ink">Volume / Issue:</strong> Vol.{" "}
                {paper.volume}, Issue {paper.issue}
              </span>
              <span>
                <strong className="text-ink">Pages:</strong> {paper.pages}
              </span>
            </div>
          </div>

          {/* Abstract */}
          <section className="mt-8">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Abstract
            </h2>
            <p className="mt-3 text-base leading-[1.8] text-ink-secondary">
              {paper.abstract}
            </p>
          </section>

          {/* Keywords */}
          <section className="mt-8 border-t border-rule pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Keywords
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {paper.keywords.map((kw) => (
                <Link
                  key={kw}
                  href={`/search?q=${encodeURIComponent(kw)}`}
                  className="rounded-sm border border-rule bg-surface px-3 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink"
                >
                  {kw}
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Side Panel */}
        <div className="lg:col-span-4">
          <CitationPanel
            paperId={paper.paperId}
            apa={citations.apa}
            mla={citations.mla}
            bibtex={citations.bibtex}
            shareUrl={shareUrl}
            paperTitle={paper.title}
            pdfUrl={paper.pdfUrl}
            isSample={paper.isSample}
          />
        </div>
      </div>
    </article>
  );
}

export default function PaperDetailPage({ params }: PaperDetailProps) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <PaperDetailContent params={params} />
    </Suspense>
  );
}
