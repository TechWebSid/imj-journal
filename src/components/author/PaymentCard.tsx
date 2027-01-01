"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import { siteConfig } from "@/src/config/site";
import type { PaperStatus } from "@/src/lib/papers";
import {
  ALLOWED_PROOF_EXTENSIONS,
  MAX_PAYMENT_PROOF_BYTES,
  PAYMENT_METHOD_LABELS,
  type ManualPaymentRecord,
  type PaymentMethod,
} from "@/src/lib/payments";

interface PaymentCardProps {
  paperId: string;
  paperStatus: PaperStatus;
  defaultPayerName?: string;
  latestPayment: ManualPaymentRecord | null;
}

export function PaymentCard({
  paperId,
  paperStatus,
  defaultPayerName = "",
  latestPayment,
}: PaymentCardProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [payerName, setPayerName] = useState(defaultPayerName);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi_qr");
  const [transactionId, setTransactionId] = useState("");
  const [paidAtDate, setPaidAtDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [authorNote, setAuthorNote] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [copiedField, setCopiedField] = useState<"upi" | "remark" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopy = async (value: string, field: "upi" | "remark") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleFileChange = (file: File | null) => {
    setError(null);
    if (!file) {
      setProofFile(null);
      return;
    }
    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_PROOF_EXTENSIONS.some((ext) =>
      lower.endsWith(ext)
    );
    if (!validExt) {
      setError("Receipt must be a PNG, JPG, JPEG, WEBP image or PDF file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size <= 0 || file.size > MAX_PAYMENT_PROOF_BYTES) {
      setError("Receipt file must be 5 MB or smaller.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setProofFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("paperId", paperId);
      formData.append("payerName", payerName.trim());
      formData.append("paymentMethod", paymentMethod);
      formData.append("transactionId", transactionId.trim());
      formData.append("paidAtDate", paidAtDate);
      if (authorNote.trim()) {
        formData.append("authorNote", authorNote.trim());
      }
      if (proofFile) {
        formData.append("proof", proofFile, proofFile.name);
      }

      const res = await fetch("/api/payments/submit", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Unable to submit payment proof.");
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit payment proof."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Pending editorial verification view
  if (paperStatus === "payment_pending") {
    return (
      <div className="rounded-sm border border-ink/25 bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Verification Pending · Under Editorial Review
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-ink">
              Payment Proof Submitted
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
              Our editorial office is manually verifying your payment details.
              Once approved, the Copyright Form will unlock automatically on
              this page and you will receive an email confirmation.
            </p>
          </div>
          <span className="inline-flex items-center rounded-sm border border-ink/30 bg-stone px-3 py-1 text-xs font-semibold uppercase tracking-wider text-ink">
            Pending Verification
          </span>
        </div>

        {latestPayment ? (
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs uppercase tracking-wider text-ink-muted">
                UTR / Transaction ID
              </dt>
              <dd className="mt-1 break-all font-mono font-semibold text-ink">
                {latestPayment.transactionId}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-ink-muted">
                Payer Name
              </dt>
              <dd className="mt-1 font-medium text-ink">
                {latestPayment.payerName}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-ink-muted">
                Amount Submitted
              </dt>
              <dd className="mt-1 font-serif text-lg font-semibold text-ink">
                ₹{latestPayment.amount.toLocaleString("en-IN")}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-ink-muted">
                Payment Method
              </dt>
              <dd className="mt-1 text-ink-secondary">
                {PAYMENT_METHOD_LABELS[latestPayment.paymentMethod]}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-ink-muted">
                Payment Date
              </dt>
              <dd className="mt-1 font-mono text-xs text-ink-secondary">
                {latestPayment.paidAtDate}
              </dd>
            </div>
            {latestPayment.proofUrl ? (
              <div>
                <dt className="text-xs uppercase tracking-wider text-ink-muted">
                  Uploaded Receipt
                </dt>
                <dd className="mt-1">
                  <a
                    href={latestPayment.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-crimson hover:underline"
                  >
                    View Uploaded Receipt ↗
                  </a>
                </dd>
              </div>
            ) : null}
            {latestPayment.authorNote ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="text-xs uppercase tracking-wider text-ink-muted">
                  Author Note
                </dt>
                <dd className="mt-1 text-ink-secondary">
                  {latestPayment.authorNote}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    );
  }

  // Accepted manuscript: Show Dummy UPI QR + Manual Proof Submission Form
  return (
    <div className="rounded-sm border border-crimson/30 bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Action Required · Manual QR Payment
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-ink">
            Article Processing Charge
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
            {siteConfig.processingCharge.note}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-ink-muted">
            Amount Due
          </p>
          <p className="mt-1 font-serif text-3xl font-semibold text-ink">
            {siteConfig.processingCharge.formatted}
          </p>
        </div>
      </div>

      {latestPayment?.status === "rejected" ? (
        <div
          role="alert"
          className="mt-5 rounded-sm border border-crimson/40 bg-crimson/5 px-4 py-3.5 text-sm"
        >
          <p className="font-semibold text-crimson">
            Previous payment verification was declined (UTR:{" "}
            <span className="font-mono">{latestPayment.transactionId}</span>)
          </p>
          {latestPayment.adminNote ? (
            <p className="mt-1 text-ink-secondary">
              Reason: {latestPayment.adminNote}
            </p>
          ) : null}
          <p className="mt-1 text-xs text-ink-muted">
            Please verify your transaction details and submit your payment proof
            again below.
          </p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Column: Dummy UPI QR Code & Instructions */}
        <div className="flex flex-col items-center rounded-sm border border-rule bg-paper p-6 text-center lg:col-span-5">
          {siteConfig.processingCharge.isDemoQr ? (
            <span className="mb-3 inline-flex items-center rounded-sm border border-crimson/30 bg-crimson/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-crimson">
              Demo / Dummy QR
            </span>
          ) : null}

          <div className="rounded-sm border border-rule-strong bg-surface p-3 shadow-xs">
            <Image
              src={siteConfig.processingCharge.qrImagePath}
              alt="Dummy UPI Payment QR Code"
              width={200}
              height={200}
              unoptimized
              className="h-[200px] w-[200px]"
            />
          </div>

          <p className="mt-4 font-serif text-base font-semibold text-ink">
            {siteConfig.processingCharge.payeeName}
          </p>

          <div className="mt-4 w-full space-y-2.5 border-t border-rule pt-4 text-left text-xs">
            <div className="flex items-center justify-between gap-2 rounded-sm border border-rule bg-surface px-3 py-2">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  UPI ID
                </p>
                <p className="truncate font-mono text-xs font-medium text-ink">
                  {siteConfig.processingCharge.upiId}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopy(siteConfig.processingCharge.upiId, "upi")
                }
                className="shrink-0 rounded-sm border border-rule-strong bg-paper px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:bg-stone"
              >
                {copiedField === "upi" ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-sm border border-rule bg-surface px-3 py-2">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  Payment Remark
                </p>
                <p className="truncate font-mono text-xs font-medium text-crimson">
                  {paperId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(paperId, "remark")}
                className="shrink-0 rounded-sm border border-rule-strong bg-paper px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:bg-stone"
              >
                {copiedField === "remark" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <ol className="mt-5 w-full space-y-1.5 border-t border-rule pt-4 text-left text-xs leading-relaxed text-ink-secondary">
            <li>
              <strong className="text-ink">1.</strong> Scan the QR code using
              any UPI app and pay{" "}
              <strong className="text-ink">
                {siteConfig.processingCharge.formatted}
              </strong>
              .
            </li>
            <li>
              <strong className="text-ink">2.</strong> Copy the 12-digit UTR /
              Transaction Reference ID from your payment app.
            </li>
            <li>
              <strong className="text-ink">3.</strong> Submit the proof form for
              manual verification by the editorial office.
            </li>
          </ol>
        </div>

        {/* Right Column: Payment Proof Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 lg:col-span-7"
        >
          <h3 className="font-serif text-xl font-semibold text-ink">
            Submit Payment Proof
          </h3>
          <p className="text-xs text-ink-muted">
            After completing the transfer, enter your transaction reference
            details below so our team can verify it.
          </p>

          {error ? (
            <div
              role="alert"
              className="rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm font-medium text-crimson"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="payer-name"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Payer Name *
              </label>
              <input
                id="payer-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={payerName}
                onChange={(e) => setPayerName(e.target.value)}
                placeholder="Name on bank / UPI account"
                className="mt-1.5 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-crimson focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="payment-method"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Payment Method *
              </label>
              <select
                id="payment-method"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod)
                }
                className="mt-1.5 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-crimson focus:outline-none"
              >
                <option value="upi_qr">UPI / QR Code</option>
                <option value="neft_imps">NEFT / IMPS</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="transaction-id"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                UTR / Transaction Ref ID *
              </label>
              <input
                id="transaction-id"
                type="text"
                required
                minLength={6}
                maxLength={64}
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. 421598765432"
                className="mt-1.5 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 font-mono text-sm text-ink focus:border-crimson focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="paid-date"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Payment Date *
              </label>
              <input
                id="paid-date"
                type="date"
                required
                value={paidAtDate}
                onChange={(e) => setPaidAtDate(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-crimson focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="payment-proof"
              className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
            >
              Payment Screenshot / Receipt (Optional)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 rounded-sm border border-rule-strong bg-paper px-3 py-2.5">
              <input
                ref={fileInputRef}
                id="payment-proof"
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                className="min-w-0 flex-1 text-xs text-ink-secondary file:mr-3 file:rounded-sm file:border-0 file:bg-stone file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink hover:file:bg-rule"
              />
              {proofFile ? (
                <button
                  type="button"
                  onClick={() => {
                    setProofFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="text-xs font-medium text-crimson hover:underline"
                >
                  Clear
                </button>
              ) : null}
            </div>
            <p className="mt-1 text-[11px] text-ink-muted">
              Accepted formats: PNG, JPG, JPEG, WEBP, or PDF (max 5 MB).
              {proofFile ? ` Selected: ${proofFile.name}` : ""}
            </p>
          </div>

          <div>
            <label
              htmlFor="author-note"
              className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
            >
              Additional Note (Optional)
            </label>
            <textarea
              id="author-note"
              rows={2}
              maxLength={300}
              value={authorNote}
              onChange={(e) => setAuthorNote(e.target.value)}
              placeholder="Any remark such as bank name or payment app used…"
              className="mt-1.5 w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink focus:border-crimson focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
            <p className="text-xs text-ink-muted">
              Manually verified by the Editorial Office before unlocking the
              Copyright Form.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-sm bg-crimson px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-50"
            >
              {submitting ? <Spinner /> : null}
              <span>
                {submitting
                  ? "Submitting Proof…"
                  : "Submit Payment for Verification"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
