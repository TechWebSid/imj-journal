import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/src/components/ui/icons";

export const metadata: Metadata = {
  title: "Author Guidelines",
  description:
    "Manuscript preparation, formatting, and submission guidelines for authors.",
};

const GUIDELINES = [
  {
    title: "1. Manuscript Preparation",
    body: "Prepare your manuscript in Microsoft Word (DOC or DOCX format, maximum 10 MB). Ensure clear section headings: Title, Abstract, Keywords, Introduction, Methodology, Results & Discussion, Conclusion, and References.",
  },
  {
    title: "2. Blind Review Compliance",
    body: "To support double-blind peer review, avoid embedding author names, emails, or institutional identifiers inside the manuscript body. Author details are collected separately in the submission form.",
  },
  {
    title: "3. Originality & Plagiarism",
    body: "Submitted work must be original, unpublished, and not under simultaneous review elsewhere. Properly cite all prior work, datasets, and third-party figures.",
  },
  {
    title: "4. References & Citations",
    body: "Use consistent academic citation formatting (APA or IEEE style) throughout the manuscript and verify that every in-text citation appears in the reference list.",
  },
] as const;

export default function AuthorGuidelinesPage() {
  return (
    <article className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          For Authors
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Author Guidelines
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Please review these formatting and ethical requirements before
          submitting your manuscript.
        </p>
      </div>

      <div className="mt-10 max-w-3xl space-y-8">
        {GUIDELINES.map((item) => (
          <section key={item.title} className="border-b border-rule pb-6">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {item.title}
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-ink-secondary">
              {item.body}
            </p>
          </section>
        ))}

        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/paper-format"
            className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-stone"
          >
            Download Paper Format
          </Link>
          <Link
            href="/author/submit"
            className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
          >
            Proceed to Submission
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
