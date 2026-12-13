import fs from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import { siteConfig } from "@/src/config/site";

export interface BrandingMeta {
  paperId: string;
  volume?: number | null;
  issue?: number | null;
  month?: string;
  year?: number;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function loadImjLogoPng(): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), "public", "imj-logo.png");
  return fs.readFile(logoPath);
}

function buildHeaderXml(meta: BrandingMeta): string {
  const vol = String(meta.volume ?? 1).padStart(2, "0");
  const iss = String(meta.issue ?? 1).padStart(2, "0");
  const monthYear = `${meta.month ?? "December"}-${meta.year ?? 2026}`;
  const host = siteConfig.url.replace(/^https?:\/\//, "");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
       xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
       xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
       xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9360" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:bottom w:val="single" w:sz="8" w:space="0" w:color="0F1E36"/>
        <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tblGrid>
      <w:gridCol w:w="1400"/>
      <w:gridCol w:w="7960"/>
    </w:tblGrid>
    <w:tr>
      <w:tc>
        <w:tcPr><w:tcW w:w="1400" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p>
          <w:pPr><w:spacing w:before="0" w:after="40"/></w:pPr>
          <w:r>
            <w:drawing>
              <wp:inline distT="0" distB="0" distL="0" distR="0">
                <wp:extent cx="520000" cy="520000"/>
                <wp:docPr id="901" name="IMJ Logo"/>
                <a:graphic>
                  <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                    <pic:pic>
                      <pic:nvPicPr>
                        <pic:cNvPr id="901" name="imj_logo.png"/>
                        <pic:cNvPicPr/>
                      </pic:nvPicPr>
                      <pic:blipFill>
                        <a:blip r:embed="rIdImjLogo"/>
                        <a:stretch><a:fillRect/></a:stretch>
                      </pic:blipFill>
                      <pic:spPr>
                        <a:xfrm><a:off x="0" y="0"/><a:ext cx="520000" cy="520000"/></a:xfrm>
                        <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                      </pic:spPr>
                    </pic:pic>
                  </a:graphicData>
                </a:graphic>
              </wp:inline>
            </w:drawing>
          </w:r>
        </w:p>
      </w:tc>
      <w:tc>
        <w:tcPr><w:tcW w:w="7960" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p>
          <w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="20"/></w:pPr>
          <w:r>
            <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="A61C2B"/><w:sz w:val="18"/></w:rPr>
            <w:t>e-ISSN: ${escapeXml(siteConfig.issn.online)}</w:t>
          </w:r>
        </w:p>
        <w:p>
          <w:pPr><w:jc w:val="left"/><w:spacing w:before="0" w:after="20"/></w:pPr>
          <w:r>
            <w:rPr><w:rFonts w:ascii="Cambria" w:hAnsi="Cambria"/><w:b/><w:color w:val="0F1E36"/><w:sz w:val="26"/></w:rPr>
            <w:t>${escapeXml(siteConfig.name)} (${escapeXml(siteConfig.shortName)})</w:t>
          </w:r>
        </w:p>
        <w:p>
          <w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="20"/></w:pPr>
          <w:r>
            <w:rPr><w:rFonts w:ascii="Cambria" w:hAnsi="Cambria"/><w:b/><w:color w:val="0F1E36"/><w:sz w:val="18"/></w:rPr>
            <w:t>( Peer-Reviewed, Open Access, Fully Refereed International Journal )</w:t>
          </w:r>
        </w:p>
        <w:p>
          <w:pPr><w:jc w:val="both"/><w:spacing w:before="0" w:after="40"/></w:pPr>
          <w:r>
            <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="0F1E36"/><w:sz w:val="18"/></w:rPr>
            <w:t xml:space="preserve">Volume:${vol}/Issue:${iss}/${escapeXml(monthYear)}     Paper ID: ${escapeXml(meta.paperId)}     ${escapeXml(host)}</w:t>
          </w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl>
  <w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>
</w:hdr>`;
}

function buildFooterXml(): string {
  const host = siteConfig.url.replace(/^https?:\/\//, "");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr>
      <w:pBdr>
        <w:top w:val="single" w:sz="8" w:space="4" w:color="0F1E36"/>
      </w:pBdr>
      <w:tabs>
        <w:tab w:val="right" w:pos="9360"/>
      </w:tabs>
      <w:spacing w:before="40" w:after="20"/>
    </w:pPr>
    <w:r>
      <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="0F1E36"/><w:sz w:val="18"/></w:rPr>
      <w:t>${escapeXml(host)}</w:t>
    </w:r>
    <w:r><w:tab/></w:r>
    <w:r>
      <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="A61C2B"/><w:sz w:val="18"/></w:rPr>
      <w:t>@${escapeXml(siteConfig.name)}</w:t>
    </w:r>
  </w:p>
  <w:p>
    <w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0"/></w:pPr>
    <w:r>
      <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="0F1E36"/><w:sz w:val="18"/></w:rPr>
      <w:t>[</w:t>
    </w:r>
    <w:fldSimple w:instr="PAGE"/>
    <w:r>
      <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="0F1E36"/><w:sz w:val="18"/></w:rPr>
      <w:t>]</w:t>
    </w:r>
  </w:p>
</w:ftr>`;
}

export async function wrapDocxWithBranding(
  docxBuffer: Buffer,
  meta: BrandingMeta
): Promise<Buffer> {
  const zip = await JSZip.loadAsync(docxBuffer);
  const logoPng = await loadImjLogoPng();

  // 1. Add logo media & header/footer XML parts
  zip.file("word/media/imj_logo.png", logoPng);
  zip.file("word/header_imj.xml", buildHeaderXml(meta));
  zip.file("word/footer_imj.xml", buildFooterXml());

  // 2. Add relationship file for header_imj.xml -> imj_logo.png
  zip.file(
    "word/_rels/header_imj.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdImjLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/imj_logo.png"/>
</Relationships>`
  );

  // 3. Ensure [Content_Types].xml declares png + header + footer
  const ctFile = zip.file("[Content_Types].xml");
  if (ctFile) {
    let ctXml = await ctFile.async("string");
    if (!ctXml.includes('Extension="png"')) {
      ctXml = ctXml.replace(
        "</Types>",
        '<Default Extension="png" ContentType="image/png"/></Types>'
      );
    }
    if (!ctXml.includes("/word/header_imj.xml")) {
      ctXml = ctXml.replace(
        "</Types>",
        '<Override PartName="/word/header_imj.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>'
      );
    }
    if (!ctXml.includes("/word/footer_imj.xml")) {
      ctXml = ctXml.replace(
        "</Types>",
        '<Override PartName="/word/footer_imj.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'
      );
    }
    zip.file("[Content_Types].xml", ctXml);
  }

  // 4. Register header_imj.xml and footer_imj.xml in word/_rels/document.xml.rels
  const relsPath = "word/_rels/document.xml.rels";
  const relsFile = zip.file(relsPath);
  const headerRelId = "rIdImjHdr991";
  const footerRelId = "rIdImjFtr992";

  if (relsFile) {
    let relsXml = await relsFile.async("string");
    if (!relsXml.includes(headerRelId)) {
      relsXml = relsXml.replace(
        "</Relationships>",
        `<Relationship Id="${headerRelId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header_imj.xml"/></Relationships>`
      );
    }
    if (!relsXml.includes(footerRelId)) {
      relsXml = relsXml.replace(
        "</Relationships>",
        `<Relationship Id="${footerRelId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer_imj.xml"/></Relationships>`
      );
    }
    zip.file(relsPath, relsXml);
  }

  // 5. Update every <w:sectPr> in word/document.xml so every page displays IMJ header & footer
  const docFile = zip.file("word/document.xml");
  if (docFile) {
    let docXml = await docFile.async("string");

    // Remove existing headerReference / footerReference / titlePg inside sectPr blocks
    docXml = docXml.replace(/<w:headerReference[^>]*\/>/g, "");
    docXml = docXml.replace(/<w:footerReference[^>]*\/>/g, "");
    docXml = docXml.replace(/<w:titlePg[^>]*\/>/g, "");

    const refs = `<w:headerReference w:type="default" r:id="${headerRelId}"/><w:footerReference w:type="default" r:id="${footerRelId}"/>`;
    const safeMargins = `<w:pgMar w:top="2160" w:right="1080" w:bottom="1260" w:left="1080" w:header="400" w:footer="400" w:gutter="0"/>`;

    // Replace existing pgMar or inject margins + refs inside every <w:sectPr>
    docXml = docXml.replace(/<w:sectPr([^>]*)>/g, `<w:sectPr$1>${refs}`);
    if (/<w:pgMar[^>]*\/>/.test(docXml)) {
      docXml = docXml.replace(/<w:pgMar[^>]*\/>/g, safeMargins);
    } else {
      docXml = docXml.replace("</w:sectPr>", `${safeMargins}</w:sectPr>`);
    }

    // Ensure xmlns:r is present on <w:document>
    if (!docXml.includes("xmlns:r=")) {
      docXml = docXml.replace(
        "<w:document ",
        '<w:document xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      );
    }

    zip.file("word/document.xml", docXml);
  }

  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

export async function generateBrandedDocxTemplate(): Promise<Buffer> {
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  zip.file(
    "word/_rels/document.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
</Relationships>`
  );

  const section = (heading: string, body: string) => `
  <w:p>
    <w:pPr><w:jc w:val="center"/><w:spacing w:before="180" w:after="80"/></w:pPr>
    <w:r><w:rPr><w:rFonts w:ascii="Cambria" w:hAnsi="Cambria"/><w:b/><w:color w:val="0F1E36"/><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(heading)}</w:t></w:r>
  </w:p>
  <w:p>
    <w:pPr><w:jc w:val="both"/><w:spacing w:before="0" w:after="120"/></w:pPr>
    <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="20"/></w:rPr><w:t>${escapeXml(body)}</w:t></w:r>
  </w:p>`;

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:pPr><w:jc w:val="center"/><w:spacing w:before="120" w:after="100"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="Cambria" w:hAnsi="Cambria"/><w:b/><w:sz w:val="28"/></w:rPr><w:t>PAPER TITLE (CAMBRIA, BOLD, 14 PT)</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="60"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="Cambria" w:hAnsi="Cambria"/><w:b/><w:sz w:val="22"/></w:rPr><w:t>First Author*1, Second Author2 (Omit names during double-blind submission)</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="160"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="20"/></w:rPr><w:t>Department, Institution, City, Country</w:t></w:r>
    </w:p>
    ${section("ABSTRACT", "Write a concise 150–250 word summary covering objective, methodology, key results, and conclusion (Times New Roman, 10 pt).")}
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:spacing w:before="0" w:after="140"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="Cambria" w:hAnsi="Cambria"/><w:b/><w:sz w:val="20"/></w:rPr><w:t>Keywords: </w:t></w:r>
      <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="20"/></w:rPr><w:t>Keyword 1, Keyword 2, Keyword 3, Keyword 4</w:t></w:r>
    </w:p>
    ${section("I. INTRODUCTION", "Introduce the research context, problem statement, and contribution.")}
    ${section("II. METHODOLOGY", "Describe the analytical, empirical, or experimental methodology.")}
    ${section("III. RESULTS AND DISCUSSION", "Present tables, figures, and critical interpretation of findings.")}
    ${section("IV. CONCLUSION", "Summarize key takeaways, managerial/practical implications, and future scope.")}
    ${section("V. REFERENCES", "[1] Author, A. (Year). Title of article. Journal Name, Vol(Issue), pp–pp.")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1080" w:bottom="1440" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`
  );

  // Return clean blind-submission body template so publishing stamps a single IMJ header/footer
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
