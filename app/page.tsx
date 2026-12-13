import Link from "next/link";
import { PaperCard } from "@/src/components/papers/PaperCard";
import { HeroSearchBar } from "@/src/components/search/HeroSearchBar";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { siteConfig } from "@/src/config/site";
import {
  getCurrentIssue,
  getPapersByIssue,
  samplePapers,
} from "@/src/data/sample-papers";

const PUBLISHING_STEPS = [
  {
    step: "01",
    title: "Submit Manuscript",
    description:
      "Authors submit DOC/DOCX manuscripts with metadata, keywords, and co-author details through a guided form.",
  },
  {
    step: "02",
    title: "Double-Blind Peer Review",
    description:
      "Domain reviewers evaluate originality, rigor, and clarity without seeing author identities.",
  },
  {
    step: "03",
    title: "Editorial Decision",
    description:
      "Editors synthesize reviewer recommendations to issue acceptance, revision requests, or rejection with notes.",
  },
  {
    step: "04",
    title: "Fee & Copyright",
    description:
      "Upon acceptance, authors complete the processing charge and sign the digital copyright agreement.",
  },
  {
    step: "05",
    title: "Publish & Certify",
    description:
      "The final PDF is assigned to a volume and issue with verifiable author certificates and Scholar indexing.",
  },
] as const;

export default function HomePage() {
  const currentIssue = getCurrentIssue();
  const latestPapers = samplePapers.slice(0, 4);
  const currentIssuePapers = getPapersByIssue(
    currentIssue.volume,
    currentIssue.number
  ).slice(0, 2);

  return (
    <div className="animate-fade-up">
      {/* Editorial Hero */}
      <section className="border-b border-rule bg-surface">
        <div className="editorial-container py-16 sm:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
              Open-Access Peer-Reviewed Journal · Vol. {currentIssue.volume},
              Issue {currentIssue.number}
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Rigorous scholarship, published with editorial clarity.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-secondary">
              {siteConfig.description}
            </p>

            <div className="mt-8">
              <HeroSearchBar />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href={siteConfig.navigation.actions.submit.href}
                className="inline-flex items-center gap-2 rounded-sm bg-crimson px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
              >
                Submit Paper
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/author-guidelines"
                className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-paper px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-stone"
              >
                Author Guidelines
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects Grid */}
      <section className="editorial-container py-14 sm:py-18">
        <div className="flex flex-col justify-between gap-4 border-b border-rule pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Disciplines
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
              Subjects Covered
            </h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-crimson hover:underline"
          >
            Browse all subjects
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.subjects.map((subject) => (
            <Link
              key={subject}
              href={`/search?subject=${encodeURIComponent(subject)}`}
              className="group flex items-center justify-between rounded-sm border border-rule bg-surface px-4 py-3.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-stone/50"
            >
              <span>{subject}</span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-crimson" />
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Publications (Sample Data) */}
      <section className="border-t border-rule bg-stone/40 py-14 sm:py-18">
        <div className="editorial-container">
          <div className="flex flex-col justify-between gap-4 border-b border-rule pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
                Sample Publications
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
                Latest Research Papers
              </h2>
            </div>
            <Link
              href="/current-issue"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-crimson"
            >
              View Current Issue
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {latestPapers.map((paper) => (
              <PaperCard key={paper.paperId} paper={paper} />
            ))}
          </div>
        </div>
      </section>

      {/* How Publishing Works Timeline */}
      <section className="border-t border-rule bg-surface py-14 sm:py-18">
        <div className="editorial-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Editorial Workflow
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
              How Publishing Works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              A transparent, step-by-step scholarly workflow from manuscript
              submission to archival publication.
            </p>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-5">
            {PUBLISHING_STEPS.map((item) => (
              <li
                key={item.step}
                className="relative border-t-2 border-ink pt-4"
              >
                <span className="font-mono text-xs font-semibold text-crimson">
                  {item.step}
                </span>
                <h3 className="mt-2 font-serif text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Current Issue & Call for Papers */}
      <section className="border-t border-rule py-14 sm:py-18">
        <div className="editorial-container grid gap-8 lg:grid-cols-12">
          <div className="rounded-sm border border-rule bg-surface p-7 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Current Issue (Sample)
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Volume {currentIssue.volume}, Issue {currentIssue.number} —{" "}
              {currentIssue.month} {currentIssue.year}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {currentIssue.summary}
            </p>

            <div className="mt-6 space-y-3 border-t border-rule pt-5">
              {currentIssuePapers.map((p) => (
                <Link
                  key={p.paperId}
                  href={`/papers/${p.slug}`}
                  className="block rounded-sm border border-rule bg-paper p-4 transition-colors hover:border-ink"
                >
                  <span className="font-mono text-xs text-crimson">
                    {p.paperId} · pp. {p.pages}
                  </span>
                  <h3 className="mt-1 font-serif text-base font-semibold text-ink">
                    {p.title}
                  </h3>
                </Link>
              ))}
            </div>

            <div className="mt-6">
              <Link
                href="/current-issue"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-crimson hover:underline"
              >
                Explore full issue
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Call for Papers */}
          <div className="flex flex-col justify-between rounded-sm bg-ink p-8 text-paper lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-paper/70">
                Call for Papers
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-paper">
                Inviting original research for our upcoming issue.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-paper/80">
                We welcome unpublished original research articles, review
                papers, and technical notes. Processing fee of{" "}
                <strong className="font-semibold text-white">
                  {siteConfig.processingCharge.formatted}
                </strong>{" "}
                applies only after peer-review acceptance.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={siteConfig.navigation.actions.submit.href}
                className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
              >
                Submit Manuscript
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/call-for-papers"
                className="inline-flex items-center rounded-sm border border-paper/30 px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-paper/10"
              >
                Read Details
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
