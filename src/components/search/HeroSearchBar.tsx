"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SearchIcon } from "../ui/icons";

export function HeroSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search"
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search published research papers"
      className="flex w-full max-w-2xl flex-col gap-2.5 sm:flex-row"
    >
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, author, keyword, or paper ID (e.g. IMJ-2026-0001)…"
          className="h-12 w-full rounded-sm border border-rule-strong bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="h-12 shrink-0 rounded-sm bg-ink px-6 text-sm font-medium text-paper transition-colors hover:bg-ink-secondary"
      >
        Search
      </button>
    </form>
  );
}
