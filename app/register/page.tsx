import type { Metadata } from "next";
import { AuthForm } from "@/src/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Register",
  description: "Create an author account to submit and track manuscripts.",
};

export default function RegisterPage() {
  return (
    <section className="editorial-container py-14 sm:py-20">
      <AuthForm mode="register" />
    </section>
  );
}
