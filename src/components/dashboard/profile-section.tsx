"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminFetch, fetchMe, type MeUser } from "@/lib/admin-api";
import { signOut } from "@/lib/auth-client";

export function ProfileSection({ heading }: { heading: string }) {
  const router = useRouter();
  const [me, setMe] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const profile = await fetchMe();
      if (cancelled) return;
      setMe(profile);
      setName(profile?.name ?? "");
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    setSaving(true);
    const result = await adminFetch("/me/profile", {
      method: "PATCH",
      body: JSON.stringify({ name: name.trim() }),
    });
    setSaving(false);
    if (result.ok) {
      toast.success("Profile updated");
      setMe((prev) => (prev ? { ...prev, name: name.trim() } : prev));
    } else {
      toast.error("Could not update your profile.");
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-ink/10" aria-label="Loading profile" />;
  }

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        {heading}
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">My Profile</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-xl text-ink">Account details</h2>
          <dl className="mt-4">
            <div className="flex items-baseline justify-between gap-6 border-b border-ink/8 py-3">
              <dt className="text-[11px] font-semibold tracking-[0.2em] text-ink/50 uppercase">Name</dt>
              <dd className="text-right text-sm font-medium text-ink">{me?.name ?? "—"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-ink/8 py-3">
              <dt className="text-[11px] font-semibold tracking-[0.2em] text-ink/50 uppercase">Email</dt>
              <dd className="text-right text-sm font-medium text-ink">{me?.email ?? "—"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-ink/8 py-3">
              <dt className="text-[11px] font-semibold tracking-[0.2em] text-ink/50 uppercase">Role</dt>
              <dd className="text-right text-sm font-medium text-ink capitalize">{me?.role ?? "customer"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-ink/8 py-3 last:border-0">
              <dt className="text-[11px] font-semibold tracking-[0.2em] text-ink/50 uppercase">Status</dt>
              <dd className="text-right text-sm font-medium text-ink capitalize">{me?.status ?? "active"}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-ink/55">
            Your role is set by the Nibash Estates team for safety. If you need it changed, please
            contact support.
          </p>
        </section>

        <section className="rounded-3xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-xl text-ink">Edit display name</h2>
          <form onSubmit={(e) => void handleSave(e)} className="mt-4">
            <label className="block">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">
                Full name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={80}
                className="mt-2 w-full rounded-full border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-bronze"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="mt-4 rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>

          <div className="mt-8 border-t border-ink/10 pt-6">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="rounded-full border border-red-300 px-6 py-3 text-[11px] font-semibold tracking-[0.22em] text-red-700 uppercase transition-colors hover:bg-red-50 disabled:opacity-60"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
