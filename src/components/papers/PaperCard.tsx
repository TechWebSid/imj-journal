import Link from "next/link";
import type { PublicPaper } from "@/src/lib/public/papers";
import { ArrowRightIcon } from "../ui/icons";

interface PaperCardProps {
  paper: PublicPaper;
  compact?: boolean;
}

export function PaperCard({ paper, compact = false }: PaperCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-sm border border-rule bg-surface p-6 transition-colors hover:border-rule-strong [content-visibility:auto] [contain-intrinsic-size:240px]">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-medium text-crimson">
            {paper.paperId}
          </span>
          <span className="text-rule-strong" aria-hidden="true">
            •
          </span>
          <span className="font-medium text-ink-secondary">{paper.subject}</span>
          {paper.isSample ? (
            <span className="ml-auto rounded-sm bg-stone px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Sample
            </span>
          ) : null}
        </div>

        <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-crimson">
          <Link href={`/papers/${paper.slug}`} className="focus:outline-none">
            {paper.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-sm text-ink-secondary">
          {paper.authors.map((a) => a.name).join(", ")}
        </p>

        {!compact ? (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {paper.abstract}
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-xs text-ink-muted">
        <span>
          Vol. {paper.volume}, Issue {paper.issue} ({paper.month} {paper.year})
          {" · "}pp. {paper.pages}
        </span>

        <Link
          href={`/papers/${paper.slug}`}
          className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors group-hover:text-crimson"
        >
          Read Paper
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
