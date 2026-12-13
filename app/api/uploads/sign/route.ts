import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import {
  ALLOWED_MANUSCRIPT_EXTENSIONS,
  getCloudinaryConfig,
  isCloudinaryConfigured,
  MAX_MANUSCRIPT_BYTES,
  signCloudinaryParams,
} from "@/src/lib/cloudinary";
import { hasRole } from "@/src/lib/roles";

interface SignUploadBody {
  fileName?: string;
  bytes?: number;
}

export async function POST(request: Request) {
  const user = await getServerUser();
  if (!user || !hasRole(user.role, ["author", "admin"])) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured yet. Add Cloudinary credentials to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as SignUploadBody;
    const fileName = body.fileName?.trim() ?? "";
    const bytes = Number(body.bytes ?? 0);

    const lower = fileName.toLowerCase();
    const validExt = ALLOWED_MANUSCRIPT_EXTENSIONS.some((ext) =>
      lower.endsWith(ext)
    );

    if (!validExt) {
      return NextResponse.json(
        { error: "Only .doc or .docx manuscript files are accepted." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(bytes) || bytes <= 0 || bytes > MAX_MANUSCRIPT_BYTES) {
      return NextResponse.json(
        { error: "File size must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `manuscripts/${user.uid}`;
    const safeStem = fileName
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .slice(0, 40);
    const publicId = `${safeStem || "manuscript"}-${timestamp}`;

    const signature = signCloudinaryParams(
      {
        folder,
        public_id: publicId,
        timestamp,
        type: "authenticated",
      },
      apiSecret
    );

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      folder,
      publicId,
      signature,
      type: "authenticated",
      resourceType: "raw",
    });
  } catch (error) {
    console.error("Upload sign error:", error);
    return NextResponse.json(
      { error: "Failed to generate upload signature." },
      { status: 500 }
    );
  }
}
