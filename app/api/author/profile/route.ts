import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";

interface ProfileUpdateBody {
  name?: string;
  mobile?: string;
  institute?: string;
}

export async function PATCH(request: Request) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as ProfileUpdateBody;
    const name = body.name?.trim() ?? "";
    const mobile = body.mobile?.trim() ?? "";
    const institute = body.institute?.trim() ?? "";

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: "Name must be between 2 and 120 characters." },
        { status: 400 }
      );
    }

    if (institute.length > 200 || mobile.length > 30) {
      return NextResponse.json(
        { error: "Invalid profile field length." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    await db.collection("users").doc(user.uid).set(
      {
        name,
        mobile,
        institute,
        email: user.email,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
