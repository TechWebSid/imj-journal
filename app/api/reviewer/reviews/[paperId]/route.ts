import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { ReviewRecommendation } from "@/src/lib/reviewer/queries";
import { hasRole } from "@/src/lib/roles";

const VALID_RECOMMENDATIONS: readonly ReviewRecommendation[] = [
  "accept",
  "minor_revision",
  "major_revision",
  "reject",
] as const;

interface SubmitReviewBody {
  comments?: string;
  privateNote?: string;
  recommendation?: ReviewRecommendation;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ paperId: string }> }
) {
  const user = await getServerUser();
  if (!user || !hasRole(user.role, ["reviewer", "admin"])) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { paperId } = await context.params;
  try {
    const body = (await request.json()) as SubmitReviewBody;
    const comments = body.comments?.trim() ?? "";
    const privateNote = body.privateNote?.trim() ?? "";
    const recommendation = body.recommendation;

    if (comments.length < 20) {
      return NextResponse.json(
        { error: "Comments to author must be at least 20 characters." },
        { status: 400 }
      );
    }

    if (
      !recommendation ||
      !VALID_RECOMMENDATIONS.includes(recommendation)
    ) {
      return NextResponse.json(
        { error: "Please select a valid recommendation." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const reviewSnap = await db
      .collection("reviews")
      .where("paperId", "==", paperId)
      .where("reviewerUid", "==", user.uid)
      .limit(1)
      .get();

    if (reviewSnap.empty && user.role !== "admin") {
      return NextResponse.json(
        { error: "You are not assigned to review this paper." },
        { status: 403 }
      );
    }

    if (reviewSnap.empty) {
      await db.collection("reviews").add({
        paperId,
        reviewerUid: user.uid,
        comments,
        privateNote,
        recommendation,
        assignedAt: FieldValue.serverTimestamp(),
        submittedAt: FieldValue.serverTimestamp(),
      });
    } else {
      await reviewSnap.docs[0].ref.update({
        comments,
        privateNote,
        recommendation,
        submittedAt: FieldValue.serverTimestamp(),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Submit review error:", error);
    return NextResponse.json(
      { error: "Failed to submit review." },
      { status: 500 }
    );
  }
}
