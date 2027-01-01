export type PaperStatus =
  | "submitted"
  | "under_review"
  | "revision_requested"
  | "rejected"
  | "accepted"
  | "payment_pending"
  | "payment_done"
  | "copyright_signed"
  | "published";

export interface PaperAuthorInput {
  name: string;
  email: string;
  institute: string;
  mobile: string;
  isCorresponding: boolean;
}

export interface ManuscriptFileMeta {
  publicId: string;
  fileName: string;
  format: string;
  bytes: number;
}

export interface SubmitPaperPayload {
  title: string;
  abstract: string;
  keywords: string[];
  subject: string;
  authors: PaperAuthorInput[];
  manuscript: ManuscriptFileMeta;
  declarationAccepted: boolean;
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export function buildSearchTokens(
  paperId: string,
  title: string,
  subject: string,
  keywords: string[],
  authors: PaperAuthorInput[]
): string[] {
  const raw = [
    paperId,
    title,
    subject,
    ...keywords,
    ...authors.map((a) => a.name),
  ]
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ");

  const tokens = new Set(
    raw
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2)
  );

  return Array.from(tokens).slice(0, 80);
}
