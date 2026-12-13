import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/src/components/ui/icons";
import { siteConfig } from "@/src/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${siteConfig.name}, its mission, scope, and editorial standards.`,
};

export default function AboutPage() {
  return (
    <article className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          About the Journal
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
          {siteConfig.name}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-secondary">
          {siteConfig.description}
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 text-base leading-[1.8] text-ink-secondary lg:col-span-8">
          <section>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Aims & Scope
            </h2>
            <p className="mt-3">
              {siteConfig.name} provides a scholarly forum for original
              research, systematic reviews, and technical case studies across
              engineering, sciences, management, law, and humanities. Every
              manuscript is evaluated for methodological soundness, clarity, and
              original contribution.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Open-Access Commitment
            </h2>
            <p className="mt-3">
              All published articles are freely accessible to readers worldwide
              without subscription barriers, supporting broad academic exchange
              and long-term archival discoverability.
            </p>
          </section>
        </div>

        <aside className="space-y-4 rounded-sm border border-rule bg-surface p-6 lg:col-span-4 lg:self-start">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
            Journal Facts
          </h3>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">ISSN (Online)</dt>
              <dd className="font-mono font-medium text-ink">
                {siteConfig.issn.online}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">ISSN (Print)</dt>
              <dd className="font-mono font-medium text-ink">
                {siteConfig.issn.print}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Review Model</dt>
              <dd className="font-medium text-ink">Double-Blind Peer Review</dd>
            </div>
          </dl>
          <div className="border-t border-rule pt-4">
            <Link
              href="/author/submit"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-crimson hover:underline"
            >
              Submit a Manuscript
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
