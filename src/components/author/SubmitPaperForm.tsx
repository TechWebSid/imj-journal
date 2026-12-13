"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent } from "react";
import { siteConfig } from "@/src/config/site";
import { useDebounce } from "@/src/hooks/useDebounce";
import type {
  ManuscriptFileMeta,
  PaperAuthorInput,
} from "@/src/lib/papers";

const MAX_BYTES = 10 * 1024 * 1024;

interface SubmitPaperFormProps {
  userUid: string;
  userEmail: string;
  userName: string;
}

interface DraftState {
  step: number;
  title: string;
  subject: string;
  keywordsText: string;
  abstract: string;
  authors: PaperAuthorInput[];
  manuscript: ManuscriptFileMeta | null;
  declarationAccepted: boolean;
}

const STEPS = [
  "Paper Details",
  "Authors",
  "Manuscript Upload",
  "Declaration & Review",
] as const;

export function SubmitPaperForm({
  userUid,
  userEmail,
  userName,
}: SubmitPaperFormProps) {
  const storageKey = `jn_paper_draft_${userUid}`;

  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<string>(siteConfig.subjects[0]);
  const [keywordsText, setKeywordsText] = useState("");
  const [abstract, setAbstract] = useState("");
  const [authors, setAuthors] = useState<PaperAuthorInput[]>([
    {
      name: userName,
      email: userEmail,
      institute: "",
      mobile: "",
      isCorresponding: true,
    },
  ]);
  const [manuscript, setManuscript] = useState<ManuscriptFileMeta | null>(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedPaperId, setSubmittedPaperId] = useState<string | null>(null);

  // Restore draft on mount asynchronously to avoid synchronous setState in effect
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<DraftState>;
          if (typeof parsed.step === "number") setStep(parsed.step);
          if (typeof parsed.title === "string") setTitle(parsed.title);
          if (typeof parsed.subject === "string") setSubject(parsed.subject);
          if (typeof parsed.keywordsText === "string")
            setKeywordsText(parsed.keywordsText);
          if (typeof parsed.abstract === "string") setAbstract(parsed.abstract);
          if (Array.isArray(parsed.authors) && parsed.authors.length > 0) {
            setAuthors(parsed.authors);
          }
          if (parsed.manuscript) setManuscript(parsed.manuscript);
          if (typeof parsed.declarationAccepted === "boolean") {
            setDeclarationAccepted(parsed.declarationAccepted);
          }
        }
      } catch {
        // Ignore malformed storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, [storageKey]);

  const draftSnapshot: DraftState = {
    step,
    title,
    subject,
    keywordsText,
    abstract,
    authors,
    manuscript,
    declarationAccepted,
  };
  const debouncedDraft = useDebounce(draftSnapshot, 300);

  // Persist draft across page refreshes
  useEffect(() => {
    if (!hydrated || submittedPaperId) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(debouncedDraft));
    } catch {
      // Ignore quota errors
    }
  }, [debouncedDraft, hydrated, storageKey, submittedPaperId]);

  const updateAuthor = (
    idx: number,
    field: keyof PaperAuthorInput,
    value: string | boolean
  ) => {
    setAuthors((prev) =>
      prev.map((author, i) => {
        if (field === "isCorresponding") {
          return { ...author, isCorresponding: i === idx };
        }
        return i === idx ? { ...author, [field]: value } : author;
      })
    );
  };

  const addAuthor = () => {
    setAuthors((prev) => [
      ...prev,
      {
        name: "",
        email: "",
        institute: "",
        mobile: "",
        isCorresponding: false,
      },
    ]);
  };

  const removeAuthor = (idx: number) => {
    setAuthors((prev) => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter((_, i) => i !== idx);
      if (!filtered.some((a) => a.isCorresponding)) {
        filtered[0] = { ...filtered[0], isCorresponding: true };
      }
      return filtered;
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".doc") && !lower.endsWith(".docx")) {
      setError("Only .doc or .docx manuscript files are allowed.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("Manuscript file size must not exceed 10 MB.");
      return;
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, bytes: file.size }),
      });

      const signData = (await signRes.json()) as {
        error?: string;
        cloudName: string;
        apiKey: string;
        timestamp: number;
        folder: string;
        publicId: string;
        signature: string;
        type: string;
      };

      if (!signRes.ok) {
        throw new Error(signData.error ?? "Failed to authorize upload.");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signData.apiKey);
      formData.append("timestamp", String(signData.timestamp));
      formData.append("signature", signData.signature);
      formData.append("folder", signData.folder);
      formData.append("public_id", signData.publicId);
      formData.append("type", signData.type);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${signData.cloudName}/raw/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!uploadRes.ok) {
        throw new Error("Cloudinary upload failed. Please try again.");
      }

      const uploadJson = (await uploadRes.json()) as {
        public_id: string;
        bytes: number;
      };

      const ext = lower.endsWith(".doc") ? "doc" : "docx";
      setManuscript({
        publicId: uploadJson.public_id,
        fileName: file.name,
        format: ext,
        bytes: uploadJson.bytes ?? file.size,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload manuscript."
      );
    } finally {
      setUploading(false);
    }
  };

  const validateStep = (targetStep: number): boolean => {
    setError(null);
    if (step === 1 && targetStep > 1) {
      if (title.trim().length < 10) {
        setError("Paper title must be at least 10 characters.");
        return false;
      }
      if (abstract.trim().length < 50) {
        setError("Abstract must be at least 50 characters.");
        return false;
      }
      if (!keywordsText.trim()) {
        setError("Please enter at least one keyword.");
        return false;
      }
    }

    if (step === 2 && targetStep > 2) {
      for (const a of authors) {
        if (
          !a.name.trim() ||
          !a.email.trim() ||
          !a.institute.trim() ||
          !a.mobile.trim()
        ) {
          setError("Please complete all fields for every author.");
          return false;
        }
      }
    }

    if (step === 3 && targetStep > 3) {
      if (!manuscript) {
        setError("Please upload your DOC or DOCX manuscript before continuing.");
        return false;
      }
    }

    return true;
  };

  const goToStep = (next: number) => {
    if (validateStep(next)) {
      setStep(next);
    }
  };

  const handleFinalSubmit = async () => {
    setError(null);
    if (!declarationAccepted) {
      setError("Please accept the declaration before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const keywords = keywordsText
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await fetch("/api/papers/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subject,
          keywords,
          abstract: abstract.trim(),
          authors,
          manuscript,
          declarationAccepted,
        }),
      });

      const data = (await res.json()) as { paperId?: string; error?: string };
      if (!res.ok || !data.paperId) {
        throw new Error(data.error ?? "Submission failed.");
      }

      localStorage.removeItem(storageKey);
      setSubmittedPaperId(data.paperId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit manuscript."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedPaperId) {
    return (
      <div className="rounded-sm border border-rule bg-surface p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Submission Confirmed
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">
          Manuscript Submitted Successfully
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          Your manuscript has been assigned Paper ID{" "}
          <strong className="font-mono text-ink">{submittedPaperId}</strong> and
          entered the editorial queue with status{" "}
          <strong className="text-ink">Submitted</strong>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/author"
            className="rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-ink-secondary"
          >
            Go to Author Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stepper */}
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STEPS.map((label, index) => {
          const num = index + 1;
          const active = step === num;
          const done = step > num;
          return (
            <li
              key={label}
              className={`border-t-2 pt-3 ${
                active
                  ? "border-crimson"
                  : done
                    ? "border-ink"
                    : "border-rule"
              }`}
            >
              <span className="font-mono text-xs text-ink-muted">
                Step 0{num}
              </span>
              <p
                className={`mt-0.5 text-sm font-medium ${
                  active ? "text-crimson" : "text-ink"
                }`}
              >
                {label}
              </p>
            </li>
          );
        })}
      </ol>

      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson"
        >
          {error}
        </div>
      ) : null}

      <div className="rounded-sm border border-rule bg-surface p-6 sm:p-8">
        {/* Step 1: Paper Details */}
        {step === 1 ? (
          <div className="space-y-5">
            <div>
              <label
                htmlFor="paper-title"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Manuscript Title
              </label>
              <input
                id="paper-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter full title of your research paper"
                className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="paper-subject"
                  className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
                >
                  Subject Area
                </label>
                <select
                  id="paper-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {siteConfig.subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="paper-keywords"
                  className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
                >
                  Keywords (comma-separated)
                </label>
                <input
                  id="paper-keywords"
                  type="text"
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="e.g. Edge Computing, IoT, Low Latency"
                  className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="paper-abstract"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Abstract
              </label>
              <textarea
                id="paper-abstract"
                rows={6}
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                placeholder="Summarize objective, methodology, findings, and conclusion (min. 50 characters)…"
                className="mt-1.5 w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        {/* Step 2: Authors */}
        {step === 2 ? (
          <div className="space-y-6">
            {authors.map((author, idx) => (
              <div
                key={idx}
                className="rounded-sm border border-rule bg-paper p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
                  <span className="font-serif text-lg font-semibold text-ink">
                    Author {idx + 1}
                  </span>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs font-medium text-ink">
                      <input
                        type="radio"
                        name="corresponding-author"
                        checked={author.isCorresponding}
                        onChange={() =>
                          updateAuthor(idx, "isCorresponding", true)
                        }
                      />
                      Corresponding Author
                    </label>
                    {authors.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeAuthor(idx)}
                        className="text-xs font-medium text-crimson hover:underline"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={author.name}
                    onChange={(e) => updateAuthor(idx, "name", e.target.value)}
                    className="h-10 rounded-sm border border-rule-strong bg-surface px-3 text-sm text-ink"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={author.email}
                    onChange={(e) => updateAuthor(idx, "email", e.target.value)}
                    className="h-10 rounded-sm border border-rule-strong bg-surface px-3 text-sm text-ink"
                  />
                  <input
                    type="text"
                    placeholder="Institute / University"
                    value={author.institute}
                    onChange={(e) =>
                      updateAuthor(idx, "institute", e.target.value)
                    }
                    className="h-10 rounded-sm border border-rule-strong bg-surface px-3 text-sm text-ink"
                  />
                  <input
                    type="tel"
                    placeholder="Mobile Number"
                    value={author.mobile}
                    onChange={(e) =>
                      updateAuthor(idx, "mobile", e.target.value)
                    }
                    className="h-10 rounded-sm border border-rule-strong bg-surface px-3 text-sm text-ink"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addAuthor}
              className="rounded-sm border border-rule-strong bg-paper px-4 py-2 text-xs font-medium text-ink hover:bg-stone"
            >
              + Add Co-Author
            </button>
          </div>
        ) : null}

        {/* Step 3: Manuscript Upload */}
        {step === 3 ? (
          <div className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Upload Manuscript (DOC / DOCX)
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Maximum file size: 10 MB. Ensure author names and affiliations
                are removed from the document for double-blind review.
              </p>
            </div>

            <div className="rounded-sm border border-dashed border-rule-strong bg-paper p-8 text-center">
              <input
                id="manuscript-file"
                type="file"
                accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                disabled={uploading}
                onChange={handleFileChange}
                className="mx-auto block text-sm text-ink-secondary file:mr-4 file:rounded-sm file:border-0 file:bg-ink file:px-4 file:py-2 file:text-xs file:font-medium file:text-paper hover:file:bg-ink-secondary"
              />
              {uploading ? (
                <p className="mt-3 text-xs font-medium text-crimson">
                  Uploading manuscript securely to Cloudinary…
                </p>
              ) : null}
            </div>

            {manuscript ? (
              <div className="flex items-center justify-between rounded-sm border border-rule bg-stone/50 px-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">{manuscript.fileName}</p>
                  <p className="text-xs text-ink-muted">
                    {(manuscript.bytes / (1024 * 1024)).toFixed(2)} MB ·
                    Authenticated Upload Ready
                  </p>
                </div>
                <span className="rounded-sm bg-ink px-2 py-0.5 text-xs text-paper">
                  Uploaded
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Step 4: Declaration & Review */}
        {step === 4 ? (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Review & Declaration
              </h2>
              <dl className="mt-4 space-y-3 border-t border-rule pt-4 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-ink-muted">
                    Title
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{title}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-ink-muted">
                    Subject
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">{subject}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-ink-muted">
                    Authors ({authors.length})
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">
                    {authors
                      .map(
                        (a) =>
                          `${a.name}${a.isCorresponding ? " (Corresponding)" : ""}`
                      )
                      .join(", ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-ink-muted">
                    Manuscript File
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs text-ink">
                    {manuscript?.fileName}
                  </dd>
                </div>
              </dl>
            </div>

            <label className="flex items-start gap-3 rounded-sm border border-rule bg-paper p-4 text-sm text-ink-secondary">
              <input
                type="checkbox"
                checked={declarationAccepted}
                onChange={(e) => setDeclarationAccepted(e.target.checked)}
                className="mt-1"
              />
              <span>
                I confirm this manuscript is original, has not been published or
                submitted elsewhere, and omits author identifiers for
                double-blind peer review.
              </span>
            </label>
          </div>
        ) : null}

        {/* Navigation Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-rule pt-6">
          <button
            type="button"
            disabled={step === 1 || submitting || uploading}
            onClick={() => goToStep(step - 1)}
            className="rounded-sm border border-rule-strong bg-paper px-5 py-2.5 text-sm font-medium text-ink disabled:opacity-40"
          >
            Previous
          </button>

          {step < 4 ? (
            <button
              type="button"
              disabled={uploading}
              onClick={() => goToStep(step + 1)}
              className="rounded-sm bg-ink px-6 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink-secondary disabled:opacity-50"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="rounded-sm bg-crimson px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-50"
            >
              {submitting ? "Submitting…" : "Submit Manuscript"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
