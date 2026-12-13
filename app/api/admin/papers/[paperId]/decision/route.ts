import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { sendJournalEmail } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput, PaperStatus } from "@/src/lib/papers";

const ALLOWED_DECISIONS: readonly PaperStatus[] = [
  "under_review",
  "revision_requested",
  "accepted",
  "rejected",
] as const;

export async function POST(
  request: Request,
  context: { params: Promise<{ paperId: string }> }
) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { paperId } = await context.params;
  try {
    const body = (await request.json()) as {
      status?: PaperStatus;
      note?: string;
    };
    const status = body.status;
    const note = body.note?.trim() ?? "";

    if (!status || !ALLOWED_DECISIONS.includes(status)) {
      return NextResponse.json(
        { error: "Invalid editorial decision status." },
        { status: 400 }
      );
    }

    if (!note) {
      return NextResponse.json(
        { error: "Please include an editorial note for the author timeline." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const snap = await paperRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    await db.runTransaction(async (tx) => {
      tx.update(paperRef, {
        status,
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paperRef.collection("history").doc(), {
        status,
        note,
        by: admin.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    const paperData = snap.data()!;
    const authors = Array.isArray(paperData.authors)
      ? (paperData.authors as PaperAuthorInput[])
      : [];
    const corrEmail = authors.find((a) => a.isCorresponding)?.email ?? "";
    if (
      corrEmail &&
      (status === "revision_requested" ||
        status === "rejected" ||
        status === "accepted")
    ) {
      await sendJournalEmail({
        to: corrEmail,
        event: status,
        paperId,
        paperTitle: String(paperData.title ?? paperId),
        note,
      });
    }

    return NextResponse.json({ ok: true, status });
  } catch (error) {
    console.error("Editorial decision error:", error);
    return NextResponse.json(
      { error: "Failed to record editorial decision." },
      { status: 500 }
    );
  }
}
