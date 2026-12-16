"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn, signUp, type AuthState } from "@/app/auth/actions";

export function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "signup";
  next?: string;
}) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    null
  );

  return (
    <form action={formAction} className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      {mode === "signup" && (
        <div>
          <label className="block text-sm font-medium text-emerald mb-1">
            Full name
          </label>
          <input
            name="full_name"
            type="text"
            required
            className="w-full rounded-lg border border-gold-soft bg-white px-4 py-2.5 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
            placeholder="Your name"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-emerald mb-1">
          Email
        </label>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-lg border border-gold-soft bg-white px-4 py-2.5 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-emerald mb-1">
          Password
        </label>
        <input
          name="password"
          type="password"
          required
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="w-full rounded-lg border border-gold-soft bg-white px-4 py-2.5 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
          placeholder="••••••••"
        />
      </div>

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-emerald px-4 py-2.5 font-medium text-white transition hover:bg-emerald-light disabled:opacity-60"
      >
        {pending
          ? "Please wait…"
          : mode === "login"
            ? "Login"
            : "Create account"}
      </button>

      <p className="text-center text-sm text-foreground/60">
        {mode === "login" ? (
          <>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-gold hover:underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-gold hover:underline">
              Login
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
