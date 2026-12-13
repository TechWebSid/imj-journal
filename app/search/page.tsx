import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/src/components/search/SearchClient";
import { PaperListSkeleton } from "@/src/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "Search Papers",
  description:
    "Search published research papers by title, author, keyword, paper ID, subject, year, or volume.",
};

export default function SearchPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Discovery & Indexing
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Search Publications
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
          Instant debounced search across titles, authors, keywords, and paper
          IDs with subject, year, and volume filters.
        </p>
      </div>

      <div className="mt-10">
        <Suspense fallback={<PaperListSkeleton count={4} />}>
          <SearchClient />
        </Suspense>
      </div>
    </section>
  );
}
