import { NextResponse } from "next/server";
import { generateCertificatePdf } from "@/src/lib/certificates";
import { getAdminDb } from "@/src/lib/firebase/admin";

export async function GET(
  _request: Request,
  context: { params: Promise<{ certificateNo: string }> }
) {
  const { certificateNo } = await context.params;
  if (!certificateNo) {
    return NextResponse.json(
      { error: "Missing certificate number." },
      { status: 400 }
    );
  }

  try {
    const db = getAdminDb();
    const snap = await db.collection("certificates").doc(certificateNo).get();
    if (!snap.exists) {
      return NextResponse.json(
        { error: "Certificate not found." },
        { status: 404 }
      );
    }

    const d = snap.data()!;
    const issuedDate =
      d.issuedAt && typeof d.issuedAt.toDate === "function"
        ? (d.issuedAt.toDate() as Date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "2026";

    const pdfBytes = await generateCertificatePdf({
      certificateNo: String(d.certificateNo ?? certificateNo),
      authorName: String(d.authorName ?? "Author"),
      authorInstitute: String(d.authorInstitute ?? ""),
      paperId: String(d.paperId ?? ""),
      paperTitle: String(d.paperTitle ?? ""),
      subject: typeof d.subject === "string" ? d.subject : undefined,
      volume: Number(d.volume ?? 1),
      issue: Number(d.issue ?? 1),
      month: typeof d.month === "string" ? d.month : undefined,
      year: typeof d.year === "number" ? d.year : undefined,
      pages: String(d.pages ?? "1–10"),
      issuedDate,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${certificateNo}.pdf"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Certificate PDF generation error:", error);
    return NextResponse.json(
      { error: "Unable to generate certificate PDF." },
      { status: 500 }
    );
  }
}
