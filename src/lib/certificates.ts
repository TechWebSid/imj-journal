import fs from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { siteConfig } from "@/src/config/site";

export interface CertificatePdfInput {
  certificateNo: string;
  authorName: string;
  authorInstitute: string;
  paperId: string;
  paperTitle: string;
  subject?: string;
  volume: number;
  issue: number;
  month?: string;
  year?: number;
  pages: string;
  issuedDate: string;
}

export async function generateCertificatePdf(
  input: CertificatePdfInput
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 Landscape
  const { width, height } = page.getSize();

  const logoPath = path.join(process.cwd(), "public", "imj-logo.png");
  const logoBytes = await fs.readFile(logoPath);
  const logoImage = await pdfDoc.embedPng(logoBytes);

  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const serifRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const sansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const inkBlue = rgb(0.059, 0.118, 0.212); // #0F1E36
  const crimson = rgb(0.651, 0.11, 0.169); // #A61C2B
  const warmBg = rgb(0.985, 0.978, 0.965); // #FBF9F6
  const cardBg = rgb(1, 1, 1);
  const gold = rgb(0.72, 0.56, 0.22);
  const muted = rgb(0.35, 0.41, 0.5);
  const ruleColor = rgb(0.84, 0.81, 0.76);

  // Warm parchment background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: warmBg,
  });

  // Outer Deep Ink Blue border + Gold trim + Inner Crimson border
  page.drawRectangle({
    x: 22,
    y: 22,
    width: width - 44,
    height: height - 44,
    borderColor: inkBlue,
    borderWidth: 3,
  });
  page.drawRectangle({
    x: 31,
    y: 31,
    width: width - 62,
    height: height - 62,
    borderColor: gold,
    borderWidth: 1,
  });
  page.drawRectangle({
    x: 36,
    y: 36,
    width: width - 72,
    height: height - 72,
    borderColor: crimson,
    borderWidth: 0.75,
  });

  // Top Header Band
  page.drawRectangle({
    x: 36,
    y: height - 122,
    width: width - 72,
    height: 86,
    color: inkBlue,
  });

  // IMJ Crest Logo in header band
  page.drawImage(logoImage, {
    x: 56,
    y: height - 107,
    width: 56,
    height: 56,
  });

  const centerText = (
    text: string,
    y: number,
    font: typeof serifBold,
    size: number,
    color = inkBlue
  ) => {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (width - textWidth) / 2,
      y,
      size,
      font,
      color,
    });
  };

  // Header Typography
  const journalTitle = `${siteConfig.name.toUpperCase()} (${siteConfig.shortName})`;
  page.drawText(journalTitle, {
    x: 126,
    y: height - 70,
    size: 17.5,
    font: serifBold,
    color: rgb(0.98, 0.973, 0.961),
  });
  page.drawText(
    "Peer-Reviewed, Open Access, Fully Refereed International Journal",
    {
      x: 126,
      y: height - 90,
      size: 10.5,
      font: serifItalic,
      color: rgb(0.86, 0.88, 0.92),
    }
  );
  page.drawText(
    `ISSN (Online): ${siteConfig.issn.online}   |   ISSN (Print): ${siteConfig.issn.print}   |   ${siteConfig.url.replace(/^https?:\/\//, "")}`,
    {
      x: 126,
      y: height - 108,
      size: 8.5,
      font: sansRegular,
      color: rgb(0.75, 0.79, 0.86),
    }
  );

  // Certificate ID Badge (top-right in header band)
  const certTag = `CERT ID: ${input.certificateNo}`;
  const certTagW = sansBold.widthOfTextAtSize(certTag, 8.5);
  page.drawRectangle({
    x: width - 54 - certTagW - 14,
    y: height - 86,
    width: certTagW + 14,
    height: 22,
    color: crimson,
  });
  page.drawText(certTag, {
    x: width - 54 - certTagW - 7,
    y: height - 78,
    size: 8.5,
    font: sansBold,
    color: rgb(1, 1, 1),
  });

  // Main Title
  centerText(
    "CERTIFICATE OF PUBLICATION",
    height - 162,
    serifBold,
    25,
    crimson
  );
  page.drawLine({
    start: { x: width / 2 - 145, y: height - 174 },
    end: { x: width / 2 + 145, y: height - 174 },
    thickness: 1.5,
    color: gold,
  });

  centerText(
    "This is to proudly certify that",
    height - 198,
    serifItalic,
    13,
    muted
  );

  // Recipient Name & Institute
  centerText(input.authorName, height - 228, serifBold, 22, inkBlue);
  if (input.authorInstitute) {
    centerText(input.authorInstitute, height - 247, sansRegular, 10, muted);
  }

  centerText(
    "has authored and published the peer-reviewed research paper titled",
    height - 272,
    serifRegular,
    12,
    muted
  );

  // Framed Paper Topic / Title Card
  const boxX = 76;
  const boxW = width - 152;
  const boxY = height - 360;
  const boxH = 74;
  page.drawRectangle({
    x: boxX,
    y: boxY,
    width: boxW,
    height: boxH,
    color: cardBg,
    borderColor: ruleColor,
    borderWidth: 1,
  });
  page.drawRectangle({
    x: boxX,
    y: boxY,
    width: 4,
    height: boxH,
    color: crimson,
  });

  // Wrap title up to 3 lines cleanly inside the box
  const words = input.paperTitle.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (serifBold.widthOfTextAtSize(candidate, 13.5) > boxW - 44) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  const visibleLines = lines.slice(0, 3);
  const titleStartY =
    visibleLines.length === 1
      ? boxY + 34
      : visibleLines.length === 2
        ? boxY + 43
        : boxY + 51;
  visibleLines.forEach((line, idx) => {
    const prefix = idx === 0 ? '"' : "";
    const suffix = idx === visibleLines.length - 1 ? '"' : "";
    centerText(`${prefix}${line}${suffix}`, titleStartY - idx * 18, serifBold, 13.5, inkBlue);
  });

  if (input.subject) {
    centerText(
      `Subject Area: ${input.subject}`,
      boxY - 16,
      sansBold,
      9,
      crimson
    );
  }

  // Structured Metadata Strip
  const metaY = 160;
  const volLabel = `Volume ${String(input.volume).padStart(2, "0")}, Issue ${String(input.issue).padStart(2, "0")}`;
  const dateLabel = input.month
    ? `${input.month} ${input.year ?? 2026}`
    : input.issuedDate;

  const metaCols = [
    { label: "PAPER ID", value: input.paperId },
    { label: "CERTIFICATE NO.", value: input.certificateNo },
    { label: "PUBLICATION ISSUE", value: `${volLabel} (${dateLabel})` },
    { label: "PAGE RANGE & ISSUED", value: `pp. ${input.pages} · ${input.issuedDate}` },
  ];

  const colW = (width - 152) / metaCols.length;
  metaCols.forEach((col, i) => {
    const x = 76 + i * colW;
    page.drawRectangle({
      x: x + 4,
      y: metaY - 6,
      width: colW - 8,
      height: 40,
      color: cardBg,
      borderColor: ruleColor,
      borderWidth: 0.75,
    });
    page.drawText(col.label, {
      x: x + 12,
      y: metaY + 21,
      size: 7,
      font: sansBold,
      color: crimson,
    });
    page.drawText(col.value, {
      x: x + 12,
      y: metaY + 6,
      size: 8.5,
      font: sansBold,
      color: inkBlue,
    });
  });

  // Official Academic Seal (Left-Center)
  const sealX = 148;
  const sealY = 92;
  page.drawCircle({
    x: sealX,
    y: sealY,
    size: 34,
    borderColor: gold,
    borderWidth: 2,
    color: cardBg,
  });
  page.drawCircle({
    x: sealX,
    y: sealY,
    size: 28,
    borderColor: crimson,
    borderWidth: 1,
  });
  const s1 = "IMJ";
  page.drawText(s1, {
    x: sealX - serifBold.widthOfTextAtSize(s1, 13) / 2,
    y: sealY + 3,
    size: 13,
    font: serifBold,
    color: inkBlue,
  });
  const s2 = "VERIFIED";
  page.drawText(s2, {
    x: sealX - sansBold.widthOfTextAtSize(s2, 6.5) / 2,
    y: sealY - 10,
    size: 6.5,
    font: sansBold,
    color: crimson,
  });

  // Verification Registry Notice (Center)
  const verifyUrl = `${siteConfig.url}/verify/${input.certificateNo}`;
  centerText(
    "Online Certificate Verification Registry",
    102,
    sansBold,
    8.5,
    inkBlue
  );
  centerText(verifyUrl, 88, sansRegular, 8.5, crimson);
  centerText(
    `Issued on ${input.issuedDate}`,
    74,
    sansRegular,
    8,
    muted
  );

  // Editor-in-Chief Signature Block (Right)
  const sigX = width - 235;
  page.drawText("Editorial Board", {
    x: sigX + 26,
    y: 102,
    size: 13,
    font: serifItalic,
    color: inkBlue,
  });
  page.drawLine({
    start: { x: sigX, y: 94 },
    end: { x: sigX + 160, y: 94 },
    thickness: 1,
    color: inkBlue,
  });
  page.drawText("Editor-in-Chief", {
    x: sigX + 42,
    y: 80,
    size: 9,
    font: sansBold,
    color: inkBlue,
  });
  page.drawText(siteConfig.name, {
    x: sigX + 6,
    y: 67,
    size: 8,
    font: sansRegular,
    color: muted,
  });

  return pdfDoc.save();
}
