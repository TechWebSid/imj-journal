import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthorShell } from "@/src/components/author/AuthorShell";
import { DownloadButton } from "@/src/components/ui/DownloadButton";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { requireServerUser } from "@/src/lib/auth/session";
import { getAuthorIssuedCertificates } from "@/src/lib/public/papers";

export const metadata: Metadata = {
  title: "Certificates",
  description:
    "Download publication certificates for your accepted and published papers.",
};

async function CertificatesContent() {
  const user = await requireServerUser(["author", "admin"]);
  const certificates = await getAuthorIssuedCertificates(user.uid);

  return (
    <AuthorShell
      user={user}
      title="Publication Certificates"
      subtitle="Official PDF certificates are generated per author once a manuscript is published."
    >
      {certificates.length === 0 ? (
        <EmptyState
          title="No certificates issued yet"
          description="Certificates become available here automatically once your paper completes payment, copyright signing, and final publication."
          actionLabel="View My Papers"
          actionHref="/author/papers"
        />
      ) : (
        <div className="divide-y divide-rule rounded-sm border border-rule bg-surface">
          {certificates.map((cert) => (
            <div
              key={cert.certificateNo}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-mono font-semibold text-crimson">
                    {cert.certificateNo}
                  </span>
                  <span className="text-ink-muted">· {cert.paperId}</span>
                </div>
                <h2 className="mt-1 break-words font-serif text-lg font-semibold text-ink">
                  {cert.paperTitle}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Issued to {cert.authorName} · Vol. {cert.volume}, Issue{" "}
                  {cert.issue}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <DownloadButton
                  href={`/api/certificates/${cert.certificateNo}/pdf`}
                  fileName={`${cert.certificateNo}.pdf`}
                  label="Download PDF"
                  loadingLabel="Generating PDF…"
                  className="inline-flex items-center gap-2 rounded-sm bg-crimson px-4 py-2 text-xs font-medium text-white hover:bg-crimson-hover disabled:opacity-60"
                />
                <Link
                  href={`/verify/${cert.certificateNo}`}
                  className="rounded-sm border border-rule-strong bg-paper px-4 py-2 text-xs font-medium text-ink hover:bg-stone"
                >
                  Verify Link
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </AuthorShell>
  );
}

export default function AuthorCertificatesPage() {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <CertificatesContent />
    </Suspense>
  );
}
