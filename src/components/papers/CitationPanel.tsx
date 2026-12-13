"use client";

import { useState } from "react";
import { DownloadButton } from "../ui/DownloadButton";

interface CitationPanelProps {
  paperId: string;
  apa: string;
  mla: string;
  bibtex: string;
  shareUrl: string;
  paperTitle: string;
  pdfUrl?: string | null;
  isSample?: boolean;
}

type CitationFormat = "apa" | "mla" | "bibtex";

export function CitationPanel({
  paperId,
  apa,
  mla,
  bibtex,
  shareUrl,
  paperTitle,
  pdfUrl,
  isSample = false,
}: CitationPanelProps) {
  const [format, setFormat] = useState<CitationFormat>("apa");
  const [copied, setCopied] = useState<"cite" | "link" | null>(null);

  const citationMap: Record<CitationFormat, string> = {
    apa,
    mla,
    bibtex,
  };

  const handleCopy = async (text: string, type: "cite" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard API fallback ignored cleanly
    }
  };

  return (
    <aside className="space-y-5 lg:sticky lg:top-28">
      {/* Download Card */}
      <div className="rounded-sm border border-rule bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
          Published Article
        </p>
        <p className="mt-1 font-mono text-sm font-medium text-ink">
          {paperId} {isSample ? "· Sample Record" : "· Open Access"}
        </p>
        {pdfUrl ? (
          <div className="mt-4">
            <a
              href={`/api/papers/${paperId}/pdf`}
              download={`${paperId}.pdf`}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-crimson px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
            >
              Download Published PDF
            </a>
          </div>
        ) : (
          <div className="mt-4">
            <DownloadButton
              href="/api/templates/manuscript-docx"
              fileName="IMJ-Manuscript-Template.docx"
              label="Download Sample Template"
              loadingLabel="Generating Template…"
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-crimson px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-60"
            />
          </div>
        )}
        <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
          {pdfUrl
            ? "Official IMJ typeset PDF with journal header, e-ISSN, and page numbering."
            : "Sample record — live published articles include the full branded PDF."}
        </p>
      </div>

      {/* Cite This Paper */}
      <div className="rounded-sm border border-rule bg-surface p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
            Cite This Paper
          </p>
          <div className="flex gap-1 rounded-sm bg-stone p-0.5 text-xs">
            {(["apa", "mla", "bibtex"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFormat(tab)}
                className={`rounded-sm px-2 py-1 font-medium uppercase transition-colors ${
                  format === tab
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <pre className="mt-3 max-h-44 overflow-x-auto whitespace-pre-wrap rounded-sm border border-rule bg-paper p-3 font-mono text-xs leading-relaxed text-ink-secondary">
          {citationMap[format]}
        </pre>

        <button
          type="button"
          onClick={() => handleCopy(citationMap[format], "cite")}
          className="mt-3 w-full rounded-sm border border-rule-strong bg-paper px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-stone"
        >
          {copied === "cite"
            ? "Citation Copied"
            : `Copy ${format.toUpperCase()} Citation`}
        </button>
      </div>

      {/* Share */}
      <div className="rounded-sm border border-rule bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
          Share
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleCopy(shareUrl, "link")}
            className="w-full rounded-sm border border-rule-strong bg-paper px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-stone"
          >
            {copied === "link" ? "Link Copied" : "Copy Permanent Link"}
          </button>
          <a
            href={`mailto:?subject=${encodeURIComponent(paperTitle)}&body=${encodeURIComponent(shareUrl)}`}
            className="w-full rounded-sm border border-rule bg-surface px-3 py-2 text-center text-xs font-medium text-ink-secondary transition-colors hover:bg-stone hover:text-ink"
          >
            Share via Email
          </a>
        </div>
      </div>
    </aside>
  );
}
