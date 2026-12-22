"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { fetchMe, type MeUser } from "@/lib/admin-api";
import { useSession } from "@/lib/auth-client";

type GuardState =
  | { kind: "checking" }
  | { kind: "signed-out" }
  | { kind: "forbidden"; user: MeUser }
  | { kind: "allowed"; user: MeUser };

/**
 * Client-side gate for /admin/*. The server re-checks role on every API
 * call; this guard only decides what the browser renders.
 */
export function AdminGuard({ children }: { children: ReactNode }) {
  const { data, isPending } = useSession();
  const [state, setState] = useState<GuardState>({ kind: "checking" });

  useEffect(() => {
    let cancelled = false;
    async function check() {
      if (isPending) return;
      if (!data?.user) {
        if (!cancelled) setState({ kind: "signed-out" });
        return;
      }
      const me = await fetchMe();
      if (cancelled) return;
      if (!me) {
        setState({ kind: "signed-out" });
        return;
      }
      if (me.role !== "admin" || me.status !== "active") {
        setState({ kind: "forbidden", user: me });
        return;
      }
      setState({ kind: "allowed", user: me });
    }
    void check();
    return () => {
      cancelled = true;
    };
  }, [data?.user, isPending]);

  if (state.kind === "checking") {
    return (
      <div className="bg-paper text-ink">
        <div className="mx-auto max-w-[1400px] px-5 pt-36 pb-24 sm:px-8 lg:px-12 lg:pt-44" role="status">
          <p className="text-sm text-ink/60">Checking admin access…</p>
        </div>
      </div>
    );
  }

  if (state.kind !== "allowed") {
    return (
      <div className="bg-paper text-ink">
        <div className="mx-auto max-w-[1400px] px-5 pt-36 pb-24 sm:px-8 lg:px-12 lg:pt-44">
          <div className="border border-ink/10 px-6 py-12 text-center">
            <h1 className="font-display text-3xl font-light tracking-[0.06em] uppercase">
              {state.kind === "signed-out" ? "Sign-in required" : "Access denied"}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink/65">
              {state.kind === "signed-out"
                ? "The admin dashboard is available to signed-in administrators only."
                : "Your account does not have an active administrator role."}
            </p>
            <Link
              href="/login"
              className="mt-8 inline-block bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine"
            >
              Go to sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto max-w-[1400px] px-5 pt-32 pb-24 sm:px-8 lg:px-12 lg:pt-40">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Nibash Estates Admin
        </p>
        <h1 className="mt-3 font-display text-4xl font-light tracking-[0.06em] uppercase">
          Dashboard
        </h1>
        <p className="mt-3 text-sm text-ink/60">
          Signed in as {state.user.email}
        </p>
        <div className="mt-8">
          <AdminNav />
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </div>
  );
}
