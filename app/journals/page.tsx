import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { siteConfig } from "@/src/config/site";
import { getPublicJournals } from "@/src/lib/journals";

export const metadata: Metadata = {
  title: "Our Journals",
  description: `Explore subject-specific peer-reviewed journals published under ${siteConfig.name}.`,
};

async function JournalsGrid() {
  const journals = await getPublicJournals();

  return (
    <div className="mt-10 grid gap-5 md:grid-cols-2">
      {journals.map((journal) => (
        <article
          key={journal.slug}
          className="flex flex-col justify-between rounded-sm border border-rule bg-surface p-6 transition-colors hover:border-rule-strong"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="rounded-sm bg-stone px-2 py-0.5 font-mono font-semibold text-crimson">
                {journal.shortName}
              </span>
              <span className="text-ink-muted">
                e-ISSN: {journal.issnOnline}
              </span>
            </div>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
              <Link
                href={`/journals/${journal.slug}`}
                className="transition-colors hover:text-crimson"
              >
                {journal.name}
              </Link>
            </h2>
            {journal.description ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {journal.description}
              </p>
            ) : null}
            {journal.subjects.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {journal.subjects.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-sm border border-rule bg-paper px-2.5 py-0.5 text-xs text-ink-secondary"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-xs text-ink-muted">
            <span>
              {journal.editorialBoard.length} Editorial Board Member(s)
            </span>
            <Link
              href={`/journals/${journal.slug}`}
              className="inline-flex items-center gap-1.5 font-medium text-crimson hover:underline"
            >
              View Editorial Board & Papers
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function OurJournalsPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Peer-Reviewed Divisions
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Our Journals
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Select any specialized journal below to view its scope, dedicated
          Editorial Board &amp; peer-review panel, and published articles.
        </p>
      </div>

      <Suspense fallback={<PageHeaderSkeleton />}>
        <JournalsGrid />
      </Suspense>
    </section>
  );
}
