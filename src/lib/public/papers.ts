import { connection } from "next/server";
import {
  samplePapers,
  type SamplePaper,
} from "@/src/data/sample-papers";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput } from "@/src/lib/papers";

export interface PublicPaper extends Omit<SamplePaper, "isSample"> {
  isSample: boolean;
  pdfUrl?: string | null;
}

function mapFirestorePaper(
  docId: string,
  d: FirebaseFirestore.DocumentData
): PublicPaper {
  const rawAuthors = Array.isArray(d.authors)
    ? (d.authors as PaperAuthorInput[])
    : [];
  const pubDate =
    d.publishedAt && typeof d.publishedAt.toDate === "function"
      ? (d.publishedAt.toDate() as Date)
      : new Date();

  const paperId = String(d.paperId ?? docId);
  const title = String(d.title ?? "");
  const subject = String(d.subject ?? "");
  const keywords = Array.isArray(d.keywords) ? d.keywords.map(String) : [];
  const abstract = String(d.abstract ?? "");

  // Strip email and mobile strictly for public privacy
  const safeAuthors = rawAuthors.map((a) => ({
    name: a.name,
    affiliation: a.institute,
    isCorresponding: Boolean(a.isCorresponding),
  }));

  return {
    paperId,
    slug: String(d.slug ?? docId),
    title,
    abstract,
    keywords,
    subject,
    authors: safeAuthors,
    volume: Number(d.volume ?? 1),
    issue: Number(d.issue ?? 1),
    year: pubDate.getFullYear(),
    month: pubDate.toLocaleString("en-US", { month: "long" }),
    pages: String(d.pages ?? "1–10"),
    publishedAt: pubDate.toISOString().slice(0, 10),
    isSample: false,
    pdfUrl: typeof d.finalPdf?.url === "string" ? d.finalPdf.url : null,
    searchText: [
      paperId,
      title,
      subject,
      abstract,
      ...keywords,
      ...safeAuthors.map((a) => `${a.name} ${a.affiliation}`),
    ]
      .join(" ")
      .toLowerCase(),
  };
}

export async function getPublishedPapers(): Promise<PublicPaper[]> {
  await connection();
  try {
    const db = getAdminDb();
    const snap = await db
      .collection("papers")
      .where("status", "==", "published")
      .orderBy("publishedAt", "desc")
      .limit(100)
      .get();

    if (snap.empty) {
      return samplePapers;
    }

    return snap.docs.map((doc) => mapFirestorePaper(doc.id, doc.data()));
  } catch {
    return samplePapers;
  }
}

export async function getPublishedPaperBySlug(
  slug: string
): Promise<PublicPaper | null> {
  const sampleMatch = samplePapers.find((p) => p.slug === slug);
  if (sampleMatch) return sampleMatch;

  await connection();
  try {
    const db = getAdminDb();
    const snap = await db
      .collection("papers")
      .where("slug", "==", slug)
      .where("status", "==", "published")
      .limit(1)
      .get();

    if (snap.empty) return null;
    const doc = snap.docs[0];
    return mapFirestorePaper(doc.id, doc.data());
  } catch {
    return null;
  }
}

export async function getAuthorIssuedCertificates(uid: string) {
  try {
    const db = getAdminDb();
    const snap = await db
      .collection("certificates")
      .where("correspondingUid", "==", uid)
      .limit(100)
      .get();

    return snap.docs.map((doc) => {
      const d = doc.data();
      return {
        certificateNo: String(d.certificateNo ?? doc.id),
        paperId: String(d.paperId ?? ""),
        paperTitle: String(d.paperTitle ?? ""),
        authorName: String(d.authorName ?? ""),
        volume: Number(d.volume ?? 1),
        issue: Number(d.issue ?? 1),
      };
    });
  } catch {
    return [];
  }
}

export async function getCertificateByNo(certificateNo: string) {
  await connection();
  try {
    const db = getAdminDb();
    const snap = await db.collection("certificates").doc(certificateNo).get();
    if (!snap.exists) return null;
    const d = snap.data()!;
    return {
      certificateNo: String(d.certificateNo ?? snap.id),
      paperId: String(d.paperId ?? ""),
      paperTitle: String(d.paperTitle ?? ""),
      authorName: String(d.authorName ?? ""),
      authorInstitute: String(d.authorInstitute ?? ""),
      volume: Number(d.volume ?? 1),
      issue: Number(d.issue ?? 1),
      pages: String(d.pages ?? ""),
      issuedAtIso:
        d.issuedAt && typeof d.issuedAt.toDate === "function"
          ? (d.issuedAt.toDate() as Date).toISOString()
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
