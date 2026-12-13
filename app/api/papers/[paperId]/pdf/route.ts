import { NextResponse } from "next/server";
import {
  buildRawUploadDownloadUrl,
  isCloudinaryConfigured,
} from "@/src/lib/cloudinary";
import { getAdminDb } from "@/src/lib/firebase/admin";

export async function GET(
  _request: Request,
  context: { params: Promise<{ paperId: string }> }
) {
  const { paperId } = await context.params;
  if (!paperId) {
    return NextResponse.json({ error: "Missing paperId." }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const snap = await db.collection("papers").doc(paperId).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const paper = snap.data()!;
    if (paper.status !== "published" || !paper.finalPdf?.url) {
      return NextResponse.json(
        { error: "Published PDF is not available." },
        { status: 404 }
      );
    }

    const directUrl = String(paper.finalPdf.url);
    const publicId = paper.finalPdf.publicId as string | undefined;

    // 302 redirect directly to Cloudinary (zero Next.js server memory/bandwidth)
    const targetUrl =
      publicId && isCloudinaryConfigured()
        ? buildRawUploadDownloadUrl(publicId, 300)
        : directUrl;

    return NextResponse.redirect(targetUrl, 302);
  } catch (error) {
    console.error("Published PDF redirect error:", error);
    return NextResponse.json(
      { error: "Failed to locate published PDF." },
      { status: 500 }
    );
  }
}
