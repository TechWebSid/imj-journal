import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { siteConfig } from "@/src/config/site";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";
import { isRazorpayConfigured } from "@/src/lib/payments";

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { paperId?: string };
    const paperId = body.paperId?.trim();
    if (!paperId) {
      return NextResponse.json({ error: "Missing paperId." }, { status: 400 });
    }

    const db = getAdminDb();
    const paperSnap = await db.collection("papers").doc(paperId).get();
    if (!paperSnap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const paper = paperSnap.data()!;
    if (user.role !== "admin" && paper.correspondingUid !== user.uid) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (paper.status !== "accepted") {
      return NextResponse.json(
        { error: "Processing charge is payable only after paper acceptance." },
        { status: 400 }
      );
    }

    const amountInr = siteConfig.processingCharge.amount;
    const currency = siteConfig.processingCharge.currency;
    let orderId = `order_dummy_${paperId}_${Date.now()}`;
    let mode: "dummy" | "razorpay" = "dummy";

    if (isRazorpayConfigured()) {
      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!;
      const keySecret = process.env.RAZORPAY_KEY_SECRET!;
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString(
        "base64"
      );

      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountInr * 100,
          currency,
          receipt: paperId,
          notes: { paperId },
        }),
      });

      if (!rzpRes.ok) {
        throw new Error("Razorpay order creation failed.");
      }

      const rzpData = (await rzpRes.json()) as { id: string };
      orderId = rzpData.id;
      mode = "razorpay";
    }

    await db.collection("payments").doc(orderId).set({
      paperId,
      orderId,
      paymentId: "",
      amount: amountInr,
      currency,
      status: "created",
      mode,
      correspondingUid: paper.correspondingUid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      orderId,
      amount: amountInr,
      currency,
      mode,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? null,
    });
  } catch (error) {
    console.error("Create payment order error:", error);
    return NextResponse.json(
      { error: "Unable to create payment order." },
      { status: 500 }
    );
  }
}
