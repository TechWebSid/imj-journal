import Link from "next/link";
import { AlertCircleIcon, ArrowRightIcon, InboxIcon } from "./icons";

interface LoadingStateProps {
  label?: string;
  compact?: boolean;
}

export function LoadingState({
  label = "Loading editorial content…",
  compact = false,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center text-center ${
        compact ? "py-10" : "py-20"
      }`}
    >
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-rule-strong border-t-crimson" />
      <p className="mt-4 text-sm tracking-wide text-ink-muted">{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="rounded-sm border border-rule bg-surface px-6 py-14 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone text-ink-secondary">
        <InboxIcon className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <div className="mt-6">
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 rounded-sm bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink-secondary"
          >
            {actionLabel}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  homeHref?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this section right now. Please try again or return to the journal home.",
  onRetry,
  homeHref = "/",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-sm border border-rule bg-surface px-6 py-14 text-center"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-crimson/10 text-crimson">
        <AlertCircleIcon className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-sm bg-crimson px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
          >
            Try Again
          </button>
        ) : null}
        <Link
          href={homeHref}
          className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-paper px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-stone"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
