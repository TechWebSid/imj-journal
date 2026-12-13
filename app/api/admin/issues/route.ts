import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";

export async function POST(request: Request) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      volume?: number;
      number?: number;
      month?: string;
      year?: number;
      isCurrent?: boolean;
    };

    const volume = Number(body.volume);
    const number = Number(body.number);
    const year = Number(body.year);
    const month = body.month?.trim() ?? "";

    if (!volume || !number || !year || !month) {
      return NextResponse.json(
        { error: "Volume, issue number, month, and year are required." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const docId = `vol-${volume}-issue-${number}`;
    await db.collection("issues").doc(docId).set(
      {
        volume,
        number,
        month,
        year,
        isCurrent: Boolean(body.isCurrent),
        isPublished: false,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({ ok: true, id: docId }, { status: 201 });
  } catch (error) {
    console.error("Create issue error:", error);
    return NextResponse.json(
      { error: "Failed to create volume/issue." },
      { status: 500 }
    );
  }
}
