import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { sendJournalEmail } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";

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
    const body = (await request.json()) as { reviewerUid?: string };
    const reviewerUid = body.reviewerUid?.trim();
    if (!reviewerUid) {
      return NextResponse.json(
        { error: "Select a reviewer." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const paperSnap = await paperRef.get();
    if (!paperSnap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const existingReview = await db
      .collection("reviews")
      .where("paperId", "==", paperId)
      .where("reviewerUid", "==", reviewerUid)
      .limit(1)
      .get();

    if (!existingReview.empty) {
      return NextResponse.json(
        { error: "This reviewer is already assigned to this paper." },
        { status: 409 }
      );
    }

    await db.runTransaction(async (tx) => {
      const reviewRef = db.collection("reviews").doc();
      tx.set(reviewRef, {
        paperId,
        reviewerUid,
        comments: "",
        privateNote: "",
        recommendation: null,
        assignedAt: FieldValue.serverTimestamp(),
        submittedAt: null,
      });

      tx.update(paperRef, {
        status: "under_review",
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paperRef.collection("history").doc(), {
        status: "under_review",
        note: "Assigned to peer reviewer for blind evaluation.",
        by: admin.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    const reviewerSnap = await db.collection("users").doc(reviewerUid).get();
    const reviewerEmail = String(reviewerSnap.data()?.email ?? "");
    const paperTitle = String(paperSnap.data()?.title ?? paperId);
    if (reviewerEmail) {
      await sendJournalEmail({
        to: reviewerEmail,
        event: "reviewer_assigned",
        paperId,
        paperTitle,
        note: "Please log in to the Reviewer Portal to evaluate this manuscript.",
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Assign reviewer error:", error);
    return NextResponse.json(
      { error: "Failed to assign reviewer." },
      { status: 500 }
    );
  }
}
