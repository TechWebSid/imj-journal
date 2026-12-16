import { FieldValue } from "firebase-admin/firestore";
import { connection } from "next/server";
import { getAdminDb } from "@/src/lib/firebase/admin";

function isAdminReady(): boolean {
  return Boolean(
    process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY
  );
}

export interface EditorialMember {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  specialization?: string;
}

export interface JournalRecord {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  issnOnline: string;
  issnPrint: string;
  description: string;
  subjects: string[];
  editorialBoard: EditorialMember[];
  isActive: boolean;
  order: number;
}

export const DEFAULT_JOURNALS: JournalRecord[] = [
  {
    id: "axiom-brand-market-dynamics",
    slug: "axiom-brand-market-dynamics",
    name: "AXIOM: Journal of Brand & Market Dynamics",
    shortName: "AXIOM-BMD",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Peer-reviewed national journal covering brand strategy, consumer behavior, market dynamics, and marketing analytics.",
    subjects: ["Management & Business Administration"],
    editorialBoard: [
      {
        id: "axiom-1",
        name: "Prof. Dr. Vikram Bisen",
        role: "Editor-in-Chief",
        affiliation: "AXIOM: Journal of Brand & Market Dynamics",
        specialization: "Brand Strategy & Market Dynamics",
      },
      {
        id: "axiom-2",
        name: "Dr. Vivek Mishra",
        role: "Managing Editor",
        affiliation: "AXIOM: Journal of Brand & Market Dynamics",
      },
      {
        id: "axiom-3",
        name: "Dr. Gajendra Gupta",
        role: "Associate Editor",
        affiliation: "AXIOM: Journal of Brand & Market Dynamics",
      },
      {
        id: "axiom-4",
        name: "Dr. Piyush Seth",
        role: "Associate Editor",
        affiliation: "AXIOM: Journal of Brand & Market Dynamics",
      },
    ],
    isActive: true,
    order: 1,
  },
  {
    id: "workforce-kinetics-ethos",
    slug: "workforce-kinetics-ethos",
    name: "Journal of Workforce Kinetics & Ethos",
    shortName: "JWKE",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Peer-reviewed national journal dedicated to human resource management, organizational ethos, workplace dynamics, and leadership.",
    subjects: [
      "Management & Business Administration",
      "Social Sciences & Humanities",
    ],
    editorialBoard: [
      {
        id: "jwke-1",
        name: "Prof. Dr. Vikram Bisen",
        role: "Editor-in-Chief",
        affiliation: "Journal of Workforce Kinetics & Ethos",
        specialization: "Workforce Kinetics & Organizational Ethos",
      },
      {
        id: "jwke-2",
        name: "Dr. Priya",
        role: "Managing Editor",
        affiliation: "Journal of Workforce Kinetics & Ethos",
      },
      {
        id: "jwke-3",
        name: "Dr. Deepti",
        role: "Associate Editor",
        affiliation: "Journal of Workforce Kinetics & Ethos",
      },
      {
        id: "jwke-4",
        name: "Dr. Garima Jain",
        role: "Associate Editor",
        affiliation: "Journal of Workforce Kinetics & Ethos",
      },
    ],
    isActive: true,
    order: 2,
  },
  {
    id: "fiscal-architecture-risk-management",
    slug: "fiscal-architecture-risk-management",
    name: "Journal of Fiscal Architecture & Risk Management",
    shortName: "JFARM",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Peer-reviewed national journal focusing on fiscal policy, financial architecture, corporate governance, and enterprise risk management.",
    subjects: ["Economics, Finance & Accounting"],
    editorialBoard: [
      {
        id: "jfarm-1",
        name: "Prof. Dr. Vikram Bisen",
        role: "Editor-in-Chief",
        affiliation: "Journal of Fiscal Architecture & Risk Management",
        specialization: "Fiscal Architecture & Risk Management",
      },
      {
        id: "jfarm-2",
        name: "Prof. Dr. V P Singh",
        role: "Managing Editor",
        affiliation: "Journal of Fiscal Architecture & Risk Management",
      },
      {
        id: "jfarm-3",
        name: "Dr. Himanshu Rastogi",
        role: "Associate Editor",
        affiliation: "Journal of Fiscal Architecture & Risk Management",
      },
    ],
    isActive: true,
    order: 3,
  },
  {
    id: "polymathic-synthesis-multidisciplinary-review",
    slug: "polymathic-synthesis-multidisciplinary-review",
    name: "Polymathic Synthesis: A Multidisciplinary Review",
    shortName: "PSMR",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Peer-reviewed multidisciplinary journal publishing cross-domain research across management, technology, social sciences, and applied sciences.",
    subjects: [
      "Management & Business Administration",
      "Computer Science & Engineering",
      "Social Sciences & Humanities",
      "Education & Law",
    ],
    editorialBoard: [
      {
        id: "psmr-1",
        name: "Prof. Dr. Vikram Bisen",
        role: "Editor-in-Chief",
        affiliation: "Polymathic Synthesis: A Multidisciplinary Review",
        specialization: "Multidisciplinary Research & Synthesis",
      },
      {
        id: "psmr-2",
        name: "Dr. Ram Komal Prajapati",
        role: "Managing Editor",
        affiliation: "Polymathic Synthesis: A Multidisciplinary Review",
      },
      {
        id: "psmr-3",
        name: "Prof. Bobby Loyal",
        role: "Associate Editor",
        affiliation: "Polymathic Synthesis: A Multidisciplinary Review",
      },
      {
        id: "psmr-4",
        name: "Prof. Brijesh Khandelwal",
        role: "Associate Editor",
        affiliation: "Polymathic Synthesis: A Multidisciplinary Review",
      },
    ],
    isActive: true,
    order: 4,
  },
];

