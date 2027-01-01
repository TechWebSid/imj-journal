export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export const siteConfig = {
  name: "International Management Journals",
  shortName: "IMJ",
  tagline: "Peer-Reviewed Management, Business & Multidisciplinary Research",
  description:
    "An open-access, peer-reviewed academic journal dedicated to publishing rigorous original research in management, commerce, engineering, and multidisciplinary studies.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  paperIdPrefix: "IMJ",
  issn: {
    print: "XXXX-XXXX",
    online: "XXXX-XXXX",
  },
  contact: {
    email: "editorial@imjournals.org",
    supportEmail: "support@imjournals.org",
    phone: "+91 00000 00000",
    address: "Editorial Office, International Management Journals, City, Country",
    officeHours: "Monday – Friday, 10:00 AM – 6:00 PM IST",
  },
  processingCharge: {
    currency: "INR",
    symbol: "₹",
    amount: 1500,
    formatted: "₹1,500",
    upiId: "imjournals.demo@upi",
    payeeName: "International Management Journals",
    qrImagePath: "/payment-qr.svg",
    isDemoQr: true,
    note: "Payable only after peer-review acceptance. Includes editorial processing, DOI/archival hosting, and author certificates.",
  },
  subjects: [
    "Computer Science & Engineering",
    "Electronics & Communication",
    "Mechanical & Civil Engineering",
    "Management & Commerce",
    "Social Sciences & Humanities",
    "Life Sciences & Biotechnology",
    "Mathematics & Physical Sciences",
    "Education & Law",
  ],
  navigation: {
    primary: [
      { label: "Home", href: "/" },
      { label: "Our Journals", href: "/journals" },
      { label: "Current Issue", href: "/current-issue" },
      { label: "Archive", href: "/archive" },
      { label: "Call for Papers", href: "/call-for-papers" },
      { label: "Author Guidelines", href: "/author-guidelines" },
      { label: "Editorial Board", href: "/editorial-board" },
      { label: "About", href: "/about" },
    ] satisfies NavItem[],
    actions: {
      search: { label: "Search", href: "/search" },
      submit: { label: "Submit Paper", href: "/author/submit" },
      login: { label: "Sign In", href: "/login" },
      register: { label: "Register", href: "/register" },
    },
    footer: [
      {
        title: "The Journal",
        links: [
          { label: "About Us", href: "/about" },
          { label: "Editorial Board", href: "/editorial-board" },
          { label: "Current Issue", href: "/current-issue" },
          { label: "Archive", href: "/archive" },
          { label: "Search Papers", href: "/search" },
          { label: "Verify Certificate", href: "/verify" },
        ],
      },
      {
        title: "For Authors",
        links: [
          { label: "Submit a Manuscript", href: "/author/submit" },
          { label: "Author Guidelines", href: "/author-guidelines" },
          { label: "Paper Format", href: "/paper-format" },
          { label: "Processing Charges", href: "/processing-charges" },
          { label: "Call for Papers", href: "/call-for-papers" },
        ],
      },
      {
        title: "Policies",
        links: [
          { label: "Publication Policy", href: "/policies/publication" },
          { label: "Ethics & Malpractice", href: "/policies/ethics" },
          { label: "Peer Review Policy", href: "/policies/peer-review" },
          { label: "Refund Policy", href: "/policies/refund" },
          { label: "Terms & Privacy", href: "/policies/privacy" },
        ],
      },
    ] satisfies FooterColumn[],
  },
} as const;

export type SiteConfig = typeof siteConfig;
