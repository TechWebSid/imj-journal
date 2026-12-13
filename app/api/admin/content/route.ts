import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";

export async function POST(request: Request) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      callForPapersNote?: string;
      chiefEditorName?: string;
      announcement?: string;
    };

    const db = getAdminDb();
    await db.collection("site_content").doc("main").set(
      {
        callForPapersNote: body.callForPapersNote?.trim() ?? "",
        chiefEditorName: body.chiefEditorName?.trim() ?? "",
        announcement: body.announcement?.trim() ?? "",
        updatedBy: admin.uid,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Site content update error:", error);
    return NextResponse.json(
      { error: "Failed to save site content." },
      { status: 500 }
    );
  }
}
