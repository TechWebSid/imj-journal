export function isConvertApiConfigured(): boolean {
  return Boolean(
    process.env.CLOUDCONVERT_API_KEY?.trim() ||
      process.env.CONVERTAPI_SECRET?.trim()
  );
}

async function convertViaCloudConvert(
  docxBuffer: Buffer,
  fileName: string,
  apiKey: string
): Promise<Buffer> {
  const safeName = fileName.endsWith(".docx") ? fileName : `${fileName}.docx`;

  const jobRes = await fetch("https://sync.api.cloudconvert.com/v2/jobs", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tasks: {
        "import-docx": {
          operation: "import/base64",
          file: docxBuffer.toString("base64"),
          filename: safeName,
        },
        "convert-pdf": {
          operation: "convert",
          input: "import-docx",
          output_format: "pdf",
          engine: "office",
        },
        "export-pdf": {
          operation: "export/url",
          input: "convert-pdf",
        },
      },
    }),
  });

  if (!jobRes.ok) {
    const errText = await jobRes.text();
    throw new Error(`CloudConvert error (${jobRes.status}): ${errText}`);
  }

  const jobJson = (await jobRes.json()) as {
    data?: {
      status?: string;
      tasks?: {
        name?: string;
        status?: string;
        message?: string;
        result?: { files?: { url?: string }[] };
      }[];
    };
  };

  const exportTask = jobJson.data?.tasks?.find(
    (t) => t.name === "export-pdf"
  );
  const fileUrl = exportTask?.result?.files?.[0]?.url;

  if (!fileUrl) {
    const failedTask = jobJson.data?.tasks?.find((t) => t.status === "error");
    throw new Error(
      failedTask?.message || "CloudConvert did not return a PDF download URL."
    );
  }

  const pdfRes = await fetch(fileUrl);
  if (!pdfRes.ok) {
    throw new Error(`Failed to download converted PDF (${pdfRes.status}).`);
  }

  return Buffer.from(await pdfRes.arrayBuffer());
}

async function convertViaConvertApi(
  docxBuffer: Buffer,
  fileName: string,
  secret: string
): Promise<Buffer> {
  const res = await fetch("https://v2.convertapi.com/convert/docx/to/pdf", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      Parameters: [
        {
          Name: "File",
          FileValue: {
            Name: fileName.endsWith(".docx") ? fileName : `${fileName}.docx`,
            Data: docxBuffer.toString("base64"),
          },
        },
        {
          Name: "StoreFile",
          Value: false,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ConvertAPI error (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as {
    Files?: { FileData?: string }[];
  };
  const base64Pdf = json.Files?.[0]?.FileData;
  if (!base64Pdf) {
    throw new Error("ConvertAPI did not return PDF file data.");
  }

  return Buffer.from(base64Pdf, "base64");
}

/**
 * Converts a .docx Buffer into a .pdf Buffer using CloudConvert (free forever: 10/day)
 * or ConvertAPI fallback. Serverless-safe for Netlify/Vercel.
 */
export async function convertDocxToPdf(
  docxBuffer: Buffer,
  fileName = "manuscript.docx"
): Promise<Buffer> {
  const cloudConvertKey = process.env.CLOUDCONVERT_API_KEY?.trim();
  if (cloudConvertKey) {
    return convertViaCloudConvert(docxBuffer, fileName, cloudConvertKey);
  }

  const convertApiSecret = process.env.CONVERTAPI_SECRET?.trim();
  if (convertApiSecret) {
    return convertViaConvertApi(docxBuffer, fileName, convertApiSecret);
  }

  throw new Error(
    "Add CLOUDCONVERT_API_KEY (or CONVERTAPI_SECRET) in .env.local for 1-click DOCX-to-PDF conversion."
  );
}
