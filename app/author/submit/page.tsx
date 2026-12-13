import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthorShell } from "@/src/components/author/AuthorShell";
import { SubmitPaperForm } from "@/src/components/author/SubmitPaperForm";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { requireServerUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Submit Manuscript",
  description: "Submit a new research manuscript for peer review.",
};

async function SubmitPaperContent() {
  const user = await requireServerUser(["author", "admin"]);

  return (
    <AuthorShell
      user={user}
      title="Submit a Manuscript"
      subtitle="Your draft is automatically saved locally as you type."
    >
      <div className="max-w-4xl">
        <SubmitPaperForm
          userUid={user.uid}
          userEmail={user.email}
          userName={user.name}
        />
      </div>
    </AuthorShell>
  );
}

export default function SubmitPaperPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <SubmitPaperContent />
    </Suspense>
  );
}
