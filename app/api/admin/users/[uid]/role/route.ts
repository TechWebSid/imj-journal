import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminAuth, getAdminDb } from "@/src/lib/firebase/admin";
import { isUserRole } from "@/src/lib/roles";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ uid: string }> }
) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { uid } = await context.params;
  try {
    const body = (await request.json()) as { role?: unknown };
    if (!isUserRole(body.role)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();

    await adminAuth.setCustomUserClaims(uid, { role: body.role });
    await adminDb.collection("users").doc(uid).set(
      {
        role: body.role,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({ ok: true, role: body.role });
  } catch (error) {
    console.error("Role update error:", error);
    return NextResponse.json(
      { error: "Unable to update user role." },
      { status: 500 }
    );
  }
}
