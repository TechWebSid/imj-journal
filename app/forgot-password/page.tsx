import type { Metadata } from "next";
import { AuthForm } from "@/src/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset link for your journal account.",
};

export default function ForgotPasswordPage() {
  return (
    <section className="editorial-container py-14 sm:py-20">
      <AuthForm mode="forgot" />
    </section>
  );
}
