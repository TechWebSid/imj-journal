"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import { siteConfig } from "@/src/config/site";

export function CopyrightForm({
  paperId,
  paperTitle,
}: {
  paperId: string;
  paperTitle: string;
}) {
  const router = useRouter();
  const [signedName, setSignedName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/papers/${paperId}/copyright`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signedName, agreed }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to sign copyright form.");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-sm border border-ink/25 bg-surface p-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Final Author Step · Agreement v1.0
        </p>
        <h2 className="mt-1.5 font-serif text-2xl font-semibold text-ink">
          Copyright Transfer & Publication Agreement
        </h2>
      </div>

      <div className="rounded-sm border border-rule bg-paper p-4 text-xs leading-relaxed text-ink-secondary">
        <p>
          By signing below, the corresponding author, on behalf of all
          co-authors of <strong>{paperTitle}</strong> ({paperId}), grants{" "}
          <strong>{siteConfig.name}</strong> non-exclusive open-access
          publication, archival, and distribution rights. Authors warrant that
          the work is original, does not infringe third-party intellectual
          property, and has not been published elsewhere.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-crimson">
          {error}
        </p>
      ) : null}

      <div>
        <label
          htmlFor="copyright-signature"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Type Full Legal Name as Digital Signature
        </label>
        <input
          id="copyright-signature"
          type="text"
          required
          minLength={2}
          value={signedName}
          onChange={(e) => setSignedName(e.target.value)}
          placeholder="e.g. Dr. Jane Doe"
          className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 font-serif text-base text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-3 text-sm text-ink-secondary">
        <input
          type="checkbox"
          required
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-1"
        />
        <span>
          I have read and agree to the Copyright & Publication Agreement (v1.0)
          and confirm my typed name serves as a binding digital signature.
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-sm bg-ink px-6 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink-secondary disabled:opacity-50"
      >
        {submitting ? <Spinner /> : null}
        <span>
          {submitting ? "Recording Signature…" : "Sign & Confirm Copyright"}
        </span>
      </button>
    </form>
  );
}
