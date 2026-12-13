"use client";

import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Spinner } from "@/src/components/ui/Spinner";
import {
  createGoogleProvider,
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/src/lib/firebase/client";
import { ROLE_DASHBOARD_PATH, type UserRole } from "@/src/lib/roles";

interface AuthFormProps {
  mode: "login" | "register" | "forgot";
}

function mapFirebaseError(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = String((err as { code: unknown }).code);
    if (code.includes("invalid-credential") || code.includes("wrong-password")) {
      return "Invalid email or password. Please check your credentials.";
    }
    if (code.includes("user-not-found")) {
      return "No account found with this email address.";
    }
    if (code.includes("email-already-in-use")) {
      return "An account with this email already exists. Please sign in.";
    }
    if (code.includes("weak-password")) {
      return "Password must be at least 6 characters.";
    }
    if (code.includes("popup-closed-by-user")) {
      return "Google sign-in was cancelled.";
    }
  }
  return err instanceof Error
    ? err.message
    : "Authentication failed. Please try again.";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [institute, setInstitute] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const createServerSession = async (
    idToken: string,
    extra?: { name?: string; institute?: string; mobile?: string }
  ) => {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, ...extra }),
    });

    const data = (await res.json()) as { role?: UserRole; error?: string };
    if (!res.ok) {
      throw new Error(data.error ?? "Failed to establish server session.");
    }

    const destination = data.role
      ? ROLE_DASHBOARD_PATH[data.role]
      : ROLE_DASHBOARD_PATH.author;
    router.push(destination);
    router.refresh();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isFirebaseClientConfigured()) {
      setError("Firebase is not configured in .env.local.");
      return;
    }

    setLoading(true);
    try {
      const auth = getFirebaseAuth();

      if (mode === "forgot") {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice(
          "Password reset instructions have been sent to your email address."
        );
        return;
      }

      if (mode === "register") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        const idToken = await cred.user.getIdToken(true);
        await createServerSession(idToken, {
          name: name.trim(),
          institute: institute.trim(),
          mobile: mobile.trim(),
        });
        return;
      }

      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const idToken = await cred.user.getIdToken(true);
      await createServerSession(idToken);
    } catch (err) {
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setNotice(null);

    if (!isFirebaseClientConfigured()) {
      setError("Firebase is not configured in .env.local.");
      return;
    }

    setLoading(true);
    try {
      const auth = getFirebaseAuth();
      const cred = await signInWithPopup(auth, createGoogleProvider());
      const idToken = await cred.user.getIdToken(true);
      await createServerSession(idToken, {
        name: cred.user.displayName ?? undefined,
      });
    } catch (err) {
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-sm border border-rule bg-surface p-7 sm:p-8">
      <div className="border-b border-rule pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson">
          {mode === "login"
            ? "Account Access"
            : mode === "register"
              ? "Author Registration"
              : "Password Recovery"}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
          {mode === "login"
            ? "Sign In"
            : mode === "register"
              ? "Create Author Account"
              : "Reset Password"}
        </h1>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-5 rounded-sm border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm text-crimson"
        >
          {error}
        </div>
      ) : null}

      {notice ? (
        <div
          role="status"
          className="mt-5 rounded-sm border border-ink/20 bg-stone px-4 py-3 text-sm text-ink"
        >
          {notice}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "register" ? (
          <>
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-institute"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Institution / Affiliation
              </label>
              <input
                id="auth-institute"
                type="text"
                required
                value={institute}
                onChange={(e) => setInstitute(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-mobile"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Mobile Number
              </label>
              <input
                id="auth-mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </>
        ) : null}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
          >
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
          />
        </div>

        {mode !== "forgot" ? (
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium uppercase tracking-wider text-ink-muted"
              >
                Password
              </label>
              {mode === "login" ? (
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-crimson hover:underline"
                >
                  Forgot password?
                </Link>
              ) : null}
            </div>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-crimson text-sm font-medium text-white transition-colors hover:bg-crimson-hover disabled:opacity-50"
        >
          {loading ? <Spinner /> : null}
          <span>
            {loading
              ? "Please wait…"
              : mode === "login"
                ? "Sign In"
                : mode === "register"
                  ? "Create Author Account"
                  : "Send Reset Link"}
          </span>
        </button>
      </form>

      {mode !== "forgot" ? (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
            <span className="h-px flex-1 bg-rule" />
            <span>OR</span>
            <span className="h-px flex-1 bg-rule" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogle}
            className="h-11 w-full rounded-sm border border-rule-strong bg-paper text-sm font-medium text-ink transition-colors hover:bg-stone disabled:opacity-50"
          >
            Continue with Google
          </button>
        </>
      ) : null}

      <div className="mt-6 border-t border-rule pt-4 text-center text-xs text-ink-muted">
        {mode === "login" ? (
          <>
            New author?{" "}
            <Link
              href="/register"
              className="font-medium text-crimson hover:underline"
            >
              Register here
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-crimson hover:underline"
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
