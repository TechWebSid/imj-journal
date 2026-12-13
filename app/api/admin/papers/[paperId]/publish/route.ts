import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { siteConfig } from "@/src/config/site";
import { getServerUser } from "@/src/lib/auth/session";
import {
  convertDocxToPdf,
  isConvertApiConfigured,
} from "@/src/lib/branding/docx-to-pdf";
import { stampPdfWithBranding } from "@/src/lib/branding/pdf-stamper";
import { generateCertificatePdf } from "@/src/lib/certificates";
import {
  buildAuthenticatedDownloadUrl,
  fetchBufferIPv4,
  getCloudinaryConfig,
  isCloudinaryConfigured,
  signCloudinaryParams,
} from "@/src/lib/cloudinary";
import { sendJournalEmail, type EmailAttachment } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";
import type { PaperAuthorInput } from "@/src/lib/papers";

interface FinalPdfMeta {
  publicId: string;
  url: string;
  fileName: string;
  bytes: number;
}

interface PublishBody {
  volume?: number;
  issue?: number;
  pages?: string;
  autoConvertDocx?: boolean;
  finalPdf?: FinalPdfMeta;
}

async function uploadBrandedPdfToCloudinary(
  paperId: string,
  year: number,
  pdfBytes: Uint8Array
): Promise<FinalPdfMeta> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `published/${year}`;
  const publicId = `${paperId.toLowerCase()}-${timestamp}`;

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
  uploadForm.append(
    "file",
    new Blob([Buffer.from(pdfBytes)], { type: "application/pdf" }),
    `${paperId}.pdf`
  );
  uploadForm.append("api_key", apiKey);
  uploadForm.append("timestamp", String(timestamp));
  uploadForm.append("signature", signature);
  uploadForm.append("folder", folder);
  uploadForm.append("public_id", publicId);
  uploadForm.append("type", "upload");

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
    { method: "POST", body: uploadForm }
  );

  if (!uploadRes.ok) {
    throw new Error("Cloudinary upload of branded PDF failed.");
  }

  const uploadJson = (await uploadRes.json()) as {
    public_id: string;
    secure_url: string;
    bytes: number;
  };

  return {
    publicId: uploadJson.public_id,
    url: uploadJson.secure_url,
    fileName: `${paperId}-branded.pdf`,
    bytes: uploadJson.bytes ?? pdfBytes.byteLength,
  };
}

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
    const body = (await request.json()) as PublishBody;
    const volume = Number(body.volume);
    const issue = Number(body.issue);
    const pages = body.pages?.trim() ?? "";

    if (!volume || !issue || !pages) {
      return NextResponse.json(
        { error: "Volume, issue, and page numbers are required." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const preSnap = await paperRef.get();
    if (!preSnap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const preData = preSnap.data()!;
    const year = new Date().getFullYear();
    const month = new Date().toLocaleString("en-US", { month: "long" });

    let finalPdf = body.finalPdf;
    let brandedPdfBytes: Uint8Array | null = null;

    // 1-Click Auto-Conversion from Author's DOCX -> Branded PDF
    if (!finalPdf?.publicId || !finalPdf?.url) {
      if (!isConvertApiConfigured()) {
        return NextResponse.json(
          {
            error:
              "Upload a final PDF or add CONVERTAPI_SECRET in .env.local for 1-click auto DOCX-to-PDF conversion.",
          },
          { status: 400 }
        );
      }

      if (!isCloudinaryConfigured()) {
        return NextResponse.json(
          { error: "Cloudinary is not configured." },
          { status: 503 }
        );
      }

      const srcPublicId = preData.manuscriptFile?.publicId as
        | string
        | undefined;
      const srcFormat =
        (preData.manuscriptFile?.format as string | undefined) ?? "docx";

      if (!srcPublicId || srcFormat.toLowerCase() !== "docx") {
        return NextResponse.json(
          {
            error:
              "Auto-conversion requires an uploaded .docx manuscript. Upload a PDF manually for .doc files.",
          },
          { status: 400 }
        );
      }

      const signedDocxUrl = buildAuthenticatedDownloadUrl(
        srcPublicId,
        srcFormat,
        120
      );
      const { status: dlStatus, buffer: docxBuffer } =
        await fetchBufferIPv4(signedDocxUrl);
      if (dlStatus < 200 || dlStatus >= 300) {
        throw new Error("Failed to fetch author DOCX from Cloudinary.");
      }

      const rawPdfBuffer = await convertDocxToPdf(
        docxBuffer,
        `${paperId}.docx`
      );
      brandedPdfBytes = await stampPdfWithBranding(rawPdfBuffer, {
        paperId,
        volume,
        issue,
        month,
        year,
      });

      finalPdf = await uploadBrandedPdfToCloudinary(
        paperId,
        year,
        brandedPdfBytes
      );
    }

    const certCounterRef = db.collection("counters").doc(`certs_${year}`);
    const issueRef = db.collection("issues").doc(`vol-${volume}-issue-${issue}`);

    let paperTitle = paperId;
    let paperSubject = "";
    let corrAuthor: PaperAuthorInput | undefined;
    const certificateNos: string[] = [];

    await db.runTransaction(async (tx) => {
      const [paperSnap, certCounterSnap, issueSnap] = await Promise.all([
        tx.get(paperRef),
        tx.get(certCounterRef),
        tx.get(issueRef),
      ]);

      if (!paperSnap.exists) {
        throw new Error("NOT_FOUND");
      }

      const paper = paperSnap.data()!;
      paperTitle = String(paper.title ?? paperId);
      paperSubject = String(paper.subject ?? "");
      const authors = Array.isArray(paper.authors)
        ? (paper.authors as PaperAuthorInput[])
        : [];
      corrAuthor = authors.find((a) => a.isCorresponding) ?? authors[0];

      let certSeq = certCounterSnap.exists
        ? Number(certCounterSnap.data()?.seq ?? 0)
        : 0;

      for (const author of authors) {
        certSeq += 1;
        const certNo = `${siteConfig.paperIdPrefix}-CERT-${year}-${String(certSeq).padStart(4, "0")}`;
        certificateNos.push(certNo);
        tx.set(db.collection("certificates").doc(certNo), {
          certificateNo: certNo,
          paperId,
          paperTitle,
          subject: paperSubject,
          authorName: author.name,
          authorInstitute: author.institute,
          correspondingUid: paper.correspondingUid ?? "",
          volume,
          issue,
          month,
          year,
          pages,
          issuedAt: FieldValue.serverTimestamp(),
        });
      }

      tx.set(certCounterRef, { seq: certSeq, year }, { merge: true });

      if (!issueSnap.exists) {
        tx.set(issueRef, {
          volume,
          number: issue,
          month,
          year,
          isCurrent: true,
          isPublished: true,
          updatedAt: FieldValue.serverTimestamp(),
        });
      } else {
        tx.update(issueRef, {
          isPublished: true,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      tx.update(paperRef, {
        status: "published",
        volume,
        issue,
        pages,
        finalPdf,
        publishedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paperRef.collection("history").doc(), {
        status: "published",
        note: `Published in Volume ${volume}, Issue ${issue} (pp. ${pages}).`,
        by: admin.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    if (corrAuthor?.email) {
      const attachments: EmailAttachment[] = [];

      if (brandedPdfBytes) {
        attachments.push({
          filename: `${paperId}-published.pdf`,
          content: Buffer.from(brandedPdfBytes),
        });
      }

      if (certificateNos[0]) {
        const certPdf = await generateCertificatePdf({
          certificateNo: certificateNos[0],
          authorName: corrAuthor.name,
          authorInstitute: corrAuthor.institute,
          paperId,
          paperTitle,
          subject: paperSubject || undefined,
          volume,
          issue,
          month,
          year,
          pages,
          issuedDate: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        });
        attachments.push({
          filename: `${certificateNos[0]}.pdf`,
          content: Buffer.from(certPdf),
        });
      }

      await sendJournalEmail({
        to: corrAuthor.email,
        event: "published",
        paperId,
        paperTitle,
        note: `Published in Vol. ${volume}, Issue ${issue} (pp. ${pages}). Certificate(s): ${certificateNos.join(", ")}.`,
        attachments,
      });
    }

    return NextResponse.json({
      ok: true,
      status: "published",
      certificateNos,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }
    console.error("Publish error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to publish paper.",
      },
      { status: 500 }
    );
  }
}
