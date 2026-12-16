"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import type { JournalRecord } from "@/src/lib/journals";

const BOARD_ROLES = [
  "Editor-in-Chief",
  "Managing Editor",
  "Associate Editor",
  "Editorial Reviewer",
] as const;

export function JournalsManagerClient({
  initialJournals,
}: {
  initialJournals: JournalRecord[];
}) {
  const router = useRouter();
  const [journals, setJournals] = useState<JournalRecord[]>(initialJournals);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // New Journal form
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("IMJ");
  const [issnOnline, setIssnOnline] = useState("XXXX-XXXX");
  const issnPrint = "XXXX-XXXX";
  const [description, setDescription] = useState("");
  const [subjectsText, setSubjectsText] = useState("");

  // Per-journal new member form state
  const [memberInputs, setMemberInputs] = useState<
    Record<
      string,
      { name: string; role: string; affiliation: string; specialization: string }
    >
  >({});

  const getMemberInput = (slug: string) =>
    memberInputs[slug] ?? {
      name: "",
      role: "Editorial Reviewer",
      affiliation: "",
      specialization: "",
    };

  const setMemberField = (
    slug: string,
    field: "name" | "role" | "affiliation" | "specialization",
    value: string
  ) => {
    setMemberInputs((prev) => ({
      ...prev,
      [slug]: {
        ...getMemberInput(slug),
        [field]: value,
      },
    }));
  };

  const handleCreateJournal = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusyKey("create-journal");
    try {
      const subjects = subjectsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/journals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          shortName,
          issnOnline,
          issnPrint,
          description,
          subjects,
          order: journals.length + 1,
        }),
      });
      const data = (await res.json()) as {
        journal?: JournalRecord;
        error?: string;
      };
      if (!res.ok || !data.journal) {
        throw new Error(data.error ?? "Failed to create journal.");
      }

      setJournals((prev) => [...prev, data.journal!]);
      setName("");
      setDescription("");
      setSubjectsText("");
      setNotice(`Added journal "${data.journal.name}".`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create journal.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddMember = async (
    e: FormEvent<HTMLFormElement>,
    slug: string
  ) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const input = getMemberInput(slug);
    setBusyKey(`add-${slug}`);
    try {
      const res = await fetch(`/api/admin/journals/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_member",
          member: input,
        }),
      });
      const data = (await res.json()) as {
        journal?: JournalRecord;
        error?: string;
      };
      if (!res.ok || !data.journal) {
        throw new Error(data.error ?? "Unable to add editorial board member.");
      }

      setJournals((prev) =>
        prev.map((j) => (j.slug === slug ? data.journal! : j))
      );
      setMemberInputs((prev) => ({
        ...prev,
        [slug]: {
          name: "",
          role: "Editorial Reviewer",
          affiliation: "",
          specialization: "",
        },
      }));
      setNotice("Editorial board member added.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add member.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveMember = async (slug: string, memberId: string) => {
    setError(null);
    setNotice(null);
    setBusyKey(`rm-${slug}-${memberId}`);
    try {
      const res = await fetch(`/api/admin/journals/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove_member", memberId }),
      });
      const data = (await res.json()) as {
        journal?: JournalRecord;
        error?: string;
      };
      if (!res.ok || !data.journal) {
        throw new Error(data.error ?? "Unable to remove member.");
      }
      setJournals((prev) =>
        prev.map((j) => (j.slug === slug ? data.journal! : j))
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove member.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleActive = async (journal: JournalRecord) => {
    setError(null);
    setBusyKey(`toggle-${journal.slug}`);
    try {
      const res = await fetch(`/api/admin/journals/${journal.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !journal.isActive }),
      });
      const data = (await res.json()) as {
        journal?: JournalRecord;
        error?: string;
      };
      if (!res.ok || !data.journal) {
        throw new Error(data.error ?? "Unable to update journal status.");
      }
      setJournals((prev) =>
        prev.map((j) => (j.slug === journal.slug ? data.journal! : j))
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteJournal = async (slug: string, jName: string) => {
    setError(null);
    setNotice(null);
    setBusyKey(`del-${slug}`);
    try {
      const res = await fetch(`/api/admin/journals/${slug}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Unable to delete journal.");
      }
      setJournals((prev) => prev.filter((j) => j.slug !== slug));
      setNotice(`Removed journal "${jName}".`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete journal.");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-8">
      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson"
        >
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-sm border border-ink/20 bg-stone px-4 py-3 text-sm text-ink">
          {notice}
        </div>
      ) : null}

      {/* Create New Journal (Admin Only) */}
      <form
        onSubmit={handleCreateJournal}
        className="space-y-4 rounded-sm border border-rule bg-surface p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
            Super Admin Control
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
            Add New Journal
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Added journals appear immediately in the public &ldquo;Our
            Journals&rdquo; menu, Editorial Board directory, and Author Submit
            form.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink-secondary">
              Journal Name *
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Journal of Artificial Intelligence & Data Science"
              className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary">
              Short Code
            </label>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="IMJ-AI"
              className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary">
              ISSN (Online)
            </label>
            <input
              type="text"
              value={issnOnline}
              onChange={(e) => setIssnOnline(e.target.value)}
              placeholder="XXXX-XXXX"
              className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-ink-secondary">
              Scope / Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Peer-reviewed research scope and focus areas..."
              className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary">
              Subject Areas (comma-separated)
            </label>
            <input
              type="text"
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              placeholder="Computer Science & Engineering, Information Technology & AI"
              className="mt-1 h-10 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busyKey === "create-journal"}
          className="inline-flex items-center gap-2 rounded-sm bg-crimson px-5 py-2.5 text-sm font-medium text-white hover:bg-crimson-hover disabled:opacity-50"
        >
          {busyKey === "create-journal" ? <Spinner /> : null}
          <span>
            {busyKey === "create-journal" ? "Adding…" : "Add Journal"}
          </span>
        </button>
      </form>

      {/* Journal List + Journal-wise Editorial Board */}
      <div className="space-y-5">
        {journals.map((journal) => {
          const mInput = getMemberInput(journal.slug);
          return (
            <div
              key={journal.slug}
              className="rounded-sm border border-rule bg-surface p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-rule pb-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-sm bg-stone px-2 py-0.5 font-mono font-semibold text-crimson">
                      {journal.shortName}
                    </span>
                    <span className="font-mono text-ink-muted">
                      /{journal.slug}
                    </span>
                    <span
                      className={`rounded-sm px-2 py-0.5 font-medium ${
                        journal.isActive
                          ? "bg-ink text-paper"
                          : "bg-stone text-ink-muted"
                      }`}
                    >
                      {journal.isActive ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-ink">
                    {journal.name}
                  </h3>
                  {journal.description ? (
                    <p className="mt-1 text-sm text-ink-secondary">
                      {journal.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    href={`/journals/${journal.slug}`}
                    className="rounded-sm border border-rule-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:bg-stone"
                  >
                    View Page
                  </Link>
                  <button
                    type="button"
                    disabled={busyKey === `toggle-${journal.slug}`}
                    onClick={() => handleToggleActive(journal)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:bg-stone disabled:opacity-50"
                  >
                    {busyKey === `toggle-${journal.slug}` ? <Spinner /> : null}
                    <span>{journal.isActive ? "Hide" : "Show"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `del-${journal.slug}`}
                    onClick={() =>
                      handleDeleteJournal(journal.slug, journal.name)
                    }
                    className="inline-flex items-center gap-1.5 rounded-sm border border-crimson/30 bg-paper px-3 py-1.5 text-xs font-medium text-crimson hover:bg-crimson/5 disabled:opacity-50"
                  >
                    {busyKey === `del-${journal.slug}` ? <Spinner /> : null}
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Editorial Board Members for this Journal */}
              <div className="mt-4">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
                  Editorial Board & Reviewers ({journal.editorialBoard.length})
                </h4>

                {journal.editorialBoard.length > 0 ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {journal.editorialBoard.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-start justify-between gap-3 rounded-sm border border-rule bg-paper p-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-crimson">
                            {member.role}
                          </p>
                          <p className="mt-0.5 font-serif text-base font-semibold text-ink">
                            {member.name}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-secondary">
                            {member.affiliation}
                          </p>
                          {member.specialization ? (
                            <p className="mt-0.5 text-[11px] text-ink-muted">
                              {member.specialization}
                            </p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          disabled={
                            busyKey === `rm-${journal.slug}-${member.id}`
                          }
                          onClick={() =>
                            handleRemoveMember(journal.slug, member.id)
                          }
                          className="shrink-0 text-xs font-medium text-crimson hover:underline disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-ink-muted">
                    No editorial board members added to this journal yet.
                  </p>
                )}

                {/* Add Board Member Form */}
                <form
                  onSubmit={(e) => handleAddMember(e, journal.slug)}
                  className="mt-4 grid gap-2.5 rounded-sm border border-dashed border-rule-strong bg-stone/40 p-3.5 sm:grid-cols-2 lg:grid-cols-5"
                >
                  <input
                    type="text"
                    required
                    value={mInput.name}
                    onChange={(e) =>
                      setMemberField(journal.slug, "name", e.target.value)
                    }
                    placeholder="Member / Reviewer Name *"
                    className="h-9 rounded-sm border border-rule-strong bg-paper px-2.5 text-xs text-ink"
                  />
                  <select
                    value={mInput.role}
                    onChange={(e) =>
                      setMemberField(journal.slug, "role", e.target.value)
                    }
                    className="h-9 rounded-sm border border-rule-strong bg-paper px-2.5 text-xs text-ink"
                  >
                    {BOARD_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={mInput.affiliation}
                    onChange={(e) =>
                      setMemberField(journal.slug, "affiliation", e.target.value)
                    }
                    placeholder="University / Department *"
                    className="h-9 rounded-sm border border-rule-strong bg-paper px-2.5 text-xs text-ink"
                  />
                  <input
                    type="text"
                    value={mInput.specialization}
                    onChange={(e) =>
                      setMemberField(
                        journal.slug,
                        "specialization",
                        e.target.value
                      )
                    }
                    placeholder="Specialization (optional)"
                    className="h-9 rounded-sm border border-rule-strong bg-paper px-2.5 text-xs text-ink"
                  />
                  <button
                    type="submit"
                    disabled={busyKey === `add-${journal.slug}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-sm bg-ink px-3 text-xs font-medium text-paper hover:bg-ink-secondary disabled:opacity-50"
                  >
                    {busyKey === `add-${journal.slug}` ? <Spinner /> : null}
                    <span>+ Add Member</span>
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
