import { siteConfig } from "@/src/config/site";

export interface SampleAuthor {
  name: string;
  affiliation: string;
  isCorresponding?: boolean;
}

export interface SamplePaper {
  paperId: string;
  slug: string;
  title: string;
  abstract: string;
  keywords: string[];
  subject: string;
  authors: SampleAuthor[];
  volume: number;
  issue: number;
  year: number;
  month: string;
  pages: string;
  publishedAt: string;
  isSample: true;
  searchText: string;
}

export interface SampleIssue {
  volume: number;
  number: number;
  month: string;
  year: number;
  isCurrent: boolean;
  paperCount: number;
  summary: string;
}

export interface EditorialRolePlaceholder {
  role: string;
  department: string;
  status: string;
}

export const editorialBoardPlaceholders: EditorialRolePlaceholder[] = [
  {
    role: "Editor-in-Chief",
    department: "Editorial Leadership (Position Placeholder)",
    status: "To be appointed in Site Content",
  },
  {
    role: "Managing Editor",
    department: "Peer-Review & Production Operations",
    status: "To be appointed in Site Content",
  },
  {
    role: "Associate Editor — Engineering & Computing",
    department: "Computer Science, Electronics & Mechanical",
    status: "Open for Editorial Nomination",
  },
  {
    role: "Associate Editor — Sciences & Management",
    department: "Physical Sciences, Life Sciences & Commerce",
    status: "Open for Editorial Nomination",
  },
];

export const sampleIssues: SampleIssue[] = [
  {
    volume: 1,
    number: 2,
    month: "December",
    year: 2026,
    isCurrent: true,
    paperCount: 4,
    summary:
      "Sample issue featuring multidisciplinary studies in distributed systems, sustainable materials, financial inclusion, and clinical bioinformatics.",
  },
  {
    volume: 1,
    number: 1,
    month: "June",
    year: 2026,
    isCurrent: false,
    paperCount: 2,
    summary:
      "Inaugural sample issue covering rural microgrid optimization and constitutional AI governance.",
  },
];

