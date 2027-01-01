import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { sendJournalEmail } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput } from "@/src/lib/papers";

export async function POST(
  request: Request,
  context: { params: Promise<{ paymentId: string }> }
) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { paymentId } = await context.params;
  if (!paymentId) {
    return NextResponse.json({ error: "Missing paymentId." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as {
      action?: string;
      note?: string;
    };
    const action = body.action;
    const note = (body.note?.trim() ?? "").slice(0, 500);

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { error: "Action must be 'approve' or 'reject'." },
        { status: 400 }
      );
    }

    if (action === "reject" && !note) {
      return NextResponse.json(
        { error: "Please provide a reason when rejecting a payment." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paymentRef = db.collection("payments").doc(paymentId);

    let paperId = "";
    let paperTitle = "";
    let transactionId = "";
    let recipientEmail = "";

    await db.runTransaction(async (tx) => {
      const paymentSnap = await tx.get(paymentRef);
      if (!paymentSnap.exists) {
        throw new Error("NOT_FOUND");
      }

      const payment = paymentSnap.data()!;
      if (payment.status !== "pending_verification") {
        throw new Error("ALREADY_PROCESSED");
      }

      paperId = String(payment.paperId ?? "");
      transactionId = String(payment.transactionId ?? paymentId);
      const paperRef = db.collection("papers").doc(paperId);
      const paperSnap = await tx.get(paperRef);
      if (!paperSnap.exists) {
        throw new Error("NOT_FOUND");
      }

      const paper = paperSnap.data()!;
      paperTitle = String(paper.title ?? paperId);
      const authors = Array.isArray(paper.authors)
        ? (paper.authors as PaperAuthorInput[])
        : [];
      recipientEmail =
        authors.find((a) => a.isCorresponding)?.email ??
        String(payment.payerEmail ?? "");

      if (action === "approve") {
        tx.update(paymentRef, {
          status: "verified",
          adminNote: note,
          verifiedBy: admin.uid,
          verifiedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        tx.update(paperRef, {
          status: "payment_done",
          updatedAt: FieldValue.serverTimestamp(),
        });

        tx.set(paperRef.collection("history").doc(), {
          status: "payment_done",
          note: note
            ? `Manual payment verified (UTR: ${transactionId}). ${note}`
            : `Manual payment verified by editorial office (UTR: ${transactionId}).`,
          by: admin.uid,
          at: FieldValue.serverTimestamp(),
        });
      } else {
        tx.update(paymentRef, {
          status: "rejected",
          adminNote: note,
          verifiedBy: admin.uid,
          verifiedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        tx.update(paperRef, {
          status: "accepted",
          updatedAt: FieldValue.serverTimestamp(),
        });

        tx.set(paperRef.collection("history").doc(), {
          status: "accepted",
          note: `Manual payment rejected (UTR: ${transactionId}): ${note}. Please re-submit valid payment details.`,
          by: admin.uid,
          at: FieldValue.serverTimestamp(),
        });
      }
    });

    if (recipientEmail) {
      if (action === "approve") {
        await sendJournalEmail({
          to: recipientEmail,
          event: "payment_done",
          paperId,
          paperTitle,
          note: `Payment UTR ${transactionId} has been verified. Please complete the Copyright Form to proceed to publication.`,
        });
      } else {
        await sendJournalEmail({
          to: recipientEmail,
          event: "payment_rejected",
          paperId,
          paperTitle,
          note: `We could not verify payment UTR ${transactionId}. Reason: ${note}. Please log in to your Author Dashboard to re-submit valid payment details.`,
        });
      }
    }

    return NextResponse.json({
      ok: true,
      paymentStatus: action === "approve" ? "verified" : "rejected",
      paperStatus: action === "approve" ? "payment_done" : "accepted",
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Payment or paper not found." },
        { status: 404 }
      );
    }
    if (msg === "ALREADY_PROCESSED") {
      return NextResponse.json(
        { error: "This payment has already been verified or rejected." },
        { status: 409 }
      );
    }
    console.error("Verify manual payment error:", error);
    return NextResponse.json(
      { error: "Unable to process payment verification." },
      { status: 500 }
    );
  }
}
