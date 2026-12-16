"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Spinner } from "@/src/components/ui/Spinner";

interface UploadedPdf {
  publicId: string;
  url: string;
  fileName: string;
  bytes: number;
}

export function PublishPaperForm({
  paperId,
  convertApiReady = false,
}: {
  paperId: string;
  convertApiReady?: boolean;
}) {
  const router = useRouter();
  const [volume, setVolume] = useState("1");
  const [issue, setIssue] = useState("1");
  const [pages, setPages] = useState("1–10");
  const [mode, setMode] = useState<"auto" | "manual">(
    convertApiReady ? "auto" : "manual"
  );
  const [autoStamp, setAutoStamp] = useState(true);
  const [finalPdf, setFinalPdf] = useState<UploadedPdf | null>(null);
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCerts, setSuccessCerts] = useState<string[] | null>(null);

  const handlePdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Final manuscript must be a PDF file.");
      return;
    }

    setUploading(true);
    try {
      if (autoStamp) {
        const form = new FormData();
        form.append("file", file);
        form.append("volume", volume);
        form.append("issue", issue);

        const stampRes = await fetch(
          `/api/admin/papers/${paperId}/stamp-pdf`,
          {
            method: "POST",
            body: form,
          }
        );

        const stampJson = (await stampRes.json()) as UploadedPdf & {
          error?: string;
        };
        if (!stampRes.ok) {
          throw new Error(stampJson.error ?? "Failed to stamp PDF branding.");
        }

        setFinalPdf(stampJson);
        return;
      }

      const signRes = await fetch("/api/admin/uploads/sign-pdf", {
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
        throw new Error(signData.error ?? "Unable to sign PDF upload.");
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
        { method: "POST", body: formData }
      );

      if (!uploadRes.ok) {
        throw new Error("Cloudinary PDF upload failed.");
      }

      const uploadJson = (await uploadRes.json()) as {
        public_id: string;
        secure_url: string;
        bytes: number;
      };

      setFinalPdf({
        publicId: uploadJson.public_id,
        url: uploadJson.secure_url,
        fileName: file.name,
        bytes: uploadJson.bytes ?? file.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === "manual" && !finalPdf) {
      setError("Upload the final PDF before publishing.");
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch(`/api/admin/papers/${paperId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          volume: Number(volume),
          issue: Number(issue),
          pages,
          autoConvertDocx: mode === "auto",
          finalPdf: mode === "manual" ? finalPdf : undefined,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        certificateNos?: string[];
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to publish paper.");
      }

      setSuccessCerts(data.certificateNos ?? []);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Publishing failed.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <form
      onSubmit={handlePublish}
      className="space-y-4 rounded-sm border border-ink/25 bg-surface p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
        Final Publishing & Certificates
      </p>
      <h2 className="font-serif text-xl font-semibold text-ink">
        Publish to Volume & Issue
      </h2>

      {error ? (
        <p role="alert" className="text-xs font-medium text-crimson">
          {error}
        </p>
      ) : null}

      {successCerts ? (
        <div className="rounded-sm border border-ink/20 bg-stone p-3 text-xs text-ink">
          Published! Issued certificates: {successCerts.join(", ")}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-xs text-ink-muted">Volume</label>
          <input
            type="number"
            min={1}
            required
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-muted">Issue</label>
          <input
            type="number"
            min={1}
            required
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-muted">Pages</label>
          <input
            type="text"
            required
            value={pages}
            onChange={(e) => setPages(e.target.value)}
            placeholder="1–12"
            className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
          />
        </div>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-2 gap-2 rounded-sm bg-stone p-1 text-xs">
        <button
          type="button"
          onClick={() => setMode("auto")}
          className={`rounded-sm py-2 font-medium transition-colors ${
            mode === "auto"
              ? "bg-surface text-ink shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          1-Click Auto DOCX → PDF
        </button>
        <button
          type="button"
          onClick={() => setMode("manual")}
          className={`rounded-sm py-2 font-medium transition-colors ${
            mode === "manual"
              ? "bg-surface text-ink shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Upload Custom PDF
        </button>
      </div>

      {mode === "auto" ? (
        <div className="rounded-sm border border-rule bg-paper p-3 text-xs leading-relaxed text-ink-secondary">
          {convertApiReady ? (
            <p>
              Automatically converts the author&apos;s uploaded{" "}
              <strong className="text-ink">.docx</strong> to PDF, stamps IMJ
              branding on every page, generates author certificates, and emails
              both PDFs.
            </p>
          ) : (
            <p className="text-crimson">
              Add <code className="font-mono">CLOUDCONVERT_API_KEY</code> in{" "}
              <code className="font-mono">.env.local</code> to enable 1-click
              DOCX-to-PDF conversion, or switch to{" "}
              <strong>Upload Custom PDF</strong>.
            </p>
          )}
        </div>
      ) : (
        <>
          <label className="flex items-start gap-2.5 rounded-sm border border-rule bg-paper p-3 text-xs text-ink-secondary">
            <input
              type="checkbox"
              checked={autoStamp}
              onChange={(e) => setAutoStamp(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <strong className="text-ink">
                Auto-stamp IMJ Header & Footer on every PDF page
              </strong>{" "}
              (embeds IMJ logo, e-ISSN, Volume/Issue, Paper ID, and page
              numbers).
            </span>
          </label>

          <div>
            <label className="block text-xs text-ink-muted">
              Upload Final Typeset PDF
            </label>
            <input
              type="file"
              accept=".pdf,application/pdf"
              disabled={uploading}
              onChange={handlePdfUpload}
              className="mt-1.5 block text-xs text-ink-secondary file:mr-3 file:rounded-sm file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-paper"
            />
            {uploading ? (
              <p className="mt-1.5 text-xs text-crimson">
                {autoStamp
                  ? "Stamping IMJ branding on every page & uploading…"
                  : "Uploading PDF…"}
              </p>
            ) : finalPdf ? (
              <p className="mt-1.5 font-mono text-xs text-ink">
                Ready: {finalPdf.fileName}
              </p>
            ) : null}
          </div>
        </>
      )}

      <button
        type="submit"
        disabled={
          publishing ||
          uploading ||
          (mode === "manual" && !finalPdf) ||
          (mode === "auto" && !convertApiReady)
        }
        className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-xs font-medium text-white hover:bg-crimson-hover disabled:opacity-50"
      >
        {publishing ? <Spinner /> : null}
        <span>
          {publishing
            ? "Converting, Branding & Issuing Certificates…"
            : mode === "auto"
              ? "Auto-Brand & Publish Paper"
              : "Publish Paper"}
        </span>
      </button>
    </form>
  );
}
