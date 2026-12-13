import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import {
  buildAuthenticatedDownloadUrl,
  isCloudinaryConfigured,
} from "@/src/lib/cloudinary";
import { getAdminDb } from "@/src/lib/firebase/admin";

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const paperId = searchParams.get("paperId")?.trim();
  if (!paperId) {
    return NextResponse.json({ error: "Missing paperId." }, { status: 400 });
  }

  const db = getAdminDb();
  const paperSnap = await db.collection("papers").doc(paperId).get();
  if (!paperSnap.exists) {
    return NextResponse.json({ error: "Paper not found." }, { status: 404 });
  }

  const paper = paperSnap.data() as {
    correspondingUid?: string;
    manuscriptFile?: { publicId?: string; format?: string };
  };

  let authorized =
    user.role === "admin" || paper.correspondingUid === user.uid;

  if (!authorized && user.role === "reviewer") {
    const reviewSnap = await db
      .collection("reviews")
      .where("paperId", "==", paperId)
      .where("reviewerUid", "==", user.uid)
      .limit(1)
      .get();
    authorized = !reviewSnap.empty;
  }

  if (!authorized) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const publicId = paper.manuscriptFile?.publicId;
  const format = paper.manuscriptFile?.format ?? "docx";
  if (!publicId) {
    return NextResponse.json(
      { error: "Manuscript file not found." },
      { status: 404 }
    );
  }

  const url = buildAuthenticatedDownloadUrl(publicId, format, 300);
  return NextResponse.json({ url });
}
