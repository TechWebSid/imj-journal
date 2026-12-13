import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { stampPdfWithBranding } from "@/src/lib/branding/pdf-stamper";
import {
  getCloudinaryConfig,
  isCloudinaryConfigured,
  signCloudinaryParams,
} from "@/src/lib/cloudinary";

const MAX_PDF_BYTES = 25 * 1024 * 1024;

export async function POST(
  request: Request,
  context: { params: Promise<{ paperId: string }> }
) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured." },
      { status: 503 }
    );
  }

  const { paperId } = await context.params;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const volume = Number(form.get("volume") ?? "1") || 1;
    const issue = Number(form.get("issue") ?? "1") || 1;
    const month =
      String(form.get("month") ?? "").trim() ||
      new Date().toLocaleString("en-US", { month: "long" });
    const year = Number(form.get("year") ?? new Date().getFullYear());

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing PDF file." },
        { status: 400 }
      );
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only .pdf files can be stamped." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: "PDF size must be between 1 byte and 25 MB." },
        { status: 400 }
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const stampedBytes = await stampPdfWithBranding(inputBuffer, {
      paperId,
      volume,
      issue,
      month,
      year,
    });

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
      new Blob([Buffer.from(stampedBytes)], { type: "application/pdf" }),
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
      throw new Error("Cloudinary upload of stamped PDF failed.");
    }

    const uploadJson = (await uploadRes.json()) as {
      public_id: string;
      secure_url: string;
      bytes: number;
    };

    return NextResponse.json({
      publicId: uploadJson.public_id,
      url: uploadJson.secure_url,
      fileName: `${paperId}-branded.pdf`,
      bytes: uploadJson.bytes ?? stampedBytes.byteLength,
    });
  } catch (error) {
    console.error("Stamp PDF error:", error);
    return NextResponse.json(
      { error: "Failed to stamp and upload PDF." },
      { status: 500 }
    );
  }
}
