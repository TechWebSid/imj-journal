"use client";

import { useState } from "react";
import { Spinner } from "./Spinner";

interface DownloadButtonProps {
  href: string;
  fileName: string;
  label: string;
  loadingLabel?: string;
  className?: string;
}

export function DownloadButton({
  href,
  fileName,
  label,
  loadingLabel = "Downloading…",
  className = "inline-flex items-center justify-center gap-2 rounded-sm bg-crimson px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-60",
}: DownloadButtonProps) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    setError(null);
    setDownloading(true);
    try {
      const res = await fetch(href);
      if (!res.ok) {
        let msg = "Download failed.";
        try {
          const json = (await res.json()) as { error?: string };
          if (json.error) msg = json.error;
        } catch {
          // Ignore non-JSON errors
        }
        throw new Error(msg);
      }

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="inline-flex flex-col">
      <button
        type="button"
        disabled={downloading}
        onClick={handleDownload}
        className={className}
      >
        {downloading ? <Spinner /> : null}
        <span>{downloading ? loadingLabel : label}</span>
      </button>
      {error ? (
        <span role="alert" className="mt-1.5 text-xs text-crimson">
          {error}
        </span>
      ) : null}
    </div>
  );
}
