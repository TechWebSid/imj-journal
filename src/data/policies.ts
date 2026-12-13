import { siteConfig } from "@/src/config/site";

export interface PolicyDoc {
  slug: string;
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

export const policies: PolicyDoc[] = [
  {
    slug: "publication",
    title: "Publication Policy",
    summary: `Open-access licensing, archival retention, and publication standards for ${siteConfig.name}.`,
    sections: [
      {
        heading: "Open Access",
        body: "All published articles are made freely available online immediately upon publication, allowing readers to read, download, and cite without subscription fees.",
      },
      {
        heading: "Archival & Versioning",
        body: "Published papers receive a permanent journal paper ID and are organized by Volume, Issue, and page range.",
      },
    ],
  },
  {
    slug: "ethics",
    title: "Ethics & Malpractice Statement",
    summary:
      "Standards for originality, authorship integrity, conflict of interest disclosure, and plagiarism screening.",
    sections: [
      {
        heading: "Originality & Plagiarism",
        body: "Authors must submit strictly original work. Plagiarism, data fabrication, duplicate submission, or improper attribution results in immediate rejection or retraction.",
      },
      {
        heading: "Authorship & Conflicts",
        body: "All listed authors must have made substantial scholarly contributions and approved the final manuscript. Any financial or institutional conflicts of interest must be disclosed.",
      },
    ],
  },
  {
    slug: "peer-review",
    title: "Peer Review Policy",
    summary:
      "Double-blind peer review procedures, reviewer confidentiality, and editorial decision criteria.",
    sections: [
      {
        heading: "Double-Blind Review",
        body: "Author identities are concealed from assigned reviewers, and reviewer identities are concealed from authors throughout the evaluation process.",
      },
      {
        heading: "Editorial Decisions",
        body: "Reviewers submit structured evaluations and recommendations (Accept, Minor Revision, Major Revision, or Reject). Final publication decisions rest with the Editorial Board.",
      },
    ],
  },
  {
    slug: "refund",
    title: "Refund Policy",
    summary:
      "Terms governing Article Processing Charge (APC) payments, duplicate transactions, and cancellations.",
    sections: [
      {
        heading: "Post-Acceptance Payment",
        body: `Processing charges (${siteConfig.processingCharge.formatted}) are collected only after formal acceptance of the manuscript.`,
      },
      {
        heading: "Refund Eligibility",
        body: "Once a paper enters final typesetting or is published, processing fees are non-refundable. Duplicate or erroneous payment transactions verified via payment logs are refunded in full.",
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Use",
    summary:
      "Terms governing access to the journal platform, author submissions, and intellectual property.",
    sections: [
      {
        heading: "Platform Usage",
        body: `By accessing or submitting to ${siteConfig.name}, users agree to provide accurate academic information and refrain from automated scraping or unauthorized system access.`,
      },
      {
        heading: "Copyright Agreement",
        body: "Accepted authors execute a digital copyright agreement prior to publication.",
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary:
      "How author, reviewer, and reader information is collected, stored, and protected.",
    sections: [
      {
        heading: "Data Collection",
        body: "We collect only the account and manuscript metadata necessary for peer review, editorial communication, payment verification, and certificate issuance.",
      },
      {
        heading: "Public Exposure",
        body: "Author email addresses and mobile numbers are never exposed on public paper pages or in public search results.",
      },
    ],
  },
];

const policyMap = new Map(policies.map((p) => [p.slug, p]));

export function getPolicyBySlug(slug: string): PolicyDoc | undefined {
  return policyMap.get(slug);
}
