import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DownloadButton } from "@/src/components/ui/DownloadButton";
import { PageHeaderSkeleton } from "@/src/components/ui/Skeletons";
import { EmptyState } from "@/src/components/ui/States";
import { siteConfig } from "@/src/config/site";
import { getCertificateByNo } from "@/src/lib/public/papers";

export const metadata: Metadata = {
  title: "Certificate Verification",
  description: "Verify an official journal publication certificate.",
};

async function VerifyResult({
  params,
}: {
  params: Promise<{ certificateNo: string }>;
}) {
  const { certificateNo: rawNo } = await params;
  const certificateNo = decodeURIComponent(rawNo);
  const cert = await getCertificateByNo(certificateNo);

  if (!cert) {
    return (
      <EmptyState
        title="Certificate Not Found"
        description={`No issued certificate matching "${certificateNo}" was found in our registry.`}
        actionLabel="Try Another Number"
        actionHref="/verify"
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-sm border border-ink/25 bg-surface p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-4">
        <span className="rounded-sm bg-ink px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-paper">
          Verified Authentic
        </span>
        <span className="font-mono text-xs font-semibold text-crimson">
          {cert.certificateNo}
        </span>
      </div>

      <h1 className="mt-5 font-serif text-3xl font-semibold text-ink">
        {cert.authorName}
      </h1>
      {cert.authorInstitute ? (
        <p className="mt-1 text-sm text-ink-muted">{cert.authorInstitute}</p>
      ) : null}

      <dl className="mt-6 space-y-3 border-t border-rule pt-5 text-sm">
        <div>
          <dt className="text-xs uppercase tracking-wider text-ink-muted">
            Published Paper
          </dt>
          <dd className="mt-0.5 font-serif text-lg font-semibold text-ink">
            {cert.paperTitle}
          </dd>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wider text-ink-muted">
              Paper ID
            </dt>
            <dd className="mt-0.5 font-mono text-ink">{cert.paperId}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-ink-muted">
              Volume / Issue
            </dt>
            <dd className="mt-0.5 text-ink">
              Vol. {cert.volume}, Issue {cert.issue} (pp. {cert.pages})
            </dd>
          </div>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-ink-muted">
            Issuing Journal
          </dt>
          <dd className="mt-0.5 text-ink">{siteConfig.name}</dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-wrap gap-3 border-t border-rule pt-5">
        <DownloadButton
          href={`/api/certificates/${cert.certificateNo}/pdf`}
          fileName={`${cert.certificateNo}.pdf`}
          label="Download Certificate PDF"
          loadingLabel="Generating PDF…"
          className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white hover:bg-crimson-hover disabled:opacity-60"
        />
        <Link
          href="/verify"
          className="rounded-sm border border-rule-strong bg-paper px-5 py-2.5 text-sm font-medium text-ink hover:bg-stone"
        >
          Verify Another
        </Link>
      </div>
    </div>
  );
}

export default function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ certificateNo: string }>;
}) {
  return (
    <section className="editorial-container py-14 sm:py-20">
      <Suspense fallback={<PageHeaderSkeleton />}>
        <VerifyResult params={params} />
      </Suspense>
    </section>
  );
}
