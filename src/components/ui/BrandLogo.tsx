import Image from "next/image";
import { siteConfig } from "@/src/config/site";

interface BrandLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
}

export function BrandLogo({
  variant = "light",
  showTagline = false,
}: BrandLogoProps) {
  const isDark = variant === "dark";

  return (
    <div className="flex items-center gap-3">
      <Image
        src="/imj-logo.svg"
        alt={`${siteConfig.name} (${siteConfig.shortName}) Logo`}
        width={42}
        height={42}
        priority={!isDark}
        className="h-10 w-10 shrink-0 rounded-sm shadow-xs sm:h-[42px] sm:w-[42px]"
      />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`truncate font-serif text-lg font-semibold tracking-tight sm:text-xl ${
              isDark ? "text-paper" : "text-ink"
            }`}
          >
            {siteConfig.name}
          </span>
          <span
            className={`hidden rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider sm:inline-block ${
              isDark
                ? "bg-crimson text-white"
                : "border border-crimson/30 bg-crimson/10 text-crimson"
            }`}
          >
            {siteConfig.shortName}
          </span>
        </div>
        {showTagline ? (
          <span
            className={`hidden text-xs md:block ${
              isDark ? "text-paper/70" : "text-ink-muted"
            }`}
          >
            {siteConfig.tagline}
          </span>
        ) : null}
      </div>
    </div>
  );
}
