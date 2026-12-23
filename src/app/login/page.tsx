"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleButton } from "@/components/auth/google-button";
import { signIn } from "@/lib/auth-client";

const inputClass =
  "w-full border border-ink/20 bg-transparent px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-bronze";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    searchParams.get("error") === "google"
      ? "Google sign-in was cancelled or failed. Please try again."
      : "",
  );
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message ?? "Sign-in failed. Please check your email and password.");
      setSubmitting(false);
      return;
    }
    const callbackUrl = searchParams.get("callbackUrl") ?? "";
    const safeCallback =
      callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/profile";
    router.push(safeCallback);
    router.refresh();
  }

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto w-full max-w-md px-5 pt-36 pb-24 sm:px-8 lg:pt-44 lg:pb-32">
        <p className="text-center text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Nibash Estates
        </p>
        <h1 className="mt-3 text-center font-display text-4xl font-light tracking-[0.06em] uppercase">
          Sign in
        </h1>
        <p className="mt-4 text-center text-sm leading-relaxed text-ink/60">
          Access your account to manage enquiries and follow your bookings.
        </p>

        <div className="mt-10">
          <GoogleButton />
        </div>

        <div className="mt-8 flex items-center gap-4" aria-hidden="true">
          <span className="h-px flex-1 bg-ink/15" />
          <span className="text-[10px] font-semibold tracking-[0.28em] text-ink/45 uppercase">
            or with email
          </span>
          <span className="h-px flex-1 bg-ink/15" />
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="mt-8 space-y-5">
          <div>
            <label htmlFor="login-email" className={labelClass}>
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="login-password" className={labelClass}>
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              className={inputClass}
            />
          </div>

          {error ? (
            <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-ink px-6 py-3.5 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-ink/60">
          New to Nibash Estates?{" "}
          <Link href="/register" className="font-semibold text-ink underline-offset-4 hover:text-bronze hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-paper text-ink">
          <div className="mx-auto w-full max-w-md px-5 pt-36 pb-24 text-sm text-ink/60 sm:px-8 lg:pt-44" role="status">
            Loading sign-in…
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
