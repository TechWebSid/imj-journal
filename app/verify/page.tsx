import type { Metadata } from "next";
import { VerifyLookupForm } from "@/src/components/public/VerifyLookupForm";
import { siteConfig } from "@/src/config/site";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description: `Verify official publication certificates issued by ${siteConfig.name}.`,
};

export default function VerifyIndexPage() {
  return (
    <section className="editorial-container py-16 sm:py-24">
      <div className="mx-auto max-w-2xl rounded-sm border border-rule bg-surface p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Public Registry
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Verify Publication Certificate
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          Enter the unique certificate number printed on an author&apos;s{" "}
          {siteConfig.shortName} certificate to confirm authenticity.
        </p>
        <div className="mt-6">
          <VerifyLookupForm />
        </div>
      </div>
    </section>
  );
}