const RAW_PAPERS: Omit<SamplePaper, "searchText">[] = [
  {
    paperId: "IMJ-2026-0001",
    slug: "adaptive-edge-caching-federated-iot-networks",
    title:
      "Adaptive Edge Caching Strategies for Low-Latency Federated IoT Networks",
    abstract:
      "Sample manuscript abstract: Rapid proliferation of sensor-driven Internet of Things (IoT) deployments places significant bandwidth pressure on centralized cloud gateways. This sample study evaluates a lightweight, utility-aware edge caching algorithm that adapts eviction thresholds based on temporal request entropy and node energy budgets. Simulation results across heterogeneous topologies demonstrate reduced backhaul traffic while preserving freshness guarantees for time-critical telemetry.",
    keywords: [
      "Edge Computing",
      "Federated IoT",
      "Cache Eviction",
      "Low Latency",
    ],
    subject: "Computer Science & Engineering",
    authors: [
      {
        name: "Dr. Sample Author A",
        affiliation: "Department of Computer Science, Sample Institute of Technology",
        isCorresponding: true,
      },
      {
        name: "Sample Co-Author B",
        affiliation: "School of Information Systems, Sample University",
      },
    ],
    volume: 1,
    issue: 2,
    year: 2026,
    month: "December",
    pages: "1–12",
    publishedAt: "2026-12-01",
    isSample: true,
  },
  {
    paperId: "IMJ-2026-0002",
    slug: "fly-ash-geopolymer-concrete-durability-coastal-environments",
    title:
      "Durability Assessment of Fly-Ash Geopolymer Concrete in Simulated Coastal Environments",
    abstract:
      "Sample manuscript abstract: Ordinary Portland Cement production accounts for substantial industrial carbon emissions, motivating research into alkali-activated binders. This sample investigation examines compressive strength retention, chloride ion penetration, and microstructural stability of low-calcium fly-ash geopolymer concrete cured under ambient conditions and exposed to cyclic marine wetting-drying.",
    keywords: [
      "Geopolymer Concrete",
      "Fly Ash",
      "Chloride Resistance",
      "Sustainable Construction",
    ],
    subject: "Mechanical & Civil Engineering",
    authors: [
      {
        name: "Sample Researcher C",
        affiliation: "Department of Civil Engineering, Sample Engineering College",
        isCorresponding: true,
      },
    ],
    volume: 1,
    issue: 2,
    year: 2026,
    month: "December",
    pages: "13–24",
    publishedAt: "2026-12-01",
    isSample: true,
  },
  {
    paperId: "IMJ-2026-0003",
    slug: "digital-credit-access-msme-resilience-tier-three-cities",
    title:
      "Digital Credit Access and Working Capital Resilience Among MSMEs in Tier-III Cities",
    abstract:
      "Sample manuscript abstract: Micro, Small, and Medium Enterprises (MSMEs) in semi-urban regions frequently face seasonal liquidity gaps due to collateral constraints. Using a structured sample survey framework, this paper analyzes how invoice-backed digital lending platforms influence inventory turnover, supplier credit terms, and operational continuity.",
    keywords: [
      "MSME Finance",
      "Digital Credit",
      "Working Capital",
      "Financial Inclusion",
    ],
    subject: "Management & Commerce",
    authors: [
      {
        name: "Sample Scholar D",
        affiliation: "Faculty of Management Studies, Sample Business School",
        isCorresponding: true,
      },
      {
        name: "Sample Co-Author E",
        affiliation: "Department of Economics, Sample State University",
      },
    ],
    volume: 1,
    issue: 2,
    year: 2026,
    month: "December",
    pages: "25–36",
    publishedAt: "2026-12-01",
    isSample: true,
  },
  {
    paperId: "IMJ-2026-0004",
    slug: "multi-omics-feature-selection-interpretable-biomarker-discovery",
    title:
      "Sparse Multi-Omics Feature Selection for Interpretable Biomarker Discovery",
    abstract:
      "Sample manuscript abstract: High-dimensional biological datasets often suffer from severe feature-to-sample imbalance, leading to unstable biomarker panels. This sample paper introduces a stability-guided sparse regularization pipeline that integrates transcriptomic and proteomic profiles while maintaining clinical interpretability.",
    keywords: [
      "Bioinformatics",
      "Multi-Omics",
      "Feature Selection",
      "Biomarkers",
    ],
    subject: "Life Sciences & Biotechnology",
    authors: [
      {
        name: "Sample Scientist F",
        affiliation: "Centre for Computational Biology, Sample Research Institute",
        isCorresponding: true,
      },
    ],
    volume: 1,
    issue: 2,
    year: 2026,
    month: "December",
    pages: "37–48",
    publishedAt: "2026-12-01",
    isSample: true,
  },
  {
    paperId: "IMJ-2026-0005",
    slug: "solar-battery-microgrid-dispatch-rural-healthcare-clinics",
    title:
      "Optimal Sizing and Dispatch of Solar-Battery Microgrids for Rural Healthcare Clinics",
    abstract:
      "Sample manuscript abstract: Reliable electricity is essential for cold-chain vaccine storage and diagnostic equipment in off-grid primary health centres. This sample paper formulates a mixed-integer linear programming model to minimize lifecycle energy costs under stochastic solar irradiance profiles.",
    keywords: [
      "Microgrid",
      "Solar PV",
      "Energy Storage",
      "Rural Electrification",
    ],
    subject: "Electronics & Communication",
    authors: [
      {
        name: "Sample Engineer G",
        affiliation: "Department of Electrical & Electronics Engineering, Sample University",
        isCorresponding: true,
      },
    ],
    volume: 1,
    issue: 1,
    year: 2026,
    month: "June",
    pages: "1–14",
    publishedAt: "2026-06-15",
    isSample: true,
  },
  {
    paperId: "IMJ-2026-0006",
    slug: "algorithmic-transparency-administrative-law-comparative-review",
    title:
      "Algorithmic Transparency in Public Administration: A Comparative Legal Review",
    abstract:
      "Sample manuscript abstract: Automated decision-support systems are increasingly deployed in welfare eligibility and municipal licensing. This sample review examines statutory due-process requirements, explainability mandates, and judicial review standards across comparative administrative law jurisdictions.",
    keywords: [
      "Administrative Law",
      "Algorithmic Governance",
      "Due Process",
      "Public Policy",
    ],
    subject: "Education & Law",
    authors: [
      {
        name: "Sample Jurist H",
        affiliation: "School of Law & Governance, Sample National University",
        isCorresponding: true,
      },
    ],
    volume: 1,
    issue: 1,
    year: 2026,
    month: "June",
    pages: "15–28",
    publishedAt: "2026-06-15",
    isSample: true,
  },
];

