"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function VerifyLookupForm() {
  const router = useRouter();
  const [certNo, setCertNo] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = certNo.trim();
    if (clean) {
      router.push(`/verify/${encodeURIComponent(clean)}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <input
        type="text"
        required
        value={certNo}
        onChange={(e) => setCertNo(e.target.value)}
        placeholder="Enter Certificate No. (e.g. IMJ-CERT-2026-0001)"
        className="h-11 flex-1 rounded-sm border border-rule-strong bg-paper px-3 font-mono text-sm text-ink focus:border-ink focus:outline-none"
      />
      <button
        type="submit"
        className="h-11 rounded-sm bg-crimson px-6 text-sm font-medium text-white hover:bg-crimson-hover"
      >
        Verify Certificate
      </button>
    </form>
  );
}
