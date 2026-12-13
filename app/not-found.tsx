import Link from "next/link";
import { ArrowRightIcon, SearchIcon } from "@/src/components/ui/icons";

export default function NotFound() {
  return (
    <section className="editorial-container py-20 sm:py-28">
      <div className="mx-auto max-w-2xl border-t-2 border-ink pt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          404 — Page Not Found
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          The requested page or manuscript could not be located.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary">
          It may have been moved, archived under a different volume, or the URL
          may contain a typographical error.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink-secondary"
          >
            Return to Journal Home
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-stone"
          >
            <SearchIcon className="h-4 w-4" />
            Search Archive
          </Link>
        </div>
      </div>
    </section>
  );
}
