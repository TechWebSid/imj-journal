import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { MAX_MANUSCRIPT_BYTES } from "@/src/lib/cloudinary";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { ManuscriptFileMeta } from "@/src/lib/papers";

interface ReviseBody {
  manuscript?: ManuscriptFileMeta;
  note?: string;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ paperId: string }> }
) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { paperId } = await context.params;
  if (!paperId) {
    return NextResponse.json({ error: "Missing paperId." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as ReviseBody;
    const manuscript = body.manuscript;
    const note = body.note?.trim() || "Revised manuscript uploaded by author.";

    if (
      !manuscript?.publicId ||
      !manuscript?.fileName ||
      manuscript.bytes <= 0 ||
      manuscript.bytes > MAX_MANUSCRIPT_BYTES
    ) {
      return NextResponse.json(
        { error: "Valid revised DOC/DOCX file metadata is required." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const snap = await paperRef.get();

    if (!snap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const data = snap.data()!;
    if (user.role !== "admin" && data.correspondingUid !== user.uid) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (data.status !== "revision_requested") {
      return NextResponse.json(
        { error: "Revisions can only be uploaded when revision is requested." },
        { status: 400 }
      );
    }

    await db.runTransaction(async (tx) => {
      tx.update(paperRef, {
        manuscriptFile: {
          publicId: manuscript.publicId,
          fileName: manuscript.fileName,
          format: manuscript.format || "docx",
          bytes: manuscript.bytes,
        },
        status: "under_review",
        updatedAt: FieldValue.serverTimestamp(),
      });

      const historyRef = paperRef.collection("history").doc();
      tx.set(historyRef, {
        status: "under_review",
        note,
        by: user.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json({ ok: true, status: "under_review" });
  } catch (error) {
    console.error("Revision upload error:", error);
    return NextResponse.json(
      { error: "Failed to submit revised manuscript." },
      { status: 500 }
    );
  }
}
