import type { MetadataRoute } from "next";
import { siteConfig } from "@/src/config/site";
import { policies } from "@/src/data/policies";
import { sampleIssues, samplePapers } from "@/src/data/sample-papers";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;

  const staticRoutes = [
    "",
    "/about",
    "/archive",
    "/author-guidelines",
    "/call-for-papers",
    "/contact",
    "/current-issue",
    "/editorial-board",
    "/paper-format",
    "/policies",
    "/processing-charges",
    "/search",
    "/verify",
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const paperRoutes = samplePapers.map((paper) => ({
    url: `${base}/papers/${paper.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const issueRoutes = sampleIssues.map((iss) => ({
    url: `${base}/archive/${iss.volume}/${iss.number}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const policyRoutes = policies.map((pol) => ({
    url: `${base}/policies/${pol.slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...paperRoutes, ...issueRoutes, ...policyRoutes];
}
