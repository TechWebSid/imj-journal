import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { policies } from "@/src/data/policies";

export const metadata: Metadata = {
  title: "Policies",
  description:
    "Editorial, peer review, ethics, refund, terms, and privacy policies.",
};

export default function PoliciesIndexPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Governance & Compliance
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Journal Policies
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Review our publication standards, peer-review workflow, ethical
          guidelines, and legal notices.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {policies.map((policy) => (
          <Link
            key={policy.slug}
            href={`/policies/${policy.slug}`}
            className="group flex flex-col justify-between rounded-sm border border-rule bg-surface p-6 transition-colors hover:border-ink"
          >
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink group-hover:text-crimson">
                {policy.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {policy.summary}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-ink group-hover:text-crimson">
              Read Policy
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
