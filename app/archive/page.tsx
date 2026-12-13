import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { sampleIssues } from "@/src/data/sample-papers";

export const metadata: Metadata = {
  title: "Archive",
  description: "Explore past volumes and issues published in the journal.",
};

export default function ArchivePage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Journal Archive · Sample Data
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Volumes & Issues
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
          Browse published volumes chronologically. All records below are
          sample placeholders until live publishing is enabled.
        </p>
      </div>

      <div className="mt-10 space-y-5">
        {sampleIssues.map((issue) => (
          <div
            key={`${issue.volume}-${issue.number}`}
            className="flex flex-col justify-between gap-4 rounded-sm border border-rule bg-surface p-6 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-crimson">
                  Vol. {issue.volume} · Issue {issue.number}
                </span>
                {issue.isCurrent ? (
                  <span className="rounded-sm bg-ink px-2 py-0.5 text-[11px] font-medium text-paper">
                    Current Issue
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
                {issue.month} {issue.year}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
                {issue.summary}
              </p>
            </div>

            <Link
              href={`/archive/${issue.volume}/${issue.number}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-stone"
            >
              View {issue.paperCount} Papers
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
