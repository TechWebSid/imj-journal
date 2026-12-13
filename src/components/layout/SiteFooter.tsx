import Link from "next/link";
import { siteConfig } from "@/src/config/site";
import { BrandLogo } from "../ui/BrandLogo";

export function SiteFooter() {
  const currentYear = 2026;

  return (
    <footer className="mt-auto border-t border-ink/20 bg-ink text-paper">
      <div className="editorial-container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Masthead & Contact */}
          <div className="lg:col-span-4">
            <BrandLogo variant="dark" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/75">
              {siteConfig.description}
            </p>
            <dl className="mt-5 space-y-1.5 text-xs text-paper/70">
              <div className="flex gap-2">
                <dt className="font-medium text-paper/90">ISSN (Online):</dt>
                <dd>{siteConfig.issn.online}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-paper/90">ISSN (Print):</dt>
                <dd>{siteConfig.issn.print}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-paper/90">Editorial:</dt>
                <dd>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="underline decoration-paper/30 underline-offset-2 hover:text-paper"
                  >
                    {siteConfig.contact.email}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {siteConfig.navigation.footer.map((column) => (
              <div key={column.title}>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-paper/60">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-paper/80 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Rule & Legal */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-paper/15 pt-6 text-xs text-paper/65 sm:flex-row sm:items-center">
          <p>
            © {currentYear} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/contact" className="hover:text-paper">
              Contact Office
            </Link>
            <Link href="/policies/terms" className="hover:text-paper">
              Terms of Use
            </Link>
            <Link href="/policies/privacy" className="hover:text-paper">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
