"use client";

import { useState, type FormEvent } from "react";
import type { AuthorProfileData } from "@/src/lib/author/queries";

export function ProfileForm({ initial }: { initial: AuthorProfileData }) {
  const [name, setName] = useState(initial.name);
  const [institute, setInstitute] = useState(initial.institute);
  const [mobile, setMobile] = useState(initial.mobile);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/author/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, institute, mobile }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Unable to save profile.");
      }
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-5 rounded-sm border border-rule bg-surface p-6 sm:p-7"
    >
      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson"
        >
          {error}
        </div>
      ) : null}
      {message ? (
        <div
          role="status"
          className="rounded-sm border border-ink/20 bg-stone px-4 py-3 text-sm text-ink"
        >
          {message}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="profile-email"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Email Address (Read-only)
        </label>
        <input
          id="profile-email"
          type="email"
          disabled
          value={initial.email}
          className="mt-1.5 h-11 w-full rounded-sm border border-rule bg-stone/60 px-3 text-sm text-ink-muted"
        />
      </div>

      <div>
        <label
          htmlFor="profile-name"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Full Name
        </label>
        <input
          id="profile-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="profile-institute"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Institution / Affiliation
        </label>
        <input
          id="profile-institute"
          type="text"
          value={institute}
          onChange={(e) => setInstitute(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="profile-mobile"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Mobile Number
        </label>
        <input
          id="profile-mobile"
          type="tel"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-sm bg-ink px-6 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink-secondary disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save Profile"}
      </button>
    </form>
  );
}
