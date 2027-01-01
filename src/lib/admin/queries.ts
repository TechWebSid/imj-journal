import { getAdminDb } from "@/src/lib/firebase/admin";
import type {
  ManuscriptFileMeta,
  PaperAuthorInput,
  PaperStatus,
} from "@/src/lib/papers";
import {
  normalizePaymentDoc,
  type ManualPaymentRecord,
} from "@/src/lib/payments";
import type { ReviewRecommendation } from "@/src/lib/reviewer/queries";
import type { UserRole } from "@/src/lib/roles";

export type { ManualPaymentRecord };

export interface AdminUserRecord {
  uid: string;
  name: string;
  email: string;
  mobile: string;
  institute: string;
  role: UserRole;
}

export interface AdminSubmissionRecord {
  paperId: string;
  slug: string;
  title: string;
  subject: string;
  status: PaperStatus;
  authorsCount: number;
  correspondingEmail: string;
  createdAtIso: string;
}

export interface AdminIssueRecord {
  id: string;
  volume: number;
  number: number;
  month: string;
  year: number;
  isCurrent: boolean;
  isPublished: boolean;
}

export interface AdminReviewRecord {
  id: string;
  reviewerUid: string;
  reviewerName: string;
  comments: string;
  privateNote: string;
  recommendation: ReviewRecommendation | null;
  assignedAtIso: string;
  submittedAtIso: string | null;
}

function toIso(value: unknown): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date(0).toISOString();
}

export async function getAdminOverviewData() {
  try {
    const db = getAdminDb();
    const [papersSnap, usersSnap, issuesSnap] = await Promise.all([
      db.collection("papers").orderBy("createdAt", "desc").limit(200).get(),
      db.collection("users").limit(200).get(),
      db.collection("issues").orderBy("year", "desc").limit(50).get(),
    ]);

    const papers = papersSnap.docs.map((d) => d.data());
    const users = usersSnap.docs.map((d) => d.data());

    return {
      dbReady: true,
      stats: {
        totalSubmissions: papers.length,
        submitted: papers.filter((p) => p.status === "submitted").length,
        underReview: papers.filter((p) => p.status === "under_review").length,
        accepted: papers.filter(
          (p) =>
            p.status === "accepted" ||
            p.status === "payment_pending" ||
            p.status === "payment_done" ||
            p.status === "copyright_signed"
        ).length,
        published: papers.filter((p) => p.status === "published").length,
        totalUsers: users.length,
        reviewers: users.filter((u) => u.role === "reviewer").length,
        issues: issuesSnap.size,
      },
      recentSubmissions: papersSnap.docs.slice(0, 6).map((doc) => {
        const d = doc.data();
        const authors = Array.isArray(d.authors)
          ? (d.authors as PaperAuthorInput[])
          : [];
        const corr = authors.find((a) => a.isCorresponding) ?? authors[0];
        return {
          paperId: String(d.paperId ?? doc.id),
          slug: String(d.slug ?? ""),
          title: String(d.title ?? ""),
          subject: String(d.subject ?? ""),
          status: (d.status as PaperStatus) ?? "submitted",
          authorsCount: authors.length,
          correspondingEmail: corr?.email ?? "",
          createdAtIso: toIso(d.createdAt),
        } satisfies AdminSubmissionRecord;
      }),
    };
  } catch {
    return {
      dbReady: false,
      stats: {
        totalSubmissions: 0,
        submitted: 0,
        underReview: 0,
        accepted: 0,
        published: 0,
        totalUsers: 0,
        reviewers: 0,
        issues: 0,
      },
      recentSubmissions: [] as AdminSubmissionRecord[],
    };
  }
}

export async function getAdminSubmissions(): Promise<{
  submissions: AdminSubmissionRecord[];
  dbReady: boolean;
}> {
  try {
    const db = getAdminDb();
    const snap = await db
      .collection("papers")
      .orderBy("createdAt", "desc")
      .limit(200)
      .get();

    const submissions: AdminSubmissionRecord[] = snap.docs.map((doc) => {
      const d = doc.data();
      const authors = Array.isArray(d.authors)
        ? (d.authors as PaperAuthorInput[])
        : [];
      const corr = authors.find((a) => a.isCorresponding) ?? authors[0];
      return {
        paperId: String(d.paperId ?? doc.id),
        slug: String(d.slug ?? ""),
        title: String(d.title ?? ""),
        subject: String(d.subject ?? ""),
        status: (d.status as PaperStatus) ?? "submitted",
        authorsCount: authors.length,
        correspondingEmail: corr?.email ?? "",
        createdAtIso: toIso(d.createdAt),
      };
    });

    return { submissions, dbReady: true };
  } catch {
    return { submissions: [], dbReady: false };
  }
}

