"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import type { ReviewRecommendation } from "@/src/lib/reviewer/queries";

interface ReviewFormProps {
  paperId: string;
  initialComments: string;
  initialPrivateNote: string;
  initialRecommendation: ReviewRecommendation | null;
}

export function ReviewForm({
  paperId,
  initialComments,
  initialPrivateNote,
  initialRecommendation,
}: ReviewFormProps) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [privateNote, setPrivateNote] = useState(initialPrivateNote);
  const [recommendation, setRecommendation] = useState<ReviewRecommendation>(
    initialRecommendation ?? "accept"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    try {
      const res = await fetch(`/api/reviewer/reviews/${paperId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comments, privateNote, recommendation }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to submit review.");
      }

      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit review.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-sm border border-rule bg-surface p-6"
    >
      <h2 className="font-serif text-2xl font-semibold text-ink">
        Peer Review Evaluation
      </h2>

      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson"
        >
          {error}
        </div>
      ) : null}

      {saved ? (
        <div
          role="status"
          className="rounded-sm border border-ink/20 bg-stone px-4 py-3 text-sm text-ink"
        >
          Evaluation submitted successfully. Thank you for your review.
        </div>
      ) : null}

      <div>
        <label
          htmlFor="review-recommendation"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Recommendation
        </label>
        <select
          id="review-recommendation"
          value={recommendation}
          onChange={(e) =>
            setRecommendation(e.target.value as ReviewRecommendation)
          }
          className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
        >
          <option value="accept">Accept</option>
          <option value="minor_revision">Minor Revision</option>
          <option value="major_revision">Major Revision</option>
          <option value="reject">Reject</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="review-comments"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Comments to Author
        </label>
        <textarea
          id="review-comments"
          rows={6}
          required
          minLength={20}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Provide constructive, scholarly feedback for the author…"
          className="mt-1.5 w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="review-private"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Private Note to Editor (Not shared with author)
        </label>
        <textarea
          id="review-private"
          rows={3}
          value={privateNote}
          onChange={(e) => setPrivateNote(e.target.value)}
          placeholder="Optional confidential remarks for the editorial board…"
          className="mt-1.5 w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-sm bg-crimson px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-50"
      >
        {saving ? <Spinner /> : null}
        <span>{saving ? "Submitting Review…" : "Submit Review"}</span>
      </button>
    </form>
  );
}
