"use client";

import { signOut } from "firebase/auth";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/src/config/site";
import {
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/src/lib/firebase/client";
import { BrandLogo } from "../ui/BrandLogo";
import { CloseIcon, MenuIcon, SearchIcon } from "../ui/icons";
import { Spinner } from "../ui/Spinner";

interface HeaderUser {
  uid: string;
  role: string;
  email?: string;
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authUser, setAuthUser] = useState<HeaderUser | null | undefined>(
    undefined
  );
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: HeaderUser | null }) => {
        if (active) setAuthUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setAuthUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      if (isFirebaseClientConfigured()) {
        await signOut(getFirebaseAuth());
      }
      await fetch("/api/auth/session", { method: "DELETE" });
      setAuthUser(null);
      setMobileOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-sm">
      {/* Top Utility Strip */}
      <div className="border-b border-rule bg-stone/70">
        <div className="editorial-container flex h-9 items-center justify-between text-xs text-ink-secondary">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="truncate font-medium tracking-wide">
              ISSN (Online): {siteConfig.issn.online}
            </span>
            <span className="hidden text-rule-strong sm:inline" aria-hidden="true">
              |
            </span>
            <span className="hidden truncate sm:inline">
              ISSN (Print): {siteConfig.issn.print}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {authUser === undefined ? (
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-24 rounded-sm bg-rule/60"
              />
            ) : authUser ? (
              <button
                type="button"
                disabled={signingOut}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-crimson disabled:opacity-50"
              >
                {signingOut ? <Spinner /> : null}
                <span>{signingOut ? "Logging out…" : "Logout"}</span>
              </button>
            ) : (
              <>
                <Link
                  href={siteConfig.navigation.actions.login.href}
                  className="font-medium transition-colors hover:text-crimson"
                >
                  {siteConfig.navigation.actions.login.label}
                </Link>
                <span className="text-rule-strong" aria-hidden="true">
                  /
                </span>
                <Link
                  href={siteConfig.navigation.actions.register.href}
                  className="font-medium transition-colors hover:text-crimson"
                >
                  {siteConfig.navigation.actions.register.label}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Masthead */}
      <div className="editorial-container flex items-center justify-between gap-4 py-4">
        <Link
          href="/"
          className="group focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo variant="light" showTagline />
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href={siteConfig.navigation.actions.search.href}
            aria-label="Search published papers"
            className="inline-flex h-9 items-center gap-2 rounded-sm border border-rule-strong bg-surface px-3 text-sm font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink"
          >
            <SearchIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </Link>

          <Link
            href={siteConfig.navigation.actions.submit.href}
            className="hidden h-9 items-center rounded-sm bg-crimson px-4 text-sm font-medium text-white transition-colors hover:bg-crimson-hover sm:inline-flex"
          >
            {siteConfig.navigation.actions.submit.label}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-rule-strong bg-surface text-ink lg:hidden"
          >
            {mobileOpen ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Desktop Primary Navigation */}
      <nav
        aria-label="Primary navigation"
        className="hidden border-t border-rule lg:block"
      >
        <div className="editorial-container flex items-center gap-7">
          {siteConfig.navigation.primary.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-3 text-sm font-medium transition-colors ${
                  active
                    ? "text-crimson"
                    : "text-ink-secondary hover:text-ink"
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
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="border-t border-rule bg-surface lg:hidden">
          <nav
            aria-label="Mobile navigation"
            className="editorial-container flex flex-col divide-y divide-rule py-2"
          >
            {siteConfig.navigation.primary.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3 text-sm font-medium ${
                    active ? "text-crimson" : "text-ink-secondary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="flex flex-col gap-2 py-4">
              <Link
                href={siteConfig.navigation.actions.submit.href}
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-sm bg-crimson px-4 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
              >
                {siteConfig.navigation.actions.submit.label}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
