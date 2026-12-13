# Research Journal Publishing Platform

## 1. What we are building

A research journal website where authors submit papers, reviewers review them, an editor decides, authors pay the processing charge, and accepted papers are published in volumes and issues with certificates.
same as https://ijirt.org

It must look beautiful and feel like a real, respected academic publication, not a generic template or admin theme.

The journal name, short name, tagline, ISSN, contact details and processing charge live in one file, `src/config/site.ts`. Use the placeholder name "Journal Name" until it is changed. Do not invent impact factors, citation counts, indexing partners or editorial members as real facts. Any sample papers are clearly marked as sample.

## 2. Tech stack

- Next.js 16, App Router, TypeScript
- Tailwind CSS
- Firebase Authentication and Firestore
- Firebase Admin SDK for all privileged server work
- Cloudinary for manuscripts, published PDFs and images
- Razorpay for payments
- Resend for emails
- pdf-lib for certificates

## 3. Design direction

The feel is a modern editorial magazine crossed with a university press.

- **Colours:** warm white background, deep ink blue for text and large sections, one crimson accent for actions and highlights
- **Type:** an expressive serif (Newsreader) for headings and paper titles, a clean sans (Inter) for interface text
- **Layout:** generous white space, a strong grid, thin rules between sections, large confident headings
- **Motion:** subtle and smooth (soft reveals, hover states, an animated paper status timeline)
- **Home page:** a striking hero with search and "Submit Paper", subjects, latest publications, how publishing works as a visual timeline, current issue, call for papers
- **Paper page:** comfortable reading layout with a sticky side panel for download, cite (APA, MLA, BibTeX) and share
- **Dashboards:** same design language as the public site, calm and clear
- Fully responsive and excellent on mobile, with thoughtful loading, empty and error states

## 4. Roles

| Role | Can do |
|---|---|
| Visitor | Browse, search, read and download published papers |
| Author | Submit, track, revise, pay, sign copyright form, download certificates |
| Reviewer | See assigned papers, download manuscript, submit review |
| Admin | Manage submissions, assign reviewers, decide, manage issues, publish |

New sign-ups are authors. Admin promotes a user to reviewer. Roles are Firebase custom claims, set only on the server.

## 5. Pages

**Public:** Home, About, Editorial Board, Author Guidelines, Paper Format download, Processing Charges, Current Issue, Archive (Volume, Issue, Paper), Paper Detail, Search, Call for Papers, Policies (publication, ethics, peer review, refund, terms, privacy), Contact

**Auth:** Register, Login, Forgot Password (email and password, plus Google)

**Author (`/author`):** Dashboard, Submit Paper, My Papers, Paper Status, Payment, Copyright Form, Certificates, Profile

**Reviewer (`/reviewer`):** Assigned Papers, Review Form

**Admin (`/admin`):** Overview, Submissions, Submission Detail, Users, Volumes and Issues, Payments, Site Content

## 6. Paper flow

```
submitted -> under_review -> revision_requested -> under_review
                          -> rejected
                          -> accepted -> payment_done -> copyright_signed -> published
```

- Each paper gets a readable ID such as `JN-2026-0001`.
- Every status change is saved in a history with date and note, shown to the author as a timeline.
- Email the author on submission, revision request, rejection, acceptance, payment and publication. Email the reviewer on assignment.
- Reviewers do not see author names or emails (blind review).

## 7. Main features

**Submission (multi-step form):** paper details (title, abstract, keywords, subject), authors (name, email, institute, mobile, one corresponding author), manuscript upload (DOC or DOCX, max 10 MB), declaration and review. Keep the draft if the page is refreshed.

**Review:** comments to author, private note to editor, recommendation (accept, minor revision, major revision, reject).

**Payment:** Razorpay order created on the server using the configured amount. The paper is marked paid only after server-side signature verification through the webhook.

**Copyright form:** author reads the agreement, types full name as signature and confirms. Store name, time and agreement version.

**Publishing:** admin uploads the final PDF, picks volume and issue, sets page numbers and publishes.

**Certificates:** one PDF per author with a certificate number and a public verification page.

**Search:** by title, author, keyword, paper ID and subject, with year and volume filters.

**SEO:** server-rendered paper pages with Google Scholar `citation_*` meta tags, sitemap and Open Graph tags.

## 8. Data (Firestore)

- `users`: name, email, mobile, institute, role
- `papers`: paperId, slug, title, abstract, keywords, subject, authors, correspondingUid, status, manuscript file, final PDF, volume, issue, pages, searchTokens, timestamps
- `papers/{id}/history`: status, note, by, at
- `reviews`: paperId, reviewerUid, comments, privateNote, recommendation, assignedAt, submittedAt
- `payments`: paperId, orderId, paymentId, amount, status
- `issues`: volume, number, month, year, isCurrent, isPublished
- `certificates`: certificateNo, paperId, authorName, file, issuedAt
- `counters`: used in a transaction to generate paper IDs

## 9. Security essentials

- Firestore rules deny by default. Authors read only their own papers and reviewers only assigned ones. Status, role and payment fields are written only by the server.
- Because rules cannot hide single fields, reviewers get paper data through the server, which strips author details.
- Public pages read only published papers, and never expose author emails or mobile numbers.
- Manuscripts are uploaded to Cloudinary as `authenticated` raw files using a server signature, and downloaded through short-lived signed URLs.
- Every server action and API route checks the user and role again.
- Secrets stay in `.env.local`. Provide `.env.example`.

## 10. Build order

1. Setup, design system, shared layout
2. Public pages with sample data
3. Auth and roles
4. Submission and Cloudinary upload
5. Author dashboard and status timeline
6. Admin and reviewer flows
7. Payment, copyright form, emails
8. Publishing, archive, search, certificates, SEO