import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { siteConfig } from "@/src/config/site";

export const metadata: Metadata = {
  title: "Call for Papers",
  description: `Submit original research manuscripts to ${siteConfig.name}.`,
};

export default function CallForPapersPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Open Submissions
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Call for Papers
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          {siteConfig.name} invites original research articles, review papers,
          and technical notes for the upcoming volume.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Eligible Subject Areas
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {siteConfig.subjects.map((subject) => (
              <div
                key={subject}
                className="rounded-sm border border-rule bg-surface px-4 py-3 text-sm font-medium text-ink"
              >
                {subject}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-sm bg-ink p-7 text-paper lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-paper">
            Ready to Submit?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-paper/80">
            Prepare your manuscript in DOC or DOCX format (up to 10 MB)
            following the journal template, then submit online for double-blind
            review.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/author/submit"
              className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
            >
              Submit Paper
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/paper-format"
              className="inline-flex items-center rounded-sm border border-paper/30 px-4 py-2.5 text-sm font-medium text-paper hover:bg-paper/10"
            >
              Paper Format
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
