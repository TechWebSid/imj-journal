"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/src/components/ui/Spinner";

interface PaymentVerificationActionsProps {
  paymentId: string;
  transactionId: string;
  compact?: boolean;
}

export function PaymentVerificationActions({
  paymentId,
  transactionId,
  compact = false,
}: PaymentVerificationActionsProps) {
  const router = useRouter();
  const [adminNote, setAdminNote] = useState("");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async (action: "approve" | "reject") => {
    setError(null);
    if (action === "reject" && !adminNote.trim()) {
      setError("Please enter a reason before rejecting this payment.");
      return;
    }

    setBusy(action);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          note: adminNote.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to update payment verification.");
      }
      setAdminNote("");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update payment verification."
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className={
        compact
          ? "space-y-3 border-t border-rule pt-4"
          : "mt-4 space-y-3 border-t border-rule pt-4"
      }
    >
      {error ? (
        <p role="alert" className="text-xs font-medium text-crimson">
          {error}
        </p>
      ) : null}

      <div className={compact ? "space-y-2.5" : "flex flex-col gap-3 sm:flex-row sm:items-end"}>
        <div className="min-w-0 flex-1">
          <label
            htmlFor={`verify-note-${paymentId}`}
            className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted"
          >
            Verification Note / Rejection Reason
          </label>
          <input
            id={`verify-note-${paymentId}`}
            type="text"
            maxLength={500}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder={`Optional for approve, required for reject (UTR: ${transactionId})`}
            className="mt-1 h-9 w-full rounded-sm border border-rule-strong bg-paper px-3 text-xs text-ink focus:border-crimson focus:outline-none"
          />
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => handleAction("approve")}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-ink px-4 text-xs font-medium text-paper transition-colors hover:bg-ink-secondary disabled:opacity-50"
          >
            {busy === "approve" ? <Spinner /> : null}
            <span>
              {busy === "approve" ? "Verifying…" : "Verify & Approve"}
            </span>
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => handleAction("reject")}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-crimson/40 bg-surface px-4 text-xs font-medium text-crimson transition-colors hover:bg-crimson hover:text-white disabled:opacity-50"
          >
            {busy === "reject" ? <Spinner /> : null}
            <span>
              {busy === "reject" ? "Rejecting…" : "Reject Payment"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
