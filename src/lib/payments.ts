export type PaymentMethod = "upi_qr" | "neft_imps" | "bank_transfer";

export type ManualPaymentStatus =
  | "pending_verification"
  | "verified"
  | "rejected";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  upi_qr: "UPI / QR Code",
  neft_imps: "NEFT / IMPS",
  bank_transfer: "Bank Transfer",
};

export interface ManualPaymentRecord {
  id: string;
  paperId: string;
  paperTitle: string;
  correspondingUid: string;
  payerName: string;
  payerEmail: string;
  transactionId: string;
  paymentMethod: PaymentMethod;
  paidAtDate: string;
  amount: number;
  currency: string;
  mode: string;
  status: ManualPaymentStatus;
  proofUrl: string;
  proofFileName: string;
  authorNote: string;
  adminNote: string;
  verifiedBy: string;
  createdAtIso: string;
  verifiedAtIso: string | null;
}

export const MAX_PAYMENT_PROOF_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_PROOF_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".pdf",
] as const;

export function isValidTransactionId(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length >= 6 && trimmed.length <= 64 && /^[A-Za-z0-9/_ -]{6,64}$/.test(trimmed);
}

export function isValidPaymentMethod(value: string): value is PaymentMethod {
  return value === "upi_qr" || value === "neft_imps" || value === "bank_transfer";
}

function timestampToIso(value: unknown): string | null {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return null;
}

function normalizeStatus(raw: unknown): ManualPaymentStatus {
  const s = String(raw ?? "");
  if (s === "verified" || s === "paid") return "verified";
  if (s === "rejected") return "rejected";
  return "pending_verification";
}

function normalizeMethod(raw: unknown): PaymentMethod {
  const s = String(raw ?? "");
  if (s === "neft_imps" || s === "bank_transfer" || s === "upi_qr") {
    return s;
  }
  return "upi_qr";
}

export function normalizePaymentDoc(
  id: string,
  data: Record<string, unknown>
): ManualPaymentRecord {
  const createdAtIso =
    timestampToIso(data.createdAt) ?? new Date(0).toISOString();
  const verifiedAtIso = timestampToIso(data.verifiedAt);

  const txId = String(
    data.transactionId ?? data.paymentId ?? data.orderId ?? id
  );

  return {
    id,
    paperId: String(data.paperId ?? ""),
    paperTitle: String(data.paperTitle ?? data.paperId ?? ""),
    correspondingUid: String(data.correspondingUid ?? ""),
    payerName: String(data.payerName ?? ""),
    payerEmail: String(data.payerEmail ?? ""),
    transactionId: txId,
    paymentMethod: normalizeMethod(data.paymentMethod),
    paidAtDate: String(data.paidAtDate ?? createdAtIso.slice(0, 10)),
    amount: Number(data.amount ?? 0),
    currency: String(data.currency ?? "INR"),
    mode: String(data.mode ?? "manual_qr"),
    status: normalizeStatus(data.status),
    proofUrl: String(data.proofUrl ?? ""),
    proofFileName: String(data.proofFileName ?? ""),
    authorNote: String(data.authorNote ?? ""),
    adminNote: String(data.adminNote ?? ""),
    verifiedBy: String(data.verifiedBy ?? ""),
    createdAtIso,
    verifiedAtIso,
  };
}
