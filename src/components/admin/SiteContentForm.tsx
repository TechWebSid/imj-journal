"use client";

import { useState, type FormEvent } from "react";

export function SiteContentForm() {
  const [chiefEditorName, setChiefEditorName] = useState("");
  const [callForPapersNote, setCallForPapersNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chiefEditorName,
          callForPapersNote,
          announcement,
        }),
      });
      setStatus(
        res.ok ? "Site content saved to Firestore." : "Unable to save content."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-sm border border-rule bg-surface p-6"
    >
      {status ? (
        <div
          role="status"
          className="rounded-sm border border-ink/20 bg-stone px-4 py-3 text-sm text-ink"
        >
          {status}
        </div>
      ) : null}

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted">
          Editor-in-Chief Name
        </label>
        <input
          type="text"
          value={chiefEditorName}
          onChange={(e) => setChiefEditorName(e.target.value)}
          placeholder="Appointed Editor-in-Chief"
          className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted">
          Call for Papers Notice
        </label>
        <textarea
          rows={3}
          value={callForPapersNote}
          onChange={(e) => setCallForPapersNote(e.target.value)}
          placeholder="Submission deadline or special issue announcement…"
          className="mt-1.5 w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted">
          Editorial Announcement
        </label>
        <textarea
          rows={3}
          value={announcement}
          onChange={(e) => setAnnouncement(e.target.value)}
          placeholder="Optional banner or notice…"
          className="mt-1.5 w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-sm bg-ink px-6 py-2.5 text-sm font-medium text-paper hover:bg-ink-secondary disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save Site Content"}
      </button>
    </form>
  );
}
