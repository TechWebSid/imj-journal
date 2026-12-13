import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/src/config/site";
import { editorialBoardPlaceholders } from "@/src/data/sample-papers";

export const metadata: Metadata = {
  title: "Editorial Board",
  description: `Editorial leadership and governance structure for ${siteConfig.name}.`,
};

export default function EditorialBoardPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Governance & Peer Review
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Editorial Board
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Editorial board member profiles are managed through the Admin Site
          Content dashboard. Placeholder positions are shown below until
          appointed.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {editorialBoardPlaceholders.map((item) => (
          <div
            key={item.role}
            className="rounded-sm border border-rule bg-surface p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
              {item.status}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
              {item.role}
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">{item.department}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-sm border border-rule bg-stone/50 p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">
          Interested in joining as a Reviewer or Associate Editor?
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Reach out to our editorial office with your academic CV and subject
          area specialization.
        </p>
        <Link
          href="/contact"
          className="mt-4 inline-block text-sm font-medium text-crimson hover:underline"
        >
          Contact Editorial Office →
        </Link>
      </div>
    </section>
  );
}
