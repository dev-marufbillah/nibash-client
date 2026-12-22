"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";

interface SessionUser {
  name?: string;
  email?: string;
  role?: string;
  status?: string;
  createdAt?: string | Date;
}

export default function ProfilePage() {
  const router = useRouter();
  const { data, isPending } = useSession();
  const [signingOut, setSigningOut] = useState(false);

  const user = (data?.user ?? undefined) as SessionUser | undefined;
  const role = user?.role ?? "customer";
  const status = user?.status ?? "active";

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto w-full max-w-2xl px-5 pt-36 pb-24 sm:px-8 lg:pt-44 lg:pb-32">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Your account
        </p>
        <h1 className="mt-3 font-display text-4xl font-light tracking-[0.06em] uppercase">
          Profile
        </h1>

        {isPending ? (
          <p className="mt-10 text-sm text-ink/60" role="status">
            Loading your account…
          </p>
        ) : !user ? (
          <div className="mt-10 border border-ink/10 px-6 py-10 text-center">
            <p className="text-base text-ink/70">You are not signed in.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
              >
                Register
              </Link>
            </div>
          </div>
        ) : (
          <>
            <dl className="mt-10 divide-y divide-ink/10 border border-ink/10">
              <div className="flex items-baseline justify-between gap-6 px-6 py-4">
                <dt className="text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase">Name</dt>
                <dd className="text-right text-base font-medium">{user.name ?? "—"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 px-6 py-4">
                <dt className="text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase">Email</dt>
                <dd className="text-right text-base font-medium">{user.email ?? "—"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 px-6 py-4">
                <dt className="text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase">Role</dt>
                <dd className="text-right text-base font-medium capitalize">{role}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 px-6 py-4">
                <dt className="text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase">Status</dt>
                <dd className="text-right text-base font-medium capitalize">{status}</dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-wrap gap-3">
              {role === "admin" ? (
                <Link
                  href="/admin"
                  className="bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
                >
                  Open admin dashboard
                </Link>
              ) : null}
              <Link
                href="/properties"
                className="border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
              >
                Browse properties
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                className="border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze disabled:opacity-60"
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
