export type UserRole = "author" | "reviewer" | "admin";

export const VALID_ROLES: readonly UserRole[] = [
  "author",
  "reviewer",
  "admin",
] as const;

export const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  author: "/author",
  reviewer: "/reviewer",
  admin: "/admin",
};

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (VALID_ROLES as readonly string[]).includes(value)
  );
}

export function hasRole(
  userRole: UserRole | undefined,
  allowed: readonly UserRole[]
): boolean {
  if (!userRole) return false;
  return allowed.includes(userRole);
}
