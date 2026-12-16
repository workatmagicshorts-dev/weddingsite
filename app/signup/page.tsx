import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald to-emerald-light px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-background p-8 shadow-2xl">
        <Link
          href="/"
          className="font-display text-3xl font-semibold text-emerald block text-center"
        >
          Gathbandhan
        </Link>
        <p className="mt-1 mb-6 text-center text-sm text-foreground/60">
          Create an account, then request access to start building
        </p>
        <AuthForm mode="signup" />
      </div>
    </main>
  );
}
