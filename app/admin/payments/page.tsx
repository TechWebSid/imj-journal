import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { getAdminPayments } from "@/src/lib/admin/queries";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Payments",
  description: "View Razorpay processing charge orders and verified payments.",
};

async function AdminPaymentsContent() {
  const user = await requireServerUser(["admin"]);
  const { payments } = await getAdminPayments();

  return (
    <AdminShell
      user={user}
      title="Processing Charge Payments"
      subtitle="Server-verified Razorpay transactions appear here."
    >
      {payments.length === 0 ? (
        <EmptyState
          title="No payment records yet"
          description="Payment orders and webhook-verified receipts will appear here once Phase 7 Razorpay integration is active."
        />
      ) : (
        <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
          {payments.map((pay) => (
            <div
              key={pay.id}
              className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm"
            >
              <div className="min-w-0">
                <span className="font-mono text-xs font-semibold text-crimson">
                  {pay.paperId}
                </span>
                <p className="mt-1 break-all font-mono text-xs text-ink-muted">
                  Order: {pay.orderId} {pay.paymentId ? `· ${pay.paymentId}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-ink">₹{pay.amount}</p>
                <p className="text-xs uppercase text-ink-muted">{pay.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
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
