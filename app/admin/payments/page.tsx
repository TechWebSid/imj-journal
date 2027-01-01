import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { PaymentsManager } from "@/src/components/admin/PaymentsManager";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { getAdminPayments } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Manual Payment Verification",
  description:
    "Review author-submitted UPI QR payment proofs and verify transactions.",
};

async function AdminPaymentsContent() {
  const user = await requireServerUser(["admin"]);
  const { payments } = await getAdminPayments();

  return (
    <AdminShell
      user={user}
      title="Manual Payment Verification"
      subtitle="Verify author-submitted UPI QR / bank transfer UTR details to unlock copyright signing."
    >
      <PaymentsManager payments={payments} />
    </AdminShell>
  );
}

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <AdminPaymentsContent />
    </Suspense>
  );
}
