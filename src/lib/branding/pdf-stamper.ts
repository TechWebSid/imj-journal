import fs from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { siteConfig } from "@/src/config/site";
import type { BrandingMeta } from "./docx-wrapper";

export async function stampPdfWithBranding(
  pdfBuffer: Buffer,
  meta: BrandingMeta
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(pdfBuffer);
  const outDoc = await PDFDocument.create();

  const logoPath = path.join(process.cwd(), "public", "imj-logo.png");
  const logoBytes = await fs.readFile(logoPath);
  const logoImage = await outDoc.embedPng(logoBytes);

  const serifBold = await outDoc.embedFont(StandardFonts.TimesRomanBold);
  const sansBold = await outDoc.embedFont(StandardFonts.HelveticaBold);
  const sansRegular = await outDoc.embedFont(StandardFonts.Helvetica);

  const inkBlue = rgb(0.059, 0.118, 0.212); // #0F1E36
  const crimson = rgb(0.651, 0.11, 0.169); // #A61C2B

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const sideMargin = 36;
  const topReserved = 112;
  const bottomReserved = 58;
  const usableWidth = pageWidth - sideMargin * 2;
  const usableHeight = pageHeight - topReserved - bottomReserved;

  const vol = String(meta.volume ?? 1).padStart(2, "0");
  const iss = String(meta.issue ?? 1).padStart(2, "0");
  const monthYear = `${meta.month ?? "December"}-${meta.year ?? 2026}`;
  const host = siteConfig.url.replace(/^https?:\/\//, "");

  const srcPages = srcDoc.getPages();
  const embeddedPages = await outDoc.embedPages(srcPages);

  embeddedPages.forEach((embedded, idx) => {
    const page = outDoc.addPage([pageWidth, pageHeight]);

    // Scale original page into safe body region between IMJ header and footer
    const scale = Math.min(
      usableWidth / embedded.width,
      usableHeight / embedded.height,
      1
    );
    const drawW = embedded.width * scale;
    const drawH = embedded.height * scale;
    const drawX = (pageWidth - drawW) / 2;
    const drawY = bottomReserved + (usableHeight - drawH);

    page.drawPage(embedded, {
      x: drawX,
      y: drawY,
      width: drawW,
      height: drawH,
    });

    // --- TOP RUNNING HEADER ---
    page.drawImage(logoImage, {
      x: sideMargin,
      y: pageHeight - 66,
      width: 40,
      height: 40,
    });

    const issnLabel = `e-ISSN: ${siteConfig.issn.online}`;
    const issnW = sansBold.widthOfTextAtSize(issnLabel, 9);
    page.drawText(issnLabel, {
      x: pageWidth - sideMargin - issnW,
      y: pageHeight - 36,
      size: 9,
      font: sansBold,
      color: crimson,
    });

    page.drawText(`${siteConfig.name} (${siteConfig.shortName})`, {
      x: sideMargin + 50,
      y: pageHeight - 54,
      size: 13.5,
      font: serifBold,
      color: inkBlue,
    });

    const subText =
      "( Peer-Reviewed, Open Access, Fully Refereed International Journal )";
    const subW = serifBold.widthOfTextAtSize(subText, 9);
    page.drawText(subText, {
      x: (pageWidth - subW) / 2,
      y: pageHeight - 76,
      size: 9,
      font: serifBold,
      color: inkBlue,
    });

    const volText = `Volume:${vol}/Issue:${iss}/${monthYear}`;
    const idText = `Paper ID: ${meta.paperId}`;
    const idW = sansBold.widthOfTextAtSize(idText, 8.5);
    const hostW = sansBold.widthOfTextAtSize(host, 8.5);

    page.drawText(volText, {
      x: sideMargin,
      y: pageHeight - 92,
      size: 8.5,
      font: sansBold,
      color: inkBlue,
    });
    page.drawText(idText, {
      x: (pageWidth - idW) / 2,
      y: pageHeight - 92,
      size: 8.5,
      font: sansBold,
      color: crimson,
    });
    page.drawText(host, {
      x: pageWidth - sideMargin - hostW,
      y: pageHeight - 92,
      size: 8.5,
      font: sansBold,
      color: inkBlue,
    });

    page.drawLine({
      start: { x: sideMargin, y: pageHeight - 100 },
      end: { x: pageWidth - sideMargin, y: pageHeight - 100 },
      thickness: 1.2,
      color: inkBlue,
    });

    // --- BOTTOM RUNNING FOOTER ---
    page.drawLine({
      start: { x: sideMargin, y: 46 },
      end: { x: pageWidth - sideMargin, y: 46 },
      thickness: 1,
      color: inkBlue,
    });

    page.drawText(host, {
      x: sideMargin,
      y: 33,
      size: 8.5,
      font: sansBold,
      color: inkBlue,
    });

    const atText = `@${siteConfig.name}`;
    const atW = sansRegular.widthOfTextAtSize(atText, 8.5);
    page.drawText(atText, {
      x: pageWidth - sideMargin - atW,
      y: 33,
      size: 8.5,
      font: sansRegular,
      color: crimson,
    });

    const pageLabel = `[${idx + 1}]`;
    const pageLabelW = sansRegular.widthOfTextAtSize(pageLabel, 8.5);
    page.drawText(pageLabel, {
      x: (pageWidth - pageLabelW) / 2,
      y: 19,
      size: 8.5,
      font: sansRegular,
      color: inkBlue,
    });
  });

  return outDoc.save();
}
