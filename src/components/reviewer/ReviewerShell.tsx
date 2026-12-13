import type { ReactNode } from "react";
import { SignOutButton } from "@/src/components/auth/SignOutButton";
import type { SessionUser } from "@/src/lib/auth/session";

export function ReviewerShell({
  user,
  title,
  subtitle,
  children,
}: {
  user: SessionUser;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="editorial-container py-10 sm:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Double-Blind Peer Review · {user.name}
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

      <div className="mt-8 animate-fade-up">{children}</div>
    </section>
  );
}
