import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";
import {
  ensureSeededJournals,
  slugifyJournalName,
  type EditorialMember,
} from "@/src/lib/journals";

export async function GET() {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const journals = await ensureSeededJournals();
  return NextResponse.json({ journals });
}

export async function POST(request: Request) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      slug?: string;
      shortName?: string;
      issnOnline?: string;
      issnPrint?: string;
      description?: string;
      subjects?: string[];
      editorialBoard?: EditorialMember[];
      order?: number;
    };

    const name = body.name?.trim() ?? "";
    const slug = slugifyJournalName(body.slug?.trim() || name);
    const description = body.description?.trim() ?? "";

    if (name.length < 3 || !slug) {
      return NextResponse.json(
        { error: "Journal name must be at least 3 characters." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const docRef = db.collection("journals").doc(slug);
    const existing = await docRef.get();
    if (existing.exists) {
      return NextResponse.json(
        { error: "A journal with this slug already exists." },
        { status: 409 }
      );
    }

    const record = {
      id: slug,
      slug,
      name,
      shortName: body.shortName?.trim() || "IMJ",
      issnOnline: body.issnOnline?.trim() || "XXXX-XXXX",
      issnPrint: body.issnPrint?.trim() || "XXXX-XXXX",
      description,
      subjects: Array.isArray(body.subjects)
        ? body.subjects.map((s) => s.trim()).filter(Boolean)
        : [],
      editorialBoard: Array.isArray(body.editorialBoard)
        ? body.editorialBoard
        : [],
      isActive: true,
      order: Number(body.order) || 10,
      createdBy: admin.uid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await docRef.set(record);
    return NextResponse.json({ ok: true, journal: record }, { status: 201 });
  } catch (error) {
    console.error("Create journal error:", error);
    return NextResponse.json(
      { error: "Failed to create journal." },
      { status: 500 }
    );
  }
}
