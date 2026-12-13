import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";

const AGREEMENT_VERSION = "v1.0";

export async function POST(
  request: Request,
  context: { params: Promise<{ paperId: string }> }
) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { paperId } = await context.params;
  try {
    const body = (await request.json()) as {
      signedName?: string;
      agreed?: boolean;
    };
    const signedName = body.signedName?.trim() ?? "";

    if (signedName.length < 2 || signedName.length > 120) {
      return NextResponse.json(
        { error: "Please type your full legal name as signature." },
        { status: 400 }
      );
    }

    if (!body.agreed) {
      return NextResponse.json(
        { error: "You must confirm the copyright agreement." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const paperRef = db.collection("papers").doc(paperId);
    const snap = await paperRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Paper not found." }, { status: 404 });
    }

    const paper = snap.data()!;
    if (user.role !== "admin" && paper.correspondingUid !== user.uid) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (paper.status !== "payment_done") {
      return NextResponse.json(
        { error: "Copyright form is available after payment verification." },
        { status: 400 }
      );
    }

    await db.runTransaction(async (tx) => {
      tx.update(paperRef, {
        status: "copyright_signed",
        copyright: {
          signedName,
          agreementVersion: AGREEMENT_VERSION,
          signedByUid: user.uid,
          signedAt: FieldValue.serverTimestamp(),
        },
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paperRef.collection("history").doc(), {
        status: "copyright_signed",
        note: `Copyright agreement (${AGREEMENT_VERSION}) signed by ${signedName}.`,
        by: user.uid,
        at: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json({ ok: true, status: "copyright_signed" });
  } catch (error) {
    console.error("Copyright form error:", error);
    return NextResponse.json(
      { error: "Failed to record copyright signature." },
      { status: 500 }
    );
  }
}
