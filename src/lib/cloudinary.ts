import crypto from "node:crypto";
import https from "node:https";

export const MAX_MANUSCRIPT_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_MANUSCRIPT_EXTENSIONS = [".doc", ".docx"] as const;

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function getCloudinaryConfig() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary environment variables are missing in .env.local."
    );
  }

  return { cloudName, apiKey, apiSecret };
}

export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

export function buildAuthenticatedDownloadUrl(
  publicId: string,
  format: string,
  expiresInSeconds = 300
): string {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const expiresAt = timestamp + expiresInSeconds;

  const signature = signCloudinaryParams(
    {
      attachment: "true",
      expires_at: expiresAt,
      format,
      public_id: publicId,
      timestamp,
      type: "authenticated",
    },
    apiSecret
  );

  const search = new URLSearchParams({
    api_key: apiKey,
    attachment: "true",
    expires_at: String(expiresAt),
    format,
    public_id: publicId,
    signature,
    timestamp: String(timestamp),
    type: "authenticated",
  });

  return `https://api.cloudinary.com/v1_1/${cloudName}/raw/download?${search.toString()}`;
}

export function buildRawUploadDownloadUrl(
  publicId: string,
  expiresInSeconds = 120
): string {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const expiresAt = timestamp + expiresInSeconds;

  const signature = signCloudinaryParams(
    {
      attachment: "true",
      expires_at: expiresAt,
      public_id: publicId,
      timestamp,
      type: "upload",
    },
    apiSecret
  );

  const search = new URLSearchParams({
    api_key: apiKey,
    attachment: "true",
    expires_at: String(expiresAt),
    public_id: publicId,
    signature,
    timestamp: String(timestamp),
    type: "upload",
  });

  return `https://api.cloudinary.com/v1_1/${cloudName}/raw/download?${search.toString()}`;
}

/**
 * Fetches a URL over IPv4 directly (avoids Node/macOS IPv6 Happy Eyeballs 20s+ stalls).
 */
export function fetchBufferIPv4(
  url: string,
  redirectsLeft = 3
): Promise<{ status: number; buffer: Buffer }> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { family: 4 }, (res) => {
      const status = res.statusCode ?? 500;
      if (
        status >= 300 &&
        status < 400 &&
        res.headers.location &&
        redirectsLeft > 0
      ) {
        res.resume();
        fetchBufferIPv4(res.headers.location, redirectsLeft - 1)
          .then(resolve)
          .catch(reject);
        return;
      }
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () =>
        resolve({ status, buffer: Buffer.concat(chunks) })
      );
      res.on("error", reject);
    });
    req.on("error", reject);
  });
}
