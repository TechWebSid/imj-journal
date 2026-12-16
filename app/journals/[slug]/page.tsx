import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PaperCard } from "@/src/components/papers/PaperCard";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { getJournalBySlug } from "@/src/lib/journals";
import { getPublishedPapers } from "@/src/lib/public/papers";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const journal = await getJournalBySlug(slug);
  if (!journal) return { title: "Journal Not Found" };
  return {
    title: journal.name,
    description: journal.description,
  };
}

async function JournalDetailContent({ slug }: { slug: string }) {
  const [journal, allPapers] = await Promise.all([
    getJournalBySlug(slug),
    getPublishedPapers(),
  ]);

  if (!journal) notFound();

  const matchingPapers = allPapers.filter((p) => {
    const bySubject =
      journal.subjects.length === 0 || journal.subjects.includes(p.subject);
    return bySubject;
  });

  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="border-b border-rule pb-8">
        <Link
          href="/journals"
          className="text-xs font-semibold uppercase tracking-widest text-ink-muted hover:text-crimson"
        >
          ← All Journals
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="rounded-sm bg-stone px-2.5 py-1 font-mono text-xs font-semibold text-crimson">
            {journal.shortName}
          </span>
          <span className="text-xs text-ink-muted">
            ISSN (Online): {journal.issnOnline} · ISSN (Print):{" "}
            {journal.issnPrint}
          </span>
        </div>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          {journal.name}
        </h1>
        {journal.description ? (
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-secondary">
            {journal.description}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/author/submit?journal=${encodeURIComponent(journal.slug)}`}
            className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white hover:bg-crimson-hover"
          >
            Submit Paper to This Journal
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/author-guidelines"
            className="inline-flex items-center rounded-sm border border-rule-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:bg-stone"
          >
            Author Guidelines
          </Link>
        </div>
      </div>

      {/* Journal-wise Editorial Board */}
      <div className="mt-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Peer Review & Governance
        </p>
        <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
          Editorial Board ({journal.editorialBoard.length})
        </h2>

        {journal.editorialBoard.length === 0 ? (
          <p className="mt-4 rounded-sm border border-rule bg-surface p-5 text-sm text-ink-muted">
            Editorial board members for this journal are being updated by the
            Editorial Office.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {journal.editorialBoard.map((member) => (
              <div
                key={member.id}
                className="rounded-sm border border-rule bg-surface p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
                  {member.role}
                </p>
                <h3 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                  {member.name}
                </h3>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  {member.affiliation}
                </p>
                {member.specialization ? (
                  <p className="mt-2 text-xs text-ink-muted">
                    Focus: {member.specialization}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Published Papers in This Journal */}
      <div className="mt-14 border-t border-rule pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              Published Archive
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              Recent Papers in {journal.shortName}
            </h2>
          </div>
          <Link
            href="/search"
            className="text-sm font-medium text-crimson hover:underline"
          >
            Search All Papers →
          </Link>
        </div>

        {matchingPapers.length === 0 ? (
          <p className="mt-5 rounded-sm border border-rule bg-surface p-6 text-sm text-ink-muted">
            No published papers in this subject scope yet.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {matchingPapers.slice(0, 6).map((paper) => (
              <PaperCard key={paper.paperId} paper={paper} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default async function JournalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <JournalDetailContentWrapper params={params} />
    </Suspense>
  );
}

async function JournalDetailContentWrapper({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <JournalDetailContent slug={slug} />;
}
