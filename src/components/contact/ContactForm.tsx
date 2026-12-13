"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-sm border border-rule bg-surface p-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          Message Recorded
        </p>
        <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
          Thank you for reaching out.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Your inquiry has been noted in this Phase 2 preview. Live email
          dispatch via Resend will be connected in Phase 7.
        </p>
        <button
          type="button"
          onClick={() => {
            setName("");
            setEmail("");
            setSubject("");
            setMessage("");
            setSubmitted(false);
          }}
          className="mt-5 rounded-sm border border-rule-strong bg-paper px-4 py-2 text-sm font-medium text-ink hover:bg-stone"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-sm border border-rule bg-surface p-6 sm:p-7"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
          >
            Full Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Subject / Paper ID (Optional)
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-sm border border-rule-strong bg-paper p-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <button
        type="submit"
        className="rounded-sm bg-crimson px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-crimson-hover"
      >
        Send Message
      </button>
    </form>
  );
}
