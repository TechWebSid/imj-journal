import type { PaperHistoryEntry } from "@/src/lib/author/queries";
import type { PaperStatus } from "@/src/lib/papers";

const STATUS_LABELS: Record<PaperStatus, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  revision_requested: "Revision Requested",
  rejected: "Rejected",
  accepted: "Accepted",
  payment_pending: "Payment Under Verification",
  payment_done: "Payment Completed",
  copyright_signed: "Copyright Signed",
  published: "Published",
};

const MILESTONES: { key: PaperStatus; label: string }[] = [
  { key: "submitted", label: "Submitted" },
  { key: "under_review", label: "Peer Review" },
  { key: "accepted", label: "Accepted" },
  { key: "payment_done", label: "Fee Paid" },
  { key: "copyright_signed", label: "Copyright" },
  { key: "published", label: "Published" },
];

const STATUS_RANK: Record<PaperStatus, number> = {
  submitted: 0,
  under_review: 1,
  revision_requested: 1,
  rejected: 1,
  accepted: 2,
  payment_pending: 2,
  payment_done: 3,
  copyright_signed: 4,
  published: 5,
};

export function StatusBadge({ status }: { status: PaperStatus }) {
  const tone =
    status === "published" || status === "accepted"
      ? "bg-ink text-paper"
      : status === "rejected"
        ? "bg-crimson text-white"
        : status === "revision_requested"
          ? "border border-crimson/40 bg-crimson/10 text-crimson"
          : status === "payment_pending"
            ? "border border-ink/30 bg-stone text-ink"
            : "bg-stone text-ink";

  return (
    <span
      className={`inline-flex items-center rounded-sm px-2.5 py-1 text-xs font-medium ${tone}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function StatusTimeline({
  currentStatus,
  history,
}: {
  currentStatus: PaperStatus;
  history: PaperHistoryEntry[];
}) {
  const rank = STATUS_RANK[currentStatus] ?? 0;

  return (
    <div className="space-y-8">
      {/* Progress Track */}
      <div className="rounded-sm border border-rule bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-ink">
            Editorial Progress
          </h2>
          <StatusBadge status={currentStatus} />
        </div>

        <ol className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {MILESTONES.map((step, idx) => {
            const reached = currentStatus !== "rejected" && rank >= idx;
            const isCurrent = rank === idx;

            return (
              <li
                key={step.key}
                className={`border-t-2 pt-3 transition-colors duration-300 ${
                  reached
                    ? isCurrent
                      ? "border-crimson"
                      : "border-ink"
                    : "border-rule"
                }`}
              >
                <span className="font-mono text-[11px] text-ink-muted">
                  0{idx + 1}
                </span>
                <p
                  className={`mt-0.5 text-xs font-semibold ${
                    reached ? "text-ink" : "text-ink-muted"
                  }`}
                >
                  {step.label}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Chronological History Log */}
      <div className="rounded-sm border border-rule bg-surface p-6">
        <h3 className="font-serif text-xl font-semibold text-ink">
          Status History
        </h3>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No history entries recorded yet.
          </p>
        ) : (
          <ol className="mt-5 space-y-5 border-l border-rule-strong pl-5">
            {history.map((entry, idx) => (
              <li
                key={entry.id}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="relative animate-fade-up"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-crimson"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={entry.status} />
                  <time
                    dateTime={entry.atIso}
                    className="font-mono text-xs text-ink-muted"
                  >
                    {new Date(entry.atIso).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                </div>
                {entry.note ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    {entry.note}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
