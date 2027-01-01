import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { siteConfig } from "@/src/config/site";

export const metadata: Metadata = {
  title: "Processing Charges",
  description: `Article processing charges (APC) and fee policy for ${siteConfig.name}.`,
};

export default function ProcessingChargesPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Publication Fees
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Article Processing Charges
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Submission and peer review are completely free. Processing charges
          apply only after a manuscript is formally accepted for publication.
        </p>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-12">
        <div className="rounded-sm border border-rule bg-surface p-8 md:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
            Standard Publication Fee
          </p>
          <p className="mt-3 font-serif text-5xl font-semibold text-ink">
            {siteConfig.processingCharge.formatted}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
            {siteConfig.processingCharge.note}
          </p>

          <ul className="mt-6 space-y-2.5 border-t border-rule pt-6 text-sm text-ink-secondary">
            <li>• Editorial handling and double-blind peer review (no fee)</li>
            <li>• Typesetting, layout formatting, and final PDF archival</li>
            <li>• Individual verifiable publication certificates per author</li>
            <li>• Open-access hosting and Scholar metadata indexing</li>
          </ul>
        </div>

        <div className="rounded-sm border border-rule bg-stone/50 p-7 md:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Payment & Refunds
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Once your paper status reaches{" "}
            <strong className="text-ink">Accepted</strong>, scan the UPI QR code
            from your Author Dashboard, submit your UTR / Transaction Reference
            ID (along with an optional receipt screenshot), and our editorial
            office will manually verify the payment before unlocking the
            Copyright Form.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/policies/refund"
              className="text-sm font-medium text-crimson hover:underline"
            >
              Read Refund Policy →
            </Link>
            <Link
              href="/author/submit"
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink-secondary"
            >
              Submit Manuscript
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
