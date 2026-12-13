import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPolicyBySlug, policies } from "@/src/data/policies";

interface PolicyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PolicyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const policy = getPolicyBySlug(slug);
  if (!policy) return { title: "Policy Not Found" };
  return {
    title: policy.title,
    description: policy.summary,
  };
}

export default async function PolicyDetailPage({ params }: PolicyPageProps) {
  const { slug } = await params;
  const policy = getPolicyBySlug(slug);

  if (!policy) {
    notFound();
  }

  return (
    <article className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <Link
          href="/policies"
          className="text-xs font-medium uppercase tracking-widest text-ink-muted hover:text-crimson"
        >
          ← All Policies
        </Link>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ink">
          {policy.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          {policy.summary}
        </p>
      </div>

      <div className="mt-10 max-w-3xl space-y-8">
        {policy.sections.map((sec) => (
          <section key={sec.heading} className="border-b border-rule pb-6">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {sec.heading}
            </h2>
            <p className="mt-2.5 text-base leading-[1.8] text-ink-secondary">
              {sec.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
