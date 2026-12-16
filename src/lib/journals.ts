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
    id: "management-business",
    slug: "management-business",
    name: "International Journal of Management & Business",
    shortName: "IMJ-MB",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Peer-reviewed scholarship in strategic management, organizational behavior, operations, marketing, and global business leadership.",
    subjects: ["Management & Business Administration"],
    editorialBoard: [
      {
        id: "mb-1",
        name: "Prof. (Dr.) Rajeshwar Kulkarni",
        role: "Editor-in-Chief",
        affiliation: "Indian Institute of Management · Strategy & Governance",
        specialization: "Corporate Strategy, Organizational Leadership",
      },
      {
        id: "mb-2",
        name: "Dr. Ananya Deshmukh",
        role: "Associate Editor",
        affiliation: "Department of Business Studies · Marketing & Consumer Behavior",
        specialization: "Digital Marketing, Brand Analytics",
      },
      {
        id: "mb-3",
        name: "Dr. Vikramaditya Rao",
        role: "Editorial Reviewer",
        affiliation: "School of Operations & Supply Chain Management",
        specialization: "Global Supply Chains, Lean Operations",
      },
    ],
    isActive: true,
    order: 1,
  },
  {
    id: "computer-science-ai",
    slug: "computer-science-ai",
    name: "Journal of Computer Science & Artificial Intelligence",
    shortName: "IMJ-CSAI",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Original research in machine learning, distributed systems, cybersecurity, cloud computing, and software engineering.",
    subjects: ["Computer Science & Engineering", "Information Technology & AI"],
    editorialBoard: [
      {
        id: "cs-1",
        name: "Prof. Meera Nair",
        role: "Editor-in-Chief",
        affiliation: "Department of Computer Science & Engineering",
        specialization: "Machine Learning, Federated Systems",
      },
      {
        id: "cs-2",
        name: "Dr. Siddharth Verma",
        role: "Associate Editor",
        affiliation: "Center for Cybersecurity & Distributed Computing",
        specialization: "Cloud Security, Edge AI",
      },
    ],
    isActive: true,
    order: 2,
  },
  {
    id: "engineering-technology",
    slug: "engineering-technology",
    name: "Journal of Engineering & Applied Technology",
    shortName: "IMJ-EAT",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Multidisciplinary engineering research spanning civil, mechanical, electrical, electronics, and sustainable materials.",
    subjects: [
      "Mechanical & Civil Engineering",
      "Electronics & Communication",
      "Electrical & Power Systems",
    ],
    editorialBoard: [
      {
        id: "et-1",
        name: "Prof. Arvind Krishnan",
        role: "Editor-in-Chief",
        affiliation: "Faculty of Civil & Structural Engineering",
        specialization: "Sustainable Materials, Smart Infrastructure",
      },
      {
        id: "et-2",
        name: "Dr. Neha Chaturvedi",
        role: "Associate Editor",
        affiliation: "Department of Electrical & Power Systems",
        specialization: "Renewable Microgrids, Power Electronics",
      },
    ],
    isActive: true,
    order: 3,
  },
  {
    id: "finance-economics",
    slug: "finance-economics",
    name: "Journal of Finance, Accounting & Economics",
    shortName: "IMJ-FAE",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Empirical and theoretical papers on corporate finance, fintech, macroeconomics, banking, and public policy.",
    subjects: ["Economics, Finance & Accounting"],
    editorialBoard: [
      {
        id: "fe-1",
        name: "Prof. Sanjay Sengupta",
        role: "Editor-in-Chief",
        affiliation: "School of Economics & Quantitative Finance",
        specialization: "Financial Markets, FinTech Regulation",
      },
    ],
    isActive: true,
    order: 4,
  },
  {
    id: "pharmacy-life-sciences",
    slug: "pharmacy-life-sciences",
    name: "Journal of Pharmacy & Life Sciences",
    shortName: "IMJ-PLS",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Peer-reviewed studies in pharmaceutical sciences, biotechnology, clinical research, and healthcare systems.",
    subjects: ["Biotechnology & Life Sciences", "Healthcare & Medical Sciences"],
    editorialBoard: [
      {
        id: "pl-1",
        name: "Dr. Kavita Iyer",
        role: "Editor-in-Chief",
        affiliation: "Institute of Pharmaceutical & Clinical Research",
        specialization: "Pharmacology, Clinical Trials",
      },
    ],
    isActive: true,
    order: 5,
  },
  {
    id: "social-sciences-law",
    slug: "social-sciences-law",
    name: "Journal of Social Sciences, Education & Law",
    shortName: "IMJ-SSEL",
    issnOnline: "XXXX-XXXX",
    issnPrint: "XXXX-XXXX",
    description:
      "Interdisciplinary scholarship in education policy, legal studies, sociology, humanities, and governance.",
    subjects: ["Social Sciences & Humanities", "Education & Law"],
    editorialBoard: [
      {
        id: "ss-1",
        name: "Prof. Nandini Menon",
        role: "Editor-in-Chief",
        affiliation: "School of Legal & Social Policy",
        specialization: "Constitutional Law, Higher Education Policy",
      },
    ],
    isActive: true,
    order: 6,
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
