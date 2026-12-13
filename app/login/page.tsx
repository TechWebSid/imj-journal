import type { Metadata } from "next";
import { AuthForm } from "@/src/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your author, reviewer, or editorial account.",
};

export default function LoginPage() {
  return (
    <section className="editorial-container py-14 sm:py-20">
      <AuthForm mode="login" />
    </section>
  );
}
