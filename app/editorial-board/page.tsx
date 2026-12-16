import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { siteConfig } from "@/src/config/site";
import { getPublicJournals } from "@/src/lib/journals";

export const metadata: Metadata = {
  title: "Editorial Board",
  description: `Journal-wise editorial leadership and peer-review panels for ${siteConfig.name}.`,
};

async function EditorialBoardContent() {
  const journals = await getPublicJournals();

  return (
    <div className="mt-10 space-y-10">
      {journals.map((journal) => (
        <div
          key={journal.slug}
          className="rounded-sm border border-rule bg-surface p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
            <div>
              <span className="font-mono text-xs font-semibold text-crimson">
                {journal.shortName} · e-ISSN {journal.issnOnline}
              </span>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
                <Link
                  href={`/journals/${journal.slug}`}
                  className="hover:text-crimson"
                >
                  {journal.name}
                </Link>
              </h2>
            </div>
            <Link
              href={`/journals/${journal.slug}`}
              className="text-xs font-medium text-crimson hover:underline"
            >
              View Journal Page →
            </Link>
          </div>

          {journal.editorialBoard.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">
              Editorial board members are currently being appointed for this
              journal.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {journal.editorialBoard.map((member) => (
                <div
                  key={member.id}
                  className="rounded-sm border border-rule bg-paper p-4"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-crimson">
                    {member.role}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-ink">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {member.affiliation}
                  </p>
                  {member.specialization ? (
                    <p className="mt-1 text-[11px] text-ink-muted">
                      {member.specialization}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function EditorialBoardPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Governance &amp; Peer Review
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Journal-wise Editorial Board
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Each IMJ journal is guided by an independent editorial panel
          responsible for double-blind peer review, plagiarism screening, and
          academic quality standards.
        </p>
      </div>

      <Suspense fallback={<PageHeaderSkeleton />}>
        <EditorialBoardContent />
      </Suspense>

      <div className="mt-10 rounded-sm border border-rule bg-stone/50 p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">
          Interested in joining as a Reviewer or Associate Editor?
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Reach out to our editorial office with your academic CV and subject
          area specialization.
        </p>
        <Link
          href="/contact"
          className="mt-4 inline-block text-sm font-medium text-crimson hover:underline"
        >
          Contact Editorial Office →
        </Link>
      </div>
    </section>
  );
}
