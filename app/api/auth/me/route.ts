import { NextResponse } from "next/server";
import { getServerUser } from "@/src/lib/auth/session";

export async function GET() {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user }, { status: 200 });
}
