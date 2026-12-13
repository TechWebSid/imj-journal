import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { sendJournalEmail } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput } from "@/src/lib/papers";
import {
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
} from "@/src/lib/payments";

export async function POST(request: Request) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      { error: "Razorpay is not configured." },
      { status: 400 }
    );
  }

  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      paperId?: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const paperId = body.paperId?.trim();
    const orderId = body.razorpay_order_id?.trim();
    const paymentId = body.razorpay_payment_id?.trim();
    const signature = body.razorpay_signature?.trim();

    if (!paperId || !orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing required Razorpay payment parameters." },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET!;
    const valid = verifyRazorpayPaymentSignature(
      orderId,
      paymentId,
      signature,
      keySecret
    );
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid Razorpay payment signature." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const paymentRef = db.collection("payments").doc(orderId);

    let paperTitle = "";
    let recipientEmail = user.email;
    let alreadyPaid = false;

    await db.runTransaction(async (tx) => {
      const [paperSnap, paymentSnap] = await Promise.all([
        tx.get(paperRef),
        tx.get(paymentRef),
      ]);

      if (!paperSnap.exists || !paymentSnap.exists) {
        throw new Error("NOT_FOUND");
      }

      const paper = paperSnap.data()!;
      const payment = paymentSnap.data()!;

      if (user.role !== "admin" && paper.correspondingUid !== user.uid) {
        throw new Error("FORBIDDEN");
      }
      if (payment.paperId !== paperId || payment.mode !== "razorpay") {
        throw new Error("INVALID_ORDER");
      }
      if (payment.status === "paid") {
        alreadyPaid = true;
        return;
      }

      paperTitle = String(paper.title ?? paperId);
      const authors = Array.isArray(paper.authors)
        ? (paper.authors as PaperAuthorInput[])
        : [];
      const corr = authors.find((a) => a.isCorresponding);
      if (corr?.email) recipientEmail = corr.email;

      tx.update(paymentRef, {
        paymentId,
        razorpaySignature: signature,
        status: "paid",
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.update(paperRef, {
        status: "payment_done",
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paperRef.collection("history").doc(), {
        status: "payment_done",
        note: `Processing charge verified (Razorpay ${paymentId}).`,
        by: user.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    if (!alreadyPaid) {
      await sendJournalEmail({
        to: recipientEmail,
        event: "payment_done",
        paperId,
        paperTitle,
        note: "Please complete the Copyright Form to proceed to publication.",
      });
    }

    return NextResponse.json({ ok: true, status: "payment_done" });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json({ error: "Order or paper not found." }, { status: 404 });
    }
    if (msg === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (msg === "INVALID_ORDER") {
      return NextResponse.json({ error: "Invalid payment order." }, { status: 400 });
    }
    console.error("Razorpay verify error:", error);
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
