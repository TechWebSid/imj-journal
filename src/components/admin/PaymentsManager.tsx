"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PaymentVerificationActions } from "@/src/components/admin/PaymentVerificationActions";
import { EmptyState } from "@/src/components/ui/States";
import {
  PAYMENT_METHOD_LABELS,
  type ManualPaymentRecord,
  type ManualPaymentStatus,
} from "@/src/lib/payments";

type FilterTab = "pending_verification" | "verified" | "rejected" | "all";

const STATUS_BADGE_MAP: Record<
  ManualPaymentStatus,
  { label: string; className: string }
> = {
  pending_verification: {
    label: "Pending Verification",
    className: "border border-ink/30 bg-stone text-ink",
  },
  verified: {
    label: "Verified",
    className: "bg-ink text-paper",
  },
  rejected: {
    label: "Rejected",
    className: "bg-crimson text-white",
  },
};

export function PaymentsManager({
  payments,
}: {
  payments: ManualPaymentRecord[];
}) {
  const counts = useMemo(() => {
    let pending = 0;
    let verified = 0;
    let verifiedTotal = 0;
    let rejected = 0;
    for (const p of payments) {
      if (p.status === "pending_verification") pending += 1;
      else if (p.status === "verified") {
        verified += 1;
        verifiedTotal += p.amount;
      } else if (p.status === "rejected") rejected += 1;
    }
    return { pending, verified, verifiedTotal, rejected };
  }, [payments]);

  const [tab, setTab] = useState<FilterTab>(() =>
    payments.some((p) => p.status === "pending_verification")
      ? "pending_verification"
      : "all"
  );

  const filtered = useMemo(() => {
    if (tab === "all") return payments;
    return payments.filter((p) => p.status === tab);
  }, [payments, tab]);

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    {
      key: "pending_verification",
      label: "Pending Verification",
      count: counts.pending,
    },
    { key: "verified", label: "Verified", count: counts.verified },
    { key: "rejected", label: "Rejected", count: counts.rejected },
    { key: "all", label: "All", count: payments.length },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-sm border border-rule bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
            Pending Verification
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-crimson">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-sm border border-rule bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
            Verified Payments
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-ink">
            {counts.verified}
            <span className="ml-2 font-sans text-sm font-normal text-ink-muted">
              (₹{counts.verifiedTotal.toLocaleString("en-IN")})
            </span>
          </p>
        </div>
        <div className="rounded-sm border border-rule bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
            Rejected Submissions
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-ink">
            {counts.rejected}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter payments by verification status"
        className="flex gap-5 overflow-x-auto border-b border-rule"
      >
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.key)}
              className={`relative shrink-0 py-3 text-sm font-medium transition-colors ${
                active ? "text-crimson" : "text-ink-secondary hover:text-ink"
              }`}
            >
              {item.label}{" "}
              <span className="ml-1 font-mono text-xs text-ink-muted">
                ({item.count})
              </span>
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-crimson"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No payment records in this view"
          description={
            tab === "pending_verification"
              ? "There are no manual QR payment submissions awaiting editorial verification right now."
              : "Manual QR payment submissions from accepted authors will appear here."
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((pay) => {
            const badge = STATUS_BADGE_MAP[pay.status];
            return (
              <div
                key={pay.id}
                className="rounded-sm border border-rule bg-surface p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/admin/submissions/${pay.paperId}`}
                        className="font-mono text-xs font-semibold text-crimson hover:underline"
                      >
                        {pay.paperId}
                      </Link>
                      <span
                        className={`inline-flex items-center rounded-sm px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-serif text-lg font-semibold text-ink">
                      {pay.paperTitle || pay.paperId}
                    </h2>
                  </div>

                  <div className="text-right">
                    <p className="font-serif text-2xl font-semibold text-ink">
                      ₹{pay.amount.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] uppercase tracking-wider text-ink-muted">
                      {PAYMENT_METHOD_LABELS[pay.paymentMethod]}
                    </p>
                  </div>
                </div>

                <dl className="mt-4 grid gap-3 border-t border-rule pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="uppercase tracking-wider text-ink-muted">
                      UTR / Reference ID
                    </dt>
                    <dd className="mt-1 break-all font-mono text-sm font-semibold text-ink">
                      {pay.transactionId}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-ink-muted">
                      Payer
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {pay.payerName || "—"}
                    </dd>
                    {pay.payerEmail ? (
                      <dd className="break-all text-ink-muted">
                        {pay.payerEmail}
                      </dd>
                    ) : null}
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-ink-muted">
                      Paid Date
                    </dt>
                    <dd className="mt-1 font-mono text-ink-secondary">
                      {pay.paidAtDate || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-ink-muted">
                      Submitted On
                    </dt>
                    <dd className="mt-1 font-mono text-ink-secondary">
                      {new Date(pay.createdAtIso).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </dd>
                  </div>
                </dl>

                {pay.authorNote || pay.proofUrl ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <p className="text-ink-secondary">
                      {pay.authorNote ? (
                        <>
                          <strong className="text-ink">Author Note:</strong>{" "}
                          {pay.authorNote}
                        </>
                      ) : null}
                    </p>
                    {pay.proofUrl ? (
                      <a
                        href={pay.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-crimson hover:underline"
                      >
                        View Receipt{" "}
                        {pay.proofFileName ? `(${pay.proofFileName})` : ""} ↗
                      </a>
                    ) : null}
                  </div>
                ) : null}

                {pay.status !== "pending_verification" && pay.adminNote ? (
                  <p className="mt-3 rounded-sm border border-rule bg-paper px-3 py-2 text-xs text-ink-secondary">
                    <strong className="text-ink">Editorial Note:</strong>{" "}
                    {pay.adminNote}
                  </p>
                ) : null}

                {pay.status === "pending_verification" ? (
                  <PaymentVerificationActions
                    paymentId={pay.id}
                    transactionId={pay.transactionId}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
