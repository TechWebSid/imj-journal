"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";

const MAX_BYTES = 10 * 1024 * 1024;

export function RevisionUpload({ paperId }: { paperId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".doc") && !lower.endsWith(".docx")) {
      setError("Only .doc or .docx files are allowed.");
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("File size must not exceed 10 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUploadRevision = async () => {
    if (!selectedFile) {
      setError("Please select a revised DOC or DOCX manuscript.");
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const signRes = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: selectedFile.name,
          bytes: selectedFile.size,
        }),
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
        throw new Error(signData.error ?? "Upload authorization failed.");
      }

      const formData = new FormData();
      formData.append("file", selectedFile);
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
        throw new Error("Cloudinary upload failed.");
      }

      const uploadJson = (await uploadRes.json()) as {
        public_id: string;
        bytes: number;
      };

      const ext = selectedFile.name.toLowerCase().endsWith(".doc")
        ? "doc"
        : "docx";

      const reviseRes = await fetch(`/api/papers/${paperId}/revise`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: note.trim(),
          manuscript: {
            publicId: uploadJson.public_id,
            fileName: selectedFile.name,
            format: ext,
            bytes: uploadJson.bytes ?? selectedFile.size,
          },
        }),
      });

      const reviseJson = (await reviseRes.json()) as { error?: string };
      if (!reviseRes.ok) {
        throw new Error(reviseJson.error ?? "Failed to submit revision.");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Revision upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-sm border border-crimson/30 bg-crimson/5 p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
        Action Required
      </p>
      <h3 className="mt-1.5 font-serif text-2xl font-semibold text-ink">
        Upload Revised Manuscript
      </h3>
      <p className="mt-2 text-sm text-ink-secondary">
        Upload your updated DOC or DOCX file addressing reviewer comments to
        return this paper to peer review.
      </p>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-crimson">
          {error}
        </p>
      ) : null}

      <div className="mt-4 space-y-4">
        <input
          type="file"
          accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          disabled={uploading}
          onChange={handleFilePick}
          className="block text-sm text-ink-secondary file:mr-4 file:rounded-sm file:border-0 file:bg-ink file:px-4 file:py-2 file:text-xs file:font-medium file:text-paper"
        />

        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional summary of revisions made…"
          className="w-full rounded-sm border border-rule-strong bg-surface p-3 text-sm text-ink focus:border-ink focus:outline-none"
        />

        <button
          type="button"
          disabled={uploading || !selectedFile}
          onClick={handleUploadRevision}
          className="rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-50"
        >
          {uploading ? "Uploading Revision…" : "Submit Revised Manuscript"}
        </button>
      </div>
    </div>
  );
}
