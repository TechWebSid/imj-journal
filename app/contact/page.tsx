import type { Metadata } from "next";
import { ContactForm } from "@/src/components/contact/ContactForm";
import { siteConfig } from "@/src/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact the editorial office of ${siteConfig.name}.`,
};

export default function ContactPage() {
  return (
    <section className="editorial-container py-14 sm:py-18">
      <div className="max-w-3xl border-b border-rule pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Editorial Office
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
          Contact Us
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          For manuscript status inquiries, reviewer nominations, or technical
          support, reach out using the details or form below.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="space-y-5 rounded-sm border border-rule bg-surface p-6 lg:col-span-5 lg:self-start">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Office Details
          </h2>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Editorial Email
              </dt>
              <dd className="mt-1 text-ink">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-crimson hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Support Email
              </dt>
              <dd className="mt-1 text-ink">
                <a
                  href={`mailto:${siteConfig.contact.supportEmail}`}
                  className="hover:text-crimson hover:underline"
                >
                  {siteConfig.contact.supportEmail}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Phone
              </dt>
              <dd className="mt-1 text-ink">{siteConfig.contact.phone}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Address
              </dt>
              <dd className="mt-1 text-ink-secondary">
                {siteConfig.contact.address}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Office Hours
              </dt>
              <dd className="mt-1 text-ink-secondary">
                {siteConfig.contact.officeHours}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
