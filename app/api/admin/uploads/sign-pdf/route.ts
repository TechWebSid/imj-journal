import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import {
  getCloudinaryConfig,
  isCloudinaryConfigured,
  signCloudinaryParams,
} from "@/src/lib/cloudinary";

const MAX_PDF_BYTES = 25 * 1024 * 1024;

export async function POST(request: Request) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured in .env.local." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      fileName?: string;
      bytes?: number;
    };
    const fileName = body.fileName?.trim() ?? "";
    const bytes = Number(body.bytes ?? 0);

    if (!fileName.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Final published file must be a .pdf." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(bytes) || bytes <= 0 || bytes > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: "PDF size must be between 1 byte and 25 MB." },
        { status: 400 }
      );
    }

    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    const timestamp = Math.floor(Date.now() / 1000);
    const year = new Date().getFullYear();
    const folder = `published/${year}`;
    const safeStem = fileName
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .slice(0, 40);
    const publicId = `${safeStem || "paper"}-${timestamp}`;

    const signature = signCloudinaryParams(
      {
        folder,
        public_id: publicId,
        timestamp,
        type: "upload",
      },
      apiSecret
    );

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      folder,
      publicId,
      signature,
      type: "upload",
      resourceType: "raw",
    });
  } catch (error) {
    console.error("Sign PDF error:", error);
    return NextResponse.json(
      { error: "Failed to authorize PDF upload." },
      { status: 500 }
    );
  }
}