export function slugifyJournalName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

function normalizeJournalDoc(
  id: string,
  data: Record<string, unknown>
): JournalRecord {
  const rawBoard = Array.isArray(data.editorialBoard)
    ? data.editorialBoard
    : [];
  const editorialBoard: EditorialMember[] = rawBoard
    .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
    .map((m, idx) => ({
      id: String(m.id ?? `${id}-m-${idx + 1}`),
      name: String(m.name ?? ""),
      role: String(m.role ?? "Editorial Reviewer"),
      affiliation: String(m.affiliation ?? ""),
      specialization: m.specialization ? String(m.specialization) : undefined,
    }))
    .filter((m) => m.name.trim().length > 0);

  return {
    id,
    slug: String(data.slug ?? id),
    name: String(data.name ?? id),
    shortName: String(data.shortName ?? "IMJ"),
    issnOnline: String(data.issnOnline ?? "XXXX-XXXX"),
    issnPrint: String(data.issnPrint ?? "XXXX-XXXX"),
    description: String(data.description ?? ""),
    subjects: Array.isArray(data.subjects)
      ? data.subjects.map((s) => String(s)).filter(Boolean)
      : [],
    editorialBoard,
    isActive: data.isActive !== false,
    order: typeof data.order === "number" ? data.order : 99,
  };
}

export async function ensureSeededJournals(): Promise<JournalRecord[]> {
  if (!isAdminReady()) {
    return DEFAULT_JOURNALS;
  }

  const db = getAdminDb();
  const snap = await db.collection("journals").get();
  if (!snap.empty) {
    return snap.docs
      .map((doc) =>
        normalizeJournalDoc(doc.id, doc.data() as Record<string, unknown>)
      )
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  }

  const batch = db.batch();
  for (const j of DEFAULT_JOURNALS) {
    batch.set(db.collection("journals").doc(j.slug), {
      ...j,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
  return DEFAULT_JOURNALS;
}

export async function getPublicJournals(): Promise<JournalRecord[]> {
  await connection();
  if (!isAdminReady()) {
    return DEFAULT_JOURNALS;
  }
  try {
    const db = getAdminDb();
    const snap = await db.collection("journals").get();
    if (snap.empty) {
      return DEFAULT_JOURNALS;
    }
    return snap.docs
      .map((doc) =>
        normalizeJournalDoc(doc.id, doc.data() as Record<string, unknown>)
      )
      .filter((j) => j.isActive)
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  } catch {
    return DEFAULT_JOURNALS;
  }
}

export async function getJournalBySlug(
  slug: string
): Promise<JournalRecord | null> {
  await connection();
  const clean = slug.trim().toLowerCase();
  if (!clean) return null;

  if (isAdminReady()) {
    try {
      const db = getAdminDb();
      const doc = await db.collection("journals").doc(clean).get();
      if (doc.exists) {
        return normalizeJournalDoc(
          doc.id,
          doc.data() as Record<string, unknown>
        );
      }
    } catch {
      // fallback below
    }
  }

  return DEFAULT_JOURNALS.find((j) => j.slug === clean) ?? null;
}
