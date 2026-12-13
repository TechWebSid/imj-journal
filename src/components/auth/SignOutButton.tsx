"use client";

import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import {
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/src/lib/firebase/client";

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      if (isFirebaseClientConfigured()) {
        await signOut(getFirebaseAuth());
      }
      await fetch("/api/auth/session", { method: "DELETE" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleSignOut}
      className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-stone disabled:opacity-50"
    >
      {loading ? <Spinner /> : null}
      <span>{loading ? "Signing out…" : "Sign Out"}</span>
    </button>
  );
}
