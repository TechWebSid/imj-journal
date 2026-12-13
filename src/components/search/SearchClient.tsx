"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { siteConfig } from "@/src/config/site";
import { searchSamplePapers } from "@/src/data/sample-papers";
import { useDebounce } from "@/src/hooks/useDebounce";
import { PaperCard } from "../papers/PaperCard";
import { SearchIcon } from "../ui/icons";
import { PaperListSkeleton } from "../ui/Skeletons";
import { EmptyState } from "../ui/States";

export function SearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const initialQuery = searchParams.get("q") ?? "";
  const initialSubject = searchParams.get("subject") ?? "";
  const initialYear = searchParams.get("year") ?? "";
  const initialVolume = searchParams.get("volume") ?? "";
  const initialPage = Number(searchParams.get("page") ?? "1") || 1;

  const [queryInput, setQueryInput] = useState(initialQuery);
  const [subject, setSubject] = useState(initialSubject);
  const [year, setYear] = useState(initialYear);
  const [volume, setVolume] = useState(initialVolume);
  const [page, setPage] = useState(initialPage);

  const debouncedQuery = useDebounce(queryInput, 250);

  // Sync URL query params cleanly without blocking UI typing
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
    if (subject) params.set("subject", subject);
    if (year) params.set("year", year);
    if (volume) params.set("volume", volume);
    if (page > 1) params.set("page", String(page));

    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `/search?${qs}` : "/search", { scroll: false });
    });
  }, [debouncedQuery, subject, year, volume, page, router]);

  const results = useMemo(
    () =>
      searchSamplePapers({
        query: debouncedQuery,
        subject,
        year: year ? Number(year) : undefined,
        volume: volume ? Number(volume) : undefined,
        page,
        pageSize: 6,
      }),
    [debouncedQuery, subject, year, volume, page]
  );

  const handleReset = () => {
    setQueryInput("");
    setSubject("");
    setYear("");
    setVolume("");
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Search & Filter Controls */}
      <div className="rounded-sm border border-rule bg-surface p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <label htmlFor="paper-search" className="sr-only">
              Search papers
            </label>
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="paper-search"
              type="search"
              value={queryInput}
              onChange={(e) => {
                setQueryInput(e.target.value);
                setPage(1);
              }}
              placeholder="Title, author, keyword, or ID (e.g. IMJ-2026-0001)…"
              className="h-11 w-full rounded-sm border border-rule-strong bg-paper pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="subject-filter" className="sr-only">
              Filter by subject
            </label>
            <select
              id="subject-filter"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
            >
              <option value="">All Subjects</option>
              {siteConfig.subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 md:col-span-3">
            <div>
              <label htmlFor="year-filter" className="sr-only">
                Filter by year
              </label>
              <select
                id="year-filter"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
              >
                <option value="">All Years</option>
                <option value="2026">2026</option>
              </select>
            </div>
            <div>
              <label htmlFor="volume-filter" className="sr-only">
                Filter by volume
              </label>
              <select
                id="volume-filter"
                value={volume}
                onChange={(e) => {
                  setVolume(e.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
              >
                <option value="">All Volumes</option>
                <option value="1">Vol. 1</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 text-xs text-ink-muted">
          <span>
            Showing{" "}
            <strong className="font-medium text-ink">{results.total}</strong>{" "}
            {results.total === 1 ? "sample paper" : "sample papers"}
            {isPending ? " · Updating…" : ""}
          </span>
          {queryInput || subject || year || volume ? (
            <button
              type="button"
              onClick={handleReset}
              className="font-medium text-crimson hover:underline"
            >
              Clear all filters
            </button>
          ) : null}
        </div>
      </div>

      {/* Results */}
      {isPending && results.items.length === 0 ? (
        <PaperListSkeleton count={4} />
      ) : results.items.length === 0 ? (
        <EmptyState
          title="No matching papers found"
          description="Try broadening your search terms or clearing one of the subject, year, or volume filters."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {results.items.map((paper) => (
              <PaperCard key={paper.paperId} paper={paper} />
            ))}
          </div>

          {results.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-rule pt-6 text-sm">
              <span className="text-ink-muted">
                Page {results.page} of {results.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={results.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-sm border border-rule-strong bg-surface px-4 py-2 font-medium text-ink disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={results.page >= results.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(results.totalPages, p + 1))
                  }
                  className="rounded-sm border border-rule-strong bg-surface px-4 py-2 font-medium text-ink disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
