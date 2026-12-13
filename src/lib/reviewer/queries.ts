import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperStatus } from "@/src/lib/papers";

export type ReviewRecommendation =
  | "accept"
  | "minor_revision"
  | "major_revision"
  | "reject";

export interface BlindPaperView {
  paperId: string;
  title: string;
  subject: string;
  abstract: string;
  keywords: string[];
  status: PaperStatus;
  hasManuscript: boolean;
}

export interface ReviewerAssignmentItem {
  reviewId: string;
  paperId: string;
  paperTitle: string;
  paperSubject: string;
  paperStatus: PaperStatus;
  recommendation: ReviewRecommendation | null;
  comments: string;
  privateNote: string;
  assignedAtIso: string;
  submittedAtIso: string | null;
}

function toIso(value: unknown): string | null {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return null;
}

export async function getReviewerAssignments(
  reviewerUid: string
): Promise<{ items: ReviewerAssignmentItem[]; dbReady: boolean }> {
  try {
    const db = getAdminDb();
    const snap = await db
      .collection("reviews")
      .where("reviewerUid", "==", reviewerUid)
      .orderBy("assignedAt", "desc")
      .limit(100)
      .get();

    const items: ReviewerAssignmentItem[] = await Promise.all(
      snap.docs.map(async (doc) => {
        const d = doc.data();
        const paperId = String(d.paperId ?? "");
        const paperSnap = paperId
          ? await db.collection("papers").doc(paperId).get()
          : null;
        const p = paperSnap?.data();

        return {
          reviewId: doc.id,
          paperId,
          paperTitle: String(p?.title ?? paperId),
          paperSubject: String(p?.subject ?? ""),
          paperStatus: (p?.status as PaperStatus) ?? "under_review",
          recommendation:
            (d.recommendation as ReviewRecommendation | undefined) ?? null,
          comments: String(d.comments ?? ""),
          privateNote: String(d.privateNote ?? ""),
          assignedAtIso: toIso(d.assignedAt) ?? new Date(0).toISOString(),
          submittedAtIso: toIso(d.submittedAt),
        };
      })
    );

    return { items, dbReady: true };
  } catch {
    return { items: [], dbReady: false };
  }
}

/**
 * Fetches paper details for a reviewer with ALL author PII stripped for blind review.
 */
export async function getBlindPaperForReviewer(
  reviewerUid: string,
  paperId: string,
  isAdmin = false
): Promise<{
  paper: BlindPaperView | null;
  review: ReviewerAssignmentItem | null;
  dbReady: boolean;
}> {
  try {
    const db = getAdminDb();
    const reviewSnap = await db
      .collection("reviews")
      .where("paperId", "==", paperId)
      .where("reviewerUid", "==", reviewerUid)
      .limit(1)
      .get();

    if (reviewSnap.empty && !isAdmin) {
      return { paper: null, review: null, dbReady: true };
    }

    const paperSnap = await db.collection("papers").doc(paperId).get();
    if (!paperSnap.exists) {
      return { paper: null, review: null, dbReady: true };
    }

    const p = paperSnap.data()!;
    const rDoc = reviewSnap.docs[0];
    const rd = rDoc?.data();

    return {
      paper: {
        paperId: String(p.paperId ?? paperSnap.id),
        title: String(p.title ?? ""),
        subject: String(p.subject ?? ""),
        abstract: String(p.abstract ?? ""),
        keywords: Array.isArray(p.keywords) ? p.keywords.map(String) : [],
        status: (p.status as PaperStatus) ?? "under_review",
        hasManuscript: Boolean(p.manuscriptFile?.publicId),
      },
      review: rDoc
        ? {
            reviewId: rDoc.id,
            paperId,
            paperTitle: String(p.title ?? ""),
            paperSubject: String(p.subject ?? ""),
            paperStatus: (p.status as PaperStatus) ?? "under_review",
            recommendation:
              (rd?.recommendation as ReviewRecommendation | undefined) ?? null,
            comments: String(rd?.comments ?? ""),
            privateNote: String(rd?.privateNote ?? ""),
            assignedAtIso: toIso(rd?.assignedAt) ?? new Date(0).toISOString(),
            submittedAtIso: toIso(rd?.submittedAt),
          }
        : null,
      dbReady: true,
    };
  } catch {
    return { paper: null, review: null, dbReady: false };
  }
}
