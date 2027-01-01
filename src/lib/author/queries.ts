import { getAdminDb } from "@/src/lib/firebase/admin";
import type { ManuscriptFileMeta, PaperStatus } from "@/src/lib/papers";
import {
  normalizePaymentDoc,
  type ManualPaymentRecord,
} from "@/src/lib/payments";

export interface AuthorPaperSummary {
  paperId: string;
  slug: string;
  title: string;
  subject: string;
  status: PaperStatus;
  createdAtIso: string;
  updatedAtIso: string;
  volume?: number | null;
  issue?: number | null;
  pages?: string | null;
  manuscriptFile?: ManuscriptFileMeta | null;
  finalPdf?: { url?: string; fileName?: string } | null;
}

export interface PaperHistoryEntry {
  id: string;
  status: PaperStatus;
  note: string;
  by: string;
  atIso: string;
}

export interface AuthorProfileData {
  name: string;
  email: string;
  mobile: string;
  institute: string;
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

export async function getAuthorPapers(
  uid: string
): Promise<{ papers: AuthorPaperSummary[]; dbReady: boolean }> {
  try {
    const db = getAdminDb();
    let docs;
    try {
      const snap = await db
        .collection("papers")
        .where("correspondingUid", "==", uid)
        .orderBy("createdAt", "desc")
        .limit(100)
        .get();
      docs = snap.docs;
    } catch {
      // Fallback while composite index is building
      const snap = await db
        .collection("papers")
        .where("correspondingUid", "==", uid)
        .limit(100)
        .get();
      docs = snap.docs;
    }

    const papers: AuthorPaperSummary[] = docs
      .map((doc) => {
        const d = doc.data();
        return {
          paperId: String(d.paperId ?? doc.id),
          slug: String(d.slug ?? ""),
          title: String(d.title ?? "Untitled Manuscript"),
          subject: String(d.subject ?? ""),
          status: (d.status as PaperStatus) ?? "submitted",
          createdAtIso: toIso(d.createdAt),
          updatedAtIso: toIso(d.updatedAt),
          volume: typeof d.volume === "number" ? d.volume : null,
          issue: typeof d.issue === "number" ? d.issue : null,
          pages: typeof d.pages === "string" ? d.pages : null,
          manuscriptFile: (d.manuscriptFile as ManuscriptFileMeta) ?? null,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

    return { papers, dbReady: true };
  } catch {
    return { papers: [], dbReady: false };
  }
}

export async function getAuthorPaperDetail(
  uid: string,
  paperId: string,
  isAdmin = false
): Promise<{
  paper: (AuthorPaperSummary & { abstract: string; keywords: string[] }) | null;
  history: PaperHistoryEntry[];
  latestPayment: ManualPaymentRecord | null;
  dbReady: boolean;
}> {
  try {
    const db = getAdminDb();
    const docRef = db.collection("papers").doc(paperId);
    const snap = await docRef.get();

    if (!snap.exists) {
      return { paper: null, history: [], latestPayment: null, dbReady: true };
    }

    const d = snap.data()!;
    if (!isAdmin && d.correspondingUid !== uid) {
      return { paper: null, history: [], latestPayment: null, dbReady: true };
    }

    const [historySnap, paymentsSnap] = await Promise.all([
      docRef.collection("history").orderBy("at", "asc").get(),
      db
        .collection("payments")
        .where("paperId", "==", paperId)
        .limit(20)
        .get(),
    ]);

    const history: PaperHistoryEntry[] = historySnap.docs.map((h) => {
      const hd = h.data();
      return {
        id: h.id,
        status: (hd.status as PaperStatus) ?? "submitted",
        note: String(hd.note ?? ""),
        by: String(hd.by ?? ""),
        atIso: toIso(hd.at),
      };
    });

    const payments = paymentsSnap.docs
      .map((doc) => normalizePaymentDoc(doc.id, doc.data()))
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

    return {
      paper: {
        paperId: String(d.paperId ?? snap.id),
        slug: String(d.slug ?? ""),
        title: String(d.title ?? ""),
        abstract: String(d.abstract ?? ""),
        keywords: Array.isArray(d.keywords) ? d.keywords.map(String) : [],
        subject: String(d.subject ?? ""),
        status: (d.status as PaperStatus) ?? "submitted",
        createdAtIso: toIso(d.createdAt),
        updatedAtIso: toIso(d.updatedAt),
        volume: typeof d.volume === "number" ? d.volume : null,
        issue: typeof d.issue === "number" ? d.issue : null,
        pages: typeof d.pages === "string" ? d.pages : null,
        manuscriptFile: (d.manuscriptFile as ManuscriptFileMeta) ?? null,
        finalPdf:
          d.finalPdf && typeof d.finalPdf === "object"
            ? (d.finalPdf as { url?: string; fileName?: string })
            : null,
      },
      history,
      latestPayment: payments[0] ?? null,
      dbReady: true,
    };
  } catch {
    return { paper: null, history: [], latestPayment: null, dbReady: false };
  }
}

export async function getAuthorProfile(
  uid: string,
  fallbackEmail: string,
  fallbackName: string
): Promise<{ profile: AuthorProfileData; dbReady: boolean }> {
  try {
    const db = getAdminDb();
    const snap = await db.collection("users").doc(uid).get();
    if (!snap.exists) {
      return {
        profile: {
          name: fallbackName,
          email: fallbackEmail,
          mobile: "",
          institute: "",
        },
        dbReady: true,
      };
    }

    const d = snap.data()!;
    return {
      profile: {
        name: String(d.name ?? fallbackName),
        email: String(d.email ?? fallbackEmail),
        mobile: String(d.mobile ?? ""),
        institute: String(d.institute ?? ""),
      },
      dbReady: true,
    };
  } catch {
    return {
      profile: {
        name: fallbackName,
        email: fallbackEmail,
        mobile: "",
        institute: "",
      },
      dbReady: false,
    };
  }
}