// Pre-compute normalized search text once at module load for O(n) fast filtering
export const samplePapers: SamplePaper[] = RAW_PAPERS.map((paper) => ({
  ...paper,
  searchText: [
    paper.paperId,
    paper.title,
    paper.subject,
    paper.abstract,
    ...paper.keywords,
    ...paper.authors.map((a) => `${a.name} ${a.affiliation}`),
  ]
    .join(" ")
    .toLowerCase(),
}));

// Pre-indexed O(1) lookup maps
const paperBySlugMap = new Map(samplePapers.map((p) => [p.slug, p]));
const issueByKeyMap = new Map(
  sampleIssues.map((i) => [`${i.volume}-${i.number}`, i])
);

export function getPaperBySlug(slug: string): SamplePaper | undefined {
  return paperBySlugMap.get(slug);
}

export function getCurrentIssue(): SampleIssue {
  return sampleIssues.find((i) => i.isCurrent) ?? sampleIssues[0];
}

export function getIssue(volume: number, issue: number): SampleIssue | undefined {
  return issueByKeyMap.get(`${volume}-${issue}`);
}

export function getPapersByIssue(volume: number, issue: number): SamplePaper[] {
  return samplePapers.filter((p) => p.volume === volume && p.issue === issue);
}

export interface SearchFilter {
  query?: string;
  subject?: string;
  year?: number;
  volume?: number;
  page?: number;
  pageSize?: number;
}

export interface SearchResult {
  items: SamplePaper[];
  total: number;
  page: number;
  totalPages: number;
}

export function searchSamplePapers({
  query = "",
  subject = "",
  year,
  volume,
  page = 1,
  pageSize = 6,
}: SearchFilter): SearchResult {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filtered = samplePapers.filter((paper) => {
    if (subject && paper.subject !== subject) return false;
    if (year && paper.year !== year) return false;
    if (volume && paper.volume !== volume) return false;
    if (tokens.length > 0) {
      return tokens.every((token) => paper.searchText.includes(token));
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    totalPages,
  };
}

export function formatCitations(paper: SamplePaper) {
  const authorNames = paper.authors.map((a) => a.name).join(", ");
  const url = `${siteConfig.url}/papers/${paper.slug}`;

  const apa = `${authorNames} (${paper.year}). ${paper.title}. ${siteConfig.name}, ${paper.volume}(${paper.issue}), ${paper.pages}. ${url}`;
  const mla = `${authorNames}. "${paper.title}." ${siteConfig.name}, vol. ${paper.volume}, no. ${paper.issue}, ${paper.month} ${paper.year}, pp. ${paper.pages}.`;
  const bibtex = `@article{${paper.paperId.toLowerCase().replace(/[^a-z0-9]/g, "_")},
  author  = {${paper.authors.map((a) => a.name).join(" and ")}},
  title   = {${paper.title}},
  journal = {${siteConfig.name}},
  year    = {${paper.year}},
  volume  = {${paper.volume}},
  number  = {${paper.issue}},
  pages   = {${paper.pages}},
  url     = {${url}}
}`;

  return { apa, mla, bibtex };
}
