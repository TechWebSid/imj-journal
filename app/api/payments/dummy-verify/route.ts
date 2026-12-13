import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { sendJournalEmail } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput } from "@/src/lib/papers";
import { isRazorpayConfigured } from "@/src/lib/payments";

export async function POST(request: Request) {
  if (isRazorpayConfigured()) {
    return NextResponse.json(
      { error: "Dummy payment is disabled when live Razorpay is configured." },
      { status: 403 }
    );
  }

  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      paperId?: string;
      orderId?: string;
    };
    const paperId = body.paperId?.trim();
    const orderId = body.orderId?.trim();

    if (!paperId || !orderId) {
      return NextResponse.json(
        { error: "Missing paperId or orderId." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const paymentRef = db.collection("payments").doc(orderId);

    let paperTitle = "";
    let recipientEmail = user.email;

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
      if (payment.paperId !== paperId || payment.mode !== "dummy") {
        throw new Error("INVALID_ORDER");
      }

      paperTitle = String(paper.title ?? paperId);
      const authors = Array.isArray(paper.authors)
        ? (paper.authors as PaperAuthorInput[])
        : [];
      const corr = authors.find((a) => a.isCorresponding);
      if (corr?.email) recipientEmail = corr.email;

      const dummyPaymentId = `pay_dummy_${Date.now()}`;
      tx.update(paymentRef, {
        paymentId: dummyPaymentId,
        status: "paid",
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.update(paperRef, {
        status: "payment_done",
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paperRef.collection("history").doc(), {
        status: "payment_done",
        note: `Processing charge verified (Test/Dummy Payment ${dummyPaymentId}).`,
        by: user.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    await sendJournalEmail({
      to: recipientEmail,
      event: "payment_done",
      paperId,
      paperTitle,
      note: "Please complete the Copyright Form to proceed to publication.",
    });

    return NextResponse.json({ ok: true, status: "payment_done" });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (msg === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    console.error("Dummy payment verify error:", error);
    return NextResponse.json(
      { error: "Unable to complete dummy payment." },
      { status: 500 }
    );
  }
}
