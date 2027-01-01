"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import type { AdminUserRecord } from "@/src/lib/admin/queries";
import type { PaperStatus } from "@/src/lib/papers";

interface SubmissionActionsProps {
  paperId: string;
  currentStatus: PaperStatus;
  reviewers: AdminUserRecord[];
}

export function SubmissionActions({
  paperId,
  currentStatus,
  reviewers,
}: SubmissionActionsProps) {
  const router = useRouter();
  const [selectedReviewer, setSelectedReviewer] = useState(
    reviewers[0]?.uid ?? ""
  );
  const DECISION_STATUSES: PaperStatus[] = [
    "under_review",
    "revision_requested",
    "accepted",
    "rejected",
  ];
  const [decisionStatus, setDecisionStatus] = useState<PaperStatus>(
    DECISION_STATUSES.includes(currentStatus) ? currentStatus : "under_review"
  );
  const [decisionNote, setDecisionNote] = useState("");
  const [busy, setBusy] = useState<"assign" | "decision" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedReviewer) return;
    setError(null);
    setMessage(null);
    setBusy("assign");
    try {
      const res = await fetch(`/api/admin/papers/${paperId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewerUid: selectedReviewer }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to assign reviewer.");
      setMessage("Reviewer assigned and paper moved to Under Review.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assignment failed.");
    } finally {
      setBusy(null);
    }
  };

  const handleDecision = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy("decision");
    try {
      const res = await fetch(`/api/admin/papers/${paperId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: decisionStatus, note: decisionNote }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to save decision.");
      setMessage("Editorial decision recorded in paper history.");
      setDecisionNote("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Decision failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson"
        >
          {error}
        </div>
      ) : null}
      {message ? (
        <div
          role="status"
          className="rounded-sm border border-ink/20 bg-stone px-4 py-3 text-sm text-ink"
        >
          {message}
        </div>
      ) : null}

      {/* Assign Reviewer */}
      <form
        onSubmit={handleAssign}
        className="space-y-4 rounded-sm border border-rule bg-surface p-6"
      >
        <h2 className="font-serif text-xl font-semibold text-ink">
          Assign Reviewer
        </h2>
        {reviewers.length === 0 ? (
          <p className="text-xs text-ink-muted">
            No users with the Reviewer role yet. Promote a user in Admin →
            Users first.
          </p>
        ) : (
          <>
            <select
              value={selectedReviewer}
              onChange={(e) => setSelectedReviewer(e.target.value)}
              className="h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
            >
              {reviewers.map((r) => (
                <option key={r.uid} value={r.uid}>
                  {r.name} ({r.email})
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy !== null}
              className="inline-flex items-center gap-2 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-secondary disabled:opacity-50"
            >
              {busy === "assign" ? <Spinner /> : null}
              <span>{busy === "assign" ? "Assigning…" : "Assign Reviewer"}</span>
            </button>
          </>
        )}
      </form>

      {/* Editorial Decision */}
      <form
        onSubmit={handleDecision}
        className="space-y-4 rounded-sm border border-rule bg-surface p-6"
      >
        <h2 className="font-serif text-xl font-semibold text-ink">
          Editorial Decision
        </h2>
        <select
          value={decisionStatus}
          onChange={(e) => setDecisionStatus(e.target.value as PaperStatus)}
          className="h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
        >
          <option value="under_review">Under Review</option>
          <option value="revision_requested">Request Revision</option>
          <option value="accepted">Accept Manuscript</option>
          <option value="rejected">Reject Manuscript</option>
        </select>

        <textarea
          rows={4}
          required
          value={decisionNote}
          onChange={(e) => setDecisionNote(e.target.value)}
          placeholder="Decision note shown in author status timeline…"
          className="w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink"
        />

        <button
          type="submit"
          disabled={busy !== null}
          className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2 text-xs font-medium text-white hover:bg-crimson-hover disabled:opacity-50"
        >
          {busy === "decision" ? <Spinner /> : null}
          <span>
            {busy === "decision" ? "Saving Decision…" : "Save Editorial Decision"}
          </span>
        </button>
      </form>
    </div>
  );
}
