import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";
import { getAdminDb } from "@/src/lib/firebase/admin";
import {
  ensureSeededJournals,
  type EditorialMember,
} from "@/src/lib/journals";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { slug } = await context.params;
  try {
    await ensureSeededJournals();
    const db = getAdminDb();
    const docRef = db.collection("journals").doc(slug);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Journal not found." }, { status: 404 });
    }

    const current = snap.data()!;
    const body = (await request.json()) as {
      name?: string;
      shortName?: string;
      issnOnline?: string;
      issnPrint?: string;
      description?: string;
      subjects?: string[];
      isActive?: boolean;
      order?: number;
      action?: "add_member" | "remove_member";
      member?: Partial<EditorialMember>;
      memberId?: string;
    };

    const updates: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (typeof body.name === "string" && body.name.trim().length >= 3) {
      updates.name = body.name.trim();
    }
    if (typeof body.shortName === "string") {
      updates.shortName = body.shortName.trim() || "IMJ";
    }
    if (typeof body.issnOnline === "string") {
      updates.issnOnline = body.issnOnline.trim() || "XXXX-XXXX";
    }
    if (typeof body.issnPrint === "string") {
      updates.issnPrint = body.issnPrint.trim() || "XXXX-XXXX";
    }
    if (typeof body.description === "string") {
      updates.description = body.description.trim();
    }
    if (Array.isArray(body.subjects)) {
      updates.subjects = body.subjects.map((s) => s.trim()).filter(Boolean);
    }
    if (typeof body.isActive === "boolean") {
      updates.isActive = body.isActive;
    }
    if (typeof body.order === "number") {
      updates.order = body.order;
    }

    const currentBoard: EditorialMember[] = Array.isArray(current.editorialBoard)
      ? (current.editorialBoard as EditorialMember[])
      : [];

    if (body.action === "add_member" && body.member) {
      const mName = body.member.name?.trim() ?? "";
      const mRole = body.member.role?.trim() ?? "Editorial Reviewer";
      const mAff = body.member.affiliation?.trim() ?? "";
      const mSpec = body.member.specialization?.trim() ?? "";

      if (mName.length < 2 || !mAff) {
        return NextResponse.json(
          { error: "Member name and affiliation are required." },
          { status: 400 }
        );
      }

      const newMember: EditorialMember = {
        id: `m-${Date.now()}`,
        name: mName,
        role: mRole,
        affiliation: mAff,
        ...(mSpec ? { specialization: mSpec } : {}),
      };
      updates.editorialBoard = [...currentBoard, newMember];
    } else if (body.action === "remove_member" && body.memberId) {
      updates.editorialBoard = currentBoard.filter(
        (m) => m.id !== body.memberId
      );
    }

    await docRef.update(updates);
    const updatedSnap = await docRef.get();
    return NextResponse.json({
      ok: true,
      journal: { id: updatedSnap.id, ...updatedSnap.data() },
    });
  } catch (error) {
    console.error("Update journal error:", error);
    return NextResponse.json(
      { error: "Failed to update journal." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await getServerUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { slug } = await context.params;
  try {
    await ensureSeededJournals();
    const db = getAdminDb();
    await db.collection("journals").doc(slug).delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete journal error:", error);
    return NextResponse.json(
      { error: "Failed to delete journal." },
      { status: 500 }
    );
  }
}
