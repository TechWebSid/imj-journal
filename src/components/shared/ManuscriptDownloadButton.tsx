"use client";

import { useState } from "react";
import { Spinner } from "../ui/Spinner";

export function ManuscriptDownloadButton({ paperId }: { paperId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/manuscripts/download?paperId=${encodeURIComponent(paperId)}`
      );
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Unable to generate download link.");
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        onClick={handleDownload}
        className="inline-flex items-center gap-2 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-paper transition-colors hover:bg-ink-secondary disabled:opacity-50"
      >
        {loading ? <Spinner /> : null}
        <span>{loading ? "Preparing Signed Link…" : "Download Manuscript"}</span>
      </button>
      {error ? (
        <p className="mt-2 text-xs text-crimson" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