export async function getAdminUsers(): Promise<{
  users: AdminUserRecord[];
  dbReady: boolean;
}> {
  try {
    const db = getAdminDb();
    const snap = await db.collection("users").limit(200).get();
    const users: AdminUserRecord[] = snap.docs.map((doc) => {
      const d = doc.data();
      return {
        uid: doc.id,
        name: String(d.name ?? ""),
        email: String(d.email ?? ""),
        mobile: String(d.mobile ?? ""),
        institute: String(d.institute ?? ""),
        role: (d.role as UserRole) ?? "author",
      };
    });
    return { users, dbReady: true };
  } catch {
    return { users: [], dbReady: false };
  }
}

export async function getAdminSubmissionDetail(paperId: string) {
  try {
    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const snap = await paperRef.get();
    if (!snap.exists) {
      return { paper: null, reviews: [], reviewers: [], payments: [], dbReady: true };
    }

    const d = snap.data()!;
    const [reviewsSnap, reviewersSnap, paymentsSnap] = await Promise.all([
      db.collection("reviews").where("paperId", "==", paperId).get(),
      db.collection("users").where("role", "==", "reviewer").get(),
      db
        .collection("payments")
        .where("paperId", "==", paperId)
        .limit(20)
        .get(),
    ]);

    const reviewerMap = new Map(
      reviewersSnap.docs.map((u) => [u.id, String(u.data().name ?? u.id)])
    );

    const reviews: AdminReviewRecord[] = reviewsSnap.docs.map((r) => {
      const rd = r.data();
      const rUid = String(rd.reviewerUid ?? "");
      return {
        id: r.id,
        reviewerUid: rUid,
        reviewerName: reviewerMap.get(rUid) ?? rUid,
        comments: String(rd.comments ?? ""),
        privateNote: String(rd.privateNote ?? ""),
        recommendation:
          (rd.recommendation as ReviewRecommendation | undefined) ?? null,
        assignedAtIso: toIso(rd.assignedAt),
        submittedAtIso: rd.submittedAt ? toIso(rd.submittedAt) : null,
      };
    });

    const reviewers: AdminUserRecord[] = reviewersSnap.docs.map((doc) => {
      const u = doc.data();
      return {
        uid: doc.id,
        name: String(u.name ?? ""),
        email: String(u.email ?? ""),
        mobile: String(u.mobile ?? ""),
        institute: String(u.institute ?? ""),
        role: "reviewer",
      };
    });

    const payments: ManualPaymentRecord[] = paymentsSnap.docs
      .map((doc) => normalizePaymentDoc(doc.id, doc.data()))
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

    return {
      dbReady: true,
      paper: {
        paperId: String(d.paperId ?? snap.id),
        title: String(d.title ?? ""),
        abstract: String(d.abstract ?? ""),
        subject: String(d.subject ?? ""),
        keywords: Array.isArray(d.keywords) ? d.keywords.map(String) : [],
        authors: Array.isArray(d.authors)
          ? (d.authors as PaperAuthorInput[])
          : [],
        status: (d.status as PaperStatus) ?? "submitted",
        manuscriptFile: (d.manuscriptFile as ManuscriptFileMeta) ?? null,
        createdAtIso: toIso(d.createdAt),
      },
      reviews,
      reviewers,
      payments,
    };
  } catch {
    return { paper: null, reviews: [], reviewers: [], payments: [], dbReady: false };
  }
}

export async function getAdminIssues(): Promise<{
  issues: AdminIssueRecord[];
  dbReady: boolean;
}> {
  try {
    const db = getAdminDb();
    const snap = await db
      .collection("issues")
      .orderBy("year", "desc")
      .limit(100)
      .get();
    const issues: AdminIssueRecord[] = snap.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        volume: Number(d.volume ?? 1),
        number: Number(d.number ?? 1),
        month: String(d.month ?? ""),
        year: Number(d.year ?? 2026),
        isCurrent: Boolean(d.isCurrent),
        isPublished: Boolean(d.isPublished),
      };
    });
    return { issues, dbReady: true };
  } catch {
    return { issues: [], dbReady: false };
  }
}

export async function getAdminPayments(): Promise<{
  payments: ManualPaymentRecord[];
  dbReady: boolean;
}> {
  try {
    const db = getAdminDb();
    const snap = await db.collection("payments").limit(200).get();
    const payments: ManualPaymentRecord[] = snap.docs
      .map((doc) => normalizePaymentDoc(doc.id, doc.data()))
      .sort((a, b) => {
        const aPending = a.status === "pending_verification" ? 0 : 1;
        const bPending = b.status === "pending_verification" ? 0 : 1;
        if (aPending !== bPending) return aPending - bPending;
        return b.createdAtIso.localeCompare(a.createdAtIso);
      });
    return { payments, dbReady: true };
  } catch {
    return { payments: [], dbReady: false };
  }
}
