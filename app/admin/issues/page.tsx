import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { CreateIssueForm } from "@/src/components/admin/CreateIssueForm";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { getAdminIssues } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Volumes & Issues",
  description: "Create and manage journal volumes and issues.",
};

async function AdminIssuesContent() {
  const user = await requireServerUser(["admin"]);
  const { issues } = await getAdminIssues();

  return (
    <AdminShell
      user={user}
      title="Volumes & Issues"
      subtitle="Configure journal volumes and issues for final manuscript publication."
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {issues.length === 0 ? (
            <EmptyState
              title="No issues created yet"
              description="Create your first Volume and Issue using the form."
            />
          ) : (
            <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
              {issues.map((iss) => (
                <div
                  key={iss.id}
                  className="flex items-center justify-between gap-3 p-5"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-crimson">
                      Volume {iss.volume}, Issue {iss.number}
                    </p>
                    <p className="mt-1 font-serif text-lg font-semibold text-ink">
                      {iss.month} {iss.year}
                    </p>
                  </div>
                  <span className="rounded-sm bg-stone px-2.5 py-1 text-xs font-medium text-ink-secondary">
                    {iss.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="lg:col-span-5">
          <CreateIssueForm />
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminIssuesPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminIssuesContent />
    </Suspense>
  );
}
