import { NextResponse } from "next/server";
import { generateBrandedDocxTemplate } from "@/src/lib/branding/docx-wrapper";

export async function GET() {
  try {
    const buffer = await generateBrandedDocxTemplate();
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition":
          'attachment; filename="IMJ-Manuscript-Template.docx"',
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Template generation error:", error);
    return NextResponse.json(
      { error: "Unable to generate DOCX template." },
      { status: 500 }
    );
  }
}
