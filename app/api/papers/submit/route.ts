import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { siteConfig } from "@/src/config/site";
import { getServerUser } from "@/src/lib/auth/session";
import { MAX_MANUSCRIPT_BYTES } from "@/src/lib/cloudinary";
import { sendJournalEmail } from "@/src/lib/email";
import { getAdminDb } from "@/src/lib/firebase/admin";
import {
  buildSearchTokens,
  slugifyTitle,
  type SubmitPaperPayload,
} from "@/src/lib/papers";
import { hasRole } from "@/src/lib/roles";

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user || !hasRole(user.role, ["author", "admin"])) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<SubmitPaperPayload>;
    const title = body.title?.trim() ?? "";
    const abstract = body.abstract?.trim() ?? "";
    const subject = body.subject?.trim() ?? "";
    const keywords = Array.isArray(body.keywords)
      ? body.keywords.map((k) => k.trim()).filter(Boolean)
      : [];
    const authors = Array.isArray(body.authors) ? body.authors : [];
    const manuscript = body.manuscript;

    if (title.length < 10 || title.length > 300) {
      return NextResponse.json(
        { error: "Title must be between 10 and 300 characters." },
        { status: 400 }
      );
    }

    if (abstract.length < 50 || abstract.length > 5000) {
      return NextResponse.json(
        { error: "Abstract must be between 50 and 5000 characters." },
        { status: 400 }
      );
    }

    if (!subject) {
      return NextResponse.json(
        { error: "Please select a subject area." },
        { status: 400 }
      );
    }

    if (keywords.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one keyword." },
        { status: 400 }
      );
    }

    if (authors.length === 0) {
      return NextResponse.json(
        { error: "At least one author is required." },
        { status: 400 }
      );
    }

    const correspondingCount = authors.filter((a) => a.isCorresponding).length;
    if (correspondingCount !== 1) {
      return NextResponse.json(
        { error: "Exactly one corresponding author must be selected." },
        { status: 400 }
      );
    }

    for (const author of authors) {
      if (
        !author.name?.trim() ||
        !author.email?.trim() ||
        !author.institute?.trim() ||
        !author.mobile?.trim()
      ) {
        return NextResponse.json(
          { error: "All author fields (name, email, institute, mobile) are required." },
          { status: 400 }
        );
      }
    }

    if (
      !manuscript?.publicId ||
      !manuscript?.fileName ||
      manuscript.bytes <= 0 ||
      manuscript.bytes > MAX_MANUSCRIPT_BYTES
    ) {
      return NextResponse.json(
        { error: "A valid uploaded DOC/DOCX manuscript is required." },
        { status: 400 }
      );
    }

    if (!body.declarationAccepted) {
      return NextResponse.json(
        { error: "You must accept the originality and blind-review declaration." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const year = new Date().getFullYear();
    const counterRef = db.collection("counters").doc(`papers_${year}`);

    const paperId = await db.runTransaction(async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const currentSeq = counterSnap.exists
        ? Number(counterSnap.data()?.seq ?? 0)
        : 0;
      const nextSeq = currentSeq + 1;
      tx.set(counterRef, { seq: nextSeq, year }, { merge: true });

      const padded = String(nextSeq).padStart(4, "0");
      const generatedId = `${siteConfig.paperIdPrefix}-${year}-${padded}`;
      const slug = `${slugifyTitle(title)}-${generatedId.toLowerCase()}`;
      const searchTokens = buildSearchTokens(
        generatedId,
        title,
        subject,
        keywords,
        authors
      );

      const paperRef = db.collection("papers").doc(generatedId);
      tx.set(paperRef, {
        paperId: generatedId,
        slug,
        title,
        abstract,
        keywords,
        subject,
        authors: authors.map((a) => ({
          name: a.name.trim(),
          email: a.email.trim(),
          institute: a.institute.trim(),
          mobile: a.mobile.trim(),
          isCorresponding: Boolean(a.isCorresponding),
        })),
        correspondingUid: user.uid,
        status: "submitted",
        manuscriptFile: {
          publicId: manuscript.publicId,
          fileName: manuscript.fileName,
          format: manuscript.format || "docx",
          bytes: manuscript.bytes,
        },
        finalPdf: null,
        volume: null,
        issue: null,
        pages: null,
        searchTokens,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      const historyRef = paperRef.collection("history").doc();
      tx.set(historyRef, {
        status: "submitted",
        note: "Manuscript submitted by corresponding author.",
        by: user.uid,
        at: FieldValue.serverTimestamp(),
      });

      return generatedId;
    });

    const corrEmail =
      authors.find((a) => a.isCorresponding)?.email?.trim() || user.email;
    await sendJournalEmail({
      to: corrEmail,
      event: "submission",
      paperId,
      paperTitle: title,
      note: "Your manuscript has entered our editorial queue.",
    });

    return NextResponse.json({ paperId }, { status: 201 });
  } catch (error) {
    console.error("Paper submission error:", error);
    return NextResponse.json(
      { error: "Unable to complete manuscript submission." },
      { status: 500 }
    );
  }
}
