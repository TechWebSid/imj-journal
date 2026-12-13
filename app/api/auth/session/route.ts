import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "@/src/lib/firebase/admin";
import { SESSION_COOKIE_NAME } from "@/src/lib/auth/session";
import { isUserRole, type UserRole } from "@/src/lib/roles";

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

interface SessionRequestBody {
  idToken?: string;
  name?: string;
  mobile?: string;
  institute?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SessionRequestBody;
    const idToken = body.idToken?.trim();

    if (!idToken) {
      return NextResponse.json(
        { error: "Missing authentication token." },
        { status: 400 }
      );
    }

    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();

    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const uid = decoded.uid;

    // Ensure every user has a server-assigned role custom claim (defaults to 'author')
    let role: UserRole;
    if (isUserRole(decoded.role)) {
      role = decoded.role;
    } else {
      role = "author";
      await adminAuth.setCustomUserClaims(uid, { role });
    }

    // Upsert profile document in Firestore without letting client override role
    const userRef = adminDb.collection("users").doc(uid);
    const existingSnap = await userRef.get();

    const resolvedName =
      body.name?.trim() ||
      (typeof decoded.name === "string" ? decoded.name : "") ||
      decoded.email?.split("@")[0] ||
      "Author";

    if (!existingSnap.exists) {
      await userRef.set({
        name: resolvedName,
        email: decoded.email ?? "",
        mobile: body.mobile?.trim() ?? "",
        institute: body.institute?.trim() ?? "",
        role,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else {
      const updates: Record<string, unknown> = {
        updatedAt: FieldValue.serverTimestamp(),
      };
      if (body.name?.trim()) updates.name = body.name.trim();
      if (body.mobile?.trim()) updates.mobile = body.mobile.trim();
      if (body.institute?.trim()) updates.institute = body.institute.trim();
      await userRef.set(updates, { merge: true });
    }

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: FIVE_DAYS_MS,
    });

    const response = NextResponse.json({
      uid,
      email: decoded.email ?? "",
      name: resolvedName,
      role,
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: FIVE_DAYS_MS / 1000,
    });

    return response;
  } catch (error) {
    console.error("Session creation error:", error);
    return NextResponse.json(
      { error: "Unable to verify credentials on the server." },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
