import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { siteConfig } from "@/src/config/site";
import { getServerUser } from "@/src/lib/auth/session";
import {
  getCloudinaryConfig,
  isCloudinaryConfigured,
  signCloudinaryParams,
} from "@/src/lib/cloudinary";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput } from "@/src/lib/papers";
import {
  ALLOWED_PROOF_EXTENSIONS,
  isValidPaymentMethod,
  isValidTransactionId,
  MAX_PAYMENT_PROOF_BYTES,
  type PaymentMethod,
} from "@/src/lib/payments";

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";
    let paperId = "";
    let payerName = "";
    let transactionId = "";
    let paymentMethod: PaymentMethod = "upi_qr";
    let paidAtDate = getTodayIsoDate();
    let authorNote = "";
    let proofFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      paperId = String(form.get("paperId") ?? "").trim();
      payerName = String(form.get("payerName") ?? "").trim();
      transactionId = String(form.get("transactionId") ?? "").trim();
      const rawMethod = String(form.get("paymentMethod") ?? "upi_qr").trim();
      paymentMethod = isValidPaymentMethod(rawMethod) ? rawMethod : "upi_qr";
      const rawDate = String(form.get("paidAtDate") ?? "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        paidAtDate = rawDate;
      }
      authorNote = String(form.get("authorNote") ?? "").trim().slice(0, 300);

      const fileField = form.get("proof");
      if (fileField instanceof File && fileField.size > 0) {
        proofFile = fileField;
      }
    } else {
      const body = (await request.json()) as {
        paperId?: string;
        payerName?: string;
        transactionId?: string;
        paymentMethod?: string;
        paidAtDate?: string;
        authorNote?: string;
      };
      paperId = body.paperId?.trim() ?? "";
      payerName = body.payerName?.trim() ?? "";
      transactionId = body.transactionId?.trim() ?? "";
      const rawMethod = body.paymentMethod?.trim() ?? "upi_qr";
      paymentMethod = isValidPaymentMethod(rawMethod) ? rawMethod : "upi_qr";
      if (body.paidAtDate && /^\d{4}-\d{2}-\d{2}$/.test(body.paidAtDate.trim())) {
        paidAtDate = body.paidAtDate.trim();
      }
      authorNote = (body.authorNote?.trim() ?? "").slice(0, 300);
    }

    if (!paperId) {
      return NextResponse.json({ error: "Missing paperId." }, { status: 400 });
    }

    if (payerName.length < 2 || payerName.length > 120) {
      return NextResponse.json(
        { error: "Please enter the payer's full name (2–120 characters)." },
        { status: 400 }
      );
    }

    if (!isValidTransactionId(transactionId)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid UTR / Transaction Reference ID (6–64 alphanumeric characters).",
        },
        { status: 400 }
      );
    }

    if (proofFile) {
      const lowerName = proofFile.name.toLowerCase();
      const validExt = ALLOWED_PROOF_EXTENSIONS.some((ext) =>
        lowerName.endsWith(ext)
      );
      if (!validExt) {
        return NextResponse.json(
          {
            error:
              "Receipt file must be a PNG, JPG, JPEG, WEBP image or PDF document.",
          },
          { status: 400 }
        );
      }
      if (proofFile.size <= 0 || proofFile.size > MAX_PAYMENT_PROOF_BYTES) {
        return NextResponse.json(
          { error: "Receipt file size must be between 1 byte and 5 MB." },
          { status: 400 }
        );
      }
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const paperSnap = await paperRef.get();
    if (!paperSnap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const paper = paperSnap.data()!;
    if (user.role !== "admin" && paper.correspondingUid !== user.uid) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (paper.status !== "accepted") {
      const message =
        paper.status === "payment_pending"
          ? "A payment proof is already under editorial verification for this paper."
          : "Processing charge payment can only be submitted after paper acceptance.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    // Prevent duplicate active UTR / Transaction ID submissions
    const dupSnap = await db
      .collection("payments")
      .where("transactionId", "==", transactionId)
      .limit(5)
      .get();

    const hasActiveDuplicate = dupSnap.docs.some((doc) => {
      const s = String(doc.data().status ?? "");
      return s === "pending_verification" || s === "verified" || s === "paid";
    });
    if (hasActiveDuplicate) {
      return NextResponse.json(
        {
          error:
            "This UTR / Transaction Reference ID has already been submitted.",
        },
        { status: 409 }
      );
    }

    // Optional Cloudinary receipt upload
    let proofUrl = "";
    let proofFileName = "";
    if (proofFile) {
      if (!isCloudinaryConfigured()) {
        return NextResponse.json(
          {
            error:
              "Receipt upload requires Cloudinary configuration. You may submit with your UTR / Transaction ID alone.",
          },
          { status: 503 }
        );
      }

      const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
      const isPdf = proofFile.name.toLowerCase().endsWith(".pdf");
      const resourceType = isPdf ? "raw" : "image";
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = `payment_proofs/${paperId}`;
      const safeStem = proofFile.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-")
        .slice(0, 40);
      const publicId = `${safeStem || "receipt"}-${timestamp}`;

      const signature = signCloudinaryParams(
        {
          folder,
          public_id: publicId,
          timestamp,
          type: "upload",
        },
        apiSecret
      );

      const uploadForm = new FormData();
      uploadForm.append("file", proofFile, proofFile.name);
      uploadForm.append("api_key", apiKey);
      uploadForm.append("timestamp", String(timestamp));
      uploadForm.append("signature", signature);
      uploadForm.append("folder", folder);
      uploadForm.append("public_id", publicId);
      uploadForm.append("type", "upload");

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
        { method: "POST", body: uploadForm }
      );

      if (!uploadRes.ok) {
        throw new Error("Receipt upload to Cloudinary failed.");
      }

      const uploadJson = (await uploadRes.json()) as { secure_url?: string };
      proofUrl = uploadJson.secure_url ?? "";
      proofFileName = proofFile.name;
    }

    const paymentId = `pay_manual_${paperId}_${Date.now()}`;
    const paymentRef = db.collection("payments").doc(paymentId);

    const authors = Array.isArray(paper.authors)
      ? (paper.authors as PaperAuthorInput[])
      : [];
    const corrEmail =
      authors.find((a) => a.isCorresponding)?.email ?? user.email;
    const paperTitle = String(paper.title ?? paperId);

    await db.runTransaction(async (tx) => {
      const freshPaperSnap = await tx.get(paperRef);
      if (!freshPaperSnap.exists) {
        throw new Error("NOT_FOUND");
      }
      if (freshPaperSnap.data()!.status !== "accepted") {
        throw new Error("INVALID_STATUS");
      }

      tx.set(paymentRef, {
        paperId,
        paperTitle,
        correspondingUid: String(paper.correspondingUid ?? user.uid),
        payerName,
        payerEmail: corrEmail,
        transactionId,
        paymentMethod,
        paidAtDate,
        amount: siteConfig.processingCharge.amount,
        currency: siteConfig.processingCharge.currency,
        mode: "manual_qr",
        status: "pending_verification",
        proofUrl,
        proofFileName,
        authorNote,
        adminNote: "",
        verifiedBy: "",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.update(paperRef, {
        status: "payment_pending",
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paperRef.collection("history").doc(), {
        status: "payment_pending",
        note: `Manual QR payment proof submitted (UTR: ${transactionId}). Pending editorial verification.`,
        by: user.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json(
      { ok: true, paymentId, status: "payment_pending" },
      { status: 201 }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }
    if (msg === "INVALID_STATUS") {
      return NextResponse.json(
        { error: "Payment proof can only be submitted while the paper is accepted." },
        { status: 400 }
      );
    }
    console.error("Manual payment submit error:", error);
    return NextResponse.json(
      { error: "Unable to submit payment proof." },
      { status: 500 }
    );
  }
}
