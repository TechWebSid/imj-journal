"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SignOutButton } from "@/src/components/auth/SignOutButton";
import type { SessionUser } from "@/src/lib/auth/session";

const AUTHOR_NAV = [
  { label: "Overview", href: "/author" },
  { label: "My Papers", href: "/author/papers" },
  { label: "Submit Paper", href: "/author/submit" },
  { label: "Certificates", href: "/author/certificates" },
  { label: "Profile", href: "/author/profile" },
] as const;

interface AuthorShellProps {
  user: SessionUser;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthorShell({
  user,
  title,
  subtitle,
  children,
}: AuthorShellProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/author") return pathname === "/author";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <section className="editorial-container py-10 sm:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Author Portal · {user.name}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-sm text-ink-secondary">{subtitle}</p>
          ) : null}
        </div>
        <SignOutButton />
      </div>

      {/* Sub-navigation */}
      <nav
        aria-label="Author portal navigation"
        className="flex gap-6 overflow-x-auto border-b border-rule"
      >
        {AUTHOR_NAV.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative shrink-0 py-3.5 text-sm font-medium transition-colors ${
                active ? "text-crimson" : "text-ink-secondary hover:text-ink"
              }`}
            >
              {item.label}
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-crimson"
                />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 animate-fade-up">{children}</div>
    </section>
  );
}
