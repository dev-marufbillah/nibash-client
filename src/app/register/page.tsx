"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleButton } from "@/components/auth/google-button";
import { signUp } from "@/lib/auth-client";

const inputClass =
  "w-full border border-ink/20 bg-transparent px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-bronze";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await signUp.email({ name, email, password });
    if (result.error) {
      setError(result.error.message ?? "Registration failed. Please try again.");
      setSubmitting(false);
      return;
    }
    router.push("/profile");
    router.refresh();
  }

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto w-full max-w-md px-5 pt-36 pb-24 sm:px-8 lg:pt-44 lg:pb-32">
        <p className="text-center text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Nibash Estates
        </p>
        <h1 className="mt-3 text-center font-display text-4xl font-light tracking-[0.06em] uppercase">
          Register
        </h1>
        <p className="mt-4 text-center text-sm leading-relaxed text-ink/60">
          Create an account to enquire about projects and plan your visit.
        </p>

        <div className="mt-10">
          <GoogleButton label="Sign up with Google" />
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
            <label htmlFor="register-name" className={labelClass}>
              Full name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="register-email" className={labelClass}>
              Email
            </label>
            <input
              id="register-email"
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
            <label htmlFor="register-password" className={labelClass}>
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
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
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-ink/60">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-ink underline-offset-4 hover:text-bronze hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
