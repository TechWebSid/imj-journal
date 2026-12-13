import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { wrapDocxWithBranding } from "@/src/lib/branding/docx-wrapper";
import {
  buildAuthenticatedDownloadUrl,
  fetchBufferIPv4,
  isCloudinaryConfigured,
} from "@/src/lib/cloudinary";
import { getAdminDb } from "@/src/lib/firebase/admin";

export async function GET(
  request: Request,
  context: { params: Promise<{ paperId: string }> }
) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured." },
      { status: 503 }
    );
  }

  const { paperId } = await context.params;
  const { searchParams } = new URL(request.url);
  const volumeParam = Number(searchParams.get("volume") ?? "0") || undefined;
  const issueParam = Number(searchParams.get("issue") ?? "0") || undefined;

  try {
    const db = getAdminDb();
    const snap = await db.collection("papers").doc(paperId).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const paper = snap.data()!;
    const isAllowedAuthor =
      paper.correspondingUid === user.uid &&
      (paper.status === "payment_done" ||
        paper.status === "copyright_signed" ||
        paper.status === "published");

    if (user.role !== "admin" && !isAllowedAuthor) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const publicId = paper.manuscriptFile?.publicId as string | undefined;
    const format = (paper.manuscriptFile?.format as string | undefined) ?? "docx";

    if (!publicId || format.toLowerCase() !== "docx") {
      return NextResponse.json(
        {
          error:
            "Branded wrapping is supported for .docx manuscripts. Convert .doc to .docx first.",
        },
        { status: 400 }
      );
    }

    const signedUrl = buildAuthenticatedDownloadUrl(publicId, format, 120);
    const { status, buffer: rawBuffer } = await fetchBufferIPv4(signedUrl);
    if (status < 200 || status >= 300) {
      throw new Error("Unable to fetch source DOCX from Cloudinary.");
    }
    const brandedBuffer = await wrapDocxWithBranding(rawBuffer, {
      paperId,
      volume: volumeParam ?? (typeof paper.volume === "number" ? paper.volume : 1),
      issue: issueParam ?? (typeof paper.issue === "number" ? paper.issue : 1),
      month: new Date().toLocaleString("en-US", { month: "long" }),
      year: new Date().getFullYear(),
    });

    return new NextResponse(new Uint8Array(brandedBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${paperId}-branded.docx"`,
      },
    });
  } catch (error) {
    console.error("Branded DOCX error:", error);
    return NextResponse.json(
      { error: "Unable to wrap DOCX with IMJ branding." },
      { status: 500 }
    );
  }
}
