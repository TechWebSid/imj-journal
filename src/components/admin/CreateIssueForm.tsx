"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function CreateIssueForm() {
  const router = useRouter();
  const [volume, setVolume] = useState("1");
  const [number, setNumber] = useState("1");
  const [month, setMonth] = useState("December");
  const [year, setYear] = useState("2026");
  const [isCurrent, setIsCurrent] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          volume: Number(volume),
          number: Number(number),
          month,
          year: Number(year),
          isCurrent,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to create issue.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save issue.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-sm border border-rule bg-surface p-6"
    >
      <h2 className="font-serif text-xl font-semibold text-ink">
        Create Volume / Issue
      </h2>
      {error ? (
        <p role="alert" className="text-xs font-medium text-crimson">
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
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
          <label className="block text-xs text-ink-muted">Issue No.</label>
          <input
            type="number"
            min={1}
            required
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-muted">Month</label>
          <input
            type="text"
            required
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-muted">Year</label>
          <input
            type="number"
            min={2020}
            required
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-ink-secondary">
        <input
          type="checkbox"
          checked={isCurrent}
          onChange={(e) => setIsCurrent(e.target.checked)}
        />
        Mark as Current Issue
      </label>

      <button
        type="submit"
        disabled={saving}
        className="rounded-sm bg-crimson px-5 py-2 text-xs font-medium text-white hover:bg-crimson-hover disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save Volume / Issue"}
      </button>
    </form>
  );
}
