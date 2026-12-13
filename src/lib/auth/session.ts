import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminAuth } from "@/src/lib/firebase/admin";
import {
  hasRole,
  isUserRole,
  ROLE_DASHBOARD_PATH,
  type UserRole,
} from "@/src/lib/roles";

export const SESSION_COOKIE_NAME = "jn_session";

export interface SessionUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

export async function getServerUser(): Promise<SessionUser | null> {
  await connection();
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  try {
    // Verify JWT locally (~1ms) without extra Google network round-trip per navigation
    const decoded = await getAdminAuth().verifySessionCookie(
      sessionCookie,
      false
    );
    const role: UserRole = isUserRole(decoded.role) ? decoded.role : "author";

    return {
      uid: decoded.uid,
      email: decoded.email ?? "",
      name:
        typeof decoded.name === "string"
          ? decoded.name
          : (decoded.email ?? "User"),
      role,
    };
  } catch {
    return null;
  }
}

export async function requireServerUser(
  allowedRoles?: readonly UserRole[]
): Promise<SessionUser> {
  const user = await getServerUser();
  if (!user) {
    redirect("/login");
  }

  if (allowedRoles && !hasRole(user.role, allowedRoles)) {
    redirect(ROLE_DASHBOARD_PATH[user.role]);
  }

  return user;
}
