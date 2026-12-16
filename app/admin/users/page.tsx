import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { UserRoleSelect } from "@/src/components/admin/UserRoleSelect";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { getAdminUsers } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Users & Roles",
  description: "Promote authors to reviewers and manage user roles.",
};

async function AdminUsersContent() {
  const user = await requireServerUser(["admin"]);
  const { users } = await getAdminUsers();

  return (
    <AdminShell
      user={user}
      title="Users & Roles"
      subtitle="Role updates synchronize Firebase Auth custom claims and Firestore profiles on the server."
    >
      {users.length === 0 ? (
        <EmptyState
          title="No registered users found"
          description="Users who sign up via Email or Google will appear here."
        />
      ) : (
        <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
          {users.map((u) => (
            <div
              key={u.uid}
              className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <p className="truncate font-serif text-lg font-semibold text-ink">
                  {u.name || "Unnamed User"}
                </p>
                <p className="break-all text-xs text-ink-muted">
                  {u.email}
                  {u.institute ? ` · ${u.institute}` : ""}
                </p>
              </div>
              <UserRoleSelect uid={u.uid} initialRole={u.role} />
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminUsersContent />
    </Suspense>
  );
}
