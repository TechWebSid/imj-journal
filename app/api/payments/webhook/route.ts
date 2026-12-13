import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { sendJournalEmail } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput } from "@/src/lib/papers";
import { verifyRazorpayWebhookSignature } from "@/src/lib/payments";

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret is not configured." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("x-razorpay-signature") ?? "";
  const rawBody = await request.text();

  if (!signature || !verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: { id?: string; order_id?: string };
        };
      };
    };

    if (
      payload.event !== "payment.captured" &&
      payload.event !== "order.paid"
    ) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const paymentEntity = payload.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id ?? "";
    if (!orderId) {
      return NextResponse.json({ error: "Missing order_id." }, { status: 400 });
    }

    const db = getAdminDb();
    const paymentRef = db.collection("payments").doc(orderId);
    const paymentSnap = await paymentRef.get();
    if (!paymentSnap.exists) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const paperId = String(paymentSnap.data()?.paperId ?? "");
    const paperRef = db.collection("papers").doc(paperId);

    let paperTitle = paperId;
    let recipientEmail = "";

    await db.runTransaction(async (tx) => {
      const paperSnap = await tx.get(paperRef);
      if (!paperSnap.exists) return;

      const paper = paperSnap.data()!;
      paperTitle = String(paper.title ?? paperId);
      const authors = Array.isArray(paper.authors)
        ? (paper.authors as PaperAuthorInput[])
        : [];
      recipientEmail =
        authors.find((a) => a.isCorresponding)?.email ?? "";

      tx.update(paymentRef, {
        paymentId,
        status: "paid",
        updatedAt: FieldValue.serverTimestamp(),
      });

      if (paper.status === "accepted") {
        tx.update(paperRef, {
          status: "payment_done",
          updatedAt: FieldValue.serverTimestamp(),
        });
        tx.set(paperRef.collection("history").doc(), {
          status: "payment_done",
          note: `Processing charge verified via Razorpay (${paymentId}).`,
          by: "razorpay_webhook",
          at: FieldValue.serverTimestamp(),
        });
      }
    });

    if (recipientEmail) {
      await sendJournalEmail({
        to: recipientEmail,
        event: "payment_done",
        paperId,
        paperTitle,
        note: "Please complete the Copyright Form to proceed to publication.",
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json({ error: "Webhook error." }, { status: 500 });
  }
}
