import type { Metadata } from "next";
import Link from "next/link";
import { DownloadButton } from "@/src/components/ui/DownloadButton";
import { ArrowRightIcon } from "@/src/components/ui/icons";

export const metadata: Metadata = {
  title: "Paper Format",
  description: "Download the manuscript format template and review layout specifications.",
};

export default function PaperFormatPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Manuscript Template
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Paper Format Download
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Use the standard structure below when preparing your DOC or DOCX
          manuscript (maximum file size: 10 MB).
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="rounded-sm border border-rule bg-surface p-7 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Formatting Checklist
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-secondary">
            <li>• Page Size: A4, 1-inch (25.4 mm) margins on all sides</li>
            <li>• Font: Times New Roman or serif equivalent, 11 pt body text</li>
            <li>• Line Spacing: 1.15 with clear paragraph separation</li>
            <li>• File Type: Microsoft Word (.doc or .docx), max 10 MB</li>
            <li>
              • Blind Review: Omit author names, emails, and institutions from
              the uploaded document
            </li>
          </ul>

          <div className="mt-7 flex flex-wrap gap-3">
            <DownloadButton
              href="/api/templates/manuscript-docx"
              fileName="IMJ-Manuscript-Template.docx"
              label="Download IMJ Template (.docx)"
              loadingLabel="Generating Template…"
              className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-60"
            />
            <Link
              href="/author/submit"
              className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-paper px-5 py-2.5 text-sm font-medium text-ink hover:bg-stone"
            >
              Submit Paper
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-sm border border-rule bg-stone/50 p-6 lg:col-span-5">
          <h2 className="font-serif text-xl font-semibold text-ink">
            Need Help?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Review the complete Author Guidelines or contact the editorial
            office if you have questions regarding figures, tables, or citations.
          </p>
          <div className="mt-4 flex flex-col gap-2 text-sm">
            <Link
              href="/author-guidelines"
              className="font-medium text-crimson hover:underline"
            >
              Read Author Guidelines →
            </Link>
            <Link
              href="/contact"
              className="font-medium text-ink hover:text-crimson"
            >
              Contact Editorial Office →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
