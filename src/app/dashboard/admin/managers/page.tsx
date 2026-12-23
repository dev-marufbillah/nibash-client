"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/booking-ui";
import {
  adminCreateManager,
  adminListUsers,
  adminUpdateUser,
  type AdminUser,
} from "@/lib/bookings-api";

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-bronze";
const labelClass = "block text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase";

const ROLES = ["customer", "manager", "admin"] as const;
const STATUSES = ["active", "pending", "suspended"] as const;

export default function AdminManagersPage() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [mgrName, setMgrName] = useState("");
  const [mgrEmail, setMgrEmail] = useState("");
  const [mgrPassword, setMgrPassword] = useState("");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const result = await adminListUsers(appliedSearch);
    setUsers(result);
    setError(result.length === 0);
  }, [appliedSearch]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await adminListUsers(appliedSearch);
      if (cancelled) return;
      setUsers(result);
      setError(result.length === 0);
    })();
    return () => {
      cancelled = true;
    };
  }, [appliedSearch]);

  async function handleCreateManager(event: React.FormEvent) {
    event.preventDefault();
    setCreating(true);
    const result = await adminCreateManager({
      name: mgrName.trim(),
      email: mgrEmail.trim(),
      password: mgrPassword,
    });
    setCreating(false);
    if (result.ok) {
      toast.success("Manager created (pending). Activate them below.");
      setMgrName("");
      setMgrEmail("");
      setMgrPassword("");
      void load();
    } else {
      toast.error(result.error ?? "Could not create this manager.");
    }
  }

  async function handleRoleChange(user: AdminUser, role: string) {
    setBusyId(user.id);
    const result = await adminUpdateUser(user.id, { role });
    setBusyId(null);
    if (result.ok) {
      toast.success(`${user.name} is now a ${role}`);
      void load();
    } else {
      toast.error(result.error ?? "Could not update this user.");
    }
  }

  async function handleStatusChange(user: AdminUser, status: string) {
    setBusyId(user.id);
    const result = await adminUpdateUser(user.id, { status });
    setBusyId(null);
    if (result.ok) {
      toast.success(`${user.name}: status is now ${status}`);
      void load();
    } else {
      toast.error(result.error ?? "Could not update this user.");
    }
  }

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">Admin</p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Managers & Users</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Only admins create manager accounts. New managers start as pending — activate them here
        when they are ready.
      </p>

      <form
        onSubmit={(e) => void handleCreateManager(e)}
        className="mt-8 rounded-3xl border border-ink/10 bg-white/70 p-6"
      >
        <h2 className="font-display text-xl text-ink">Create a manager account</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className={labelClass}>
            Full name *
            <input required value={mgrName} onChange={(e) => setMgrName(e.target.value)} className={inputClass} placeholder="Manager name" />
          </label>
          <label className={labelClass}>
            Email *
            <input required type="email" value={mgrEmail} onChange={(e) => setMgrEmail(e.target.value)} className={inputClass} placeholder="manager@example.com" />
          </label>
          <label className={labelClass}>
            Temporary password *
            <input
              required
              type="password"
              minLength={8}
              value={mgrPassword}
              onChange={(e) => setMgrPassword(e.target.value)}
              className={inputClass}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="mt-5 rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
        >
          {creating ? "Creating…" : "Create manager"}
        </button>
      </form>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedSearch(search.trim());
        }}
      >
        <label className="flex min-w-56 flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">Search users</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name or email…"
            className="rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-bronze"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-ink px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine"
        >
          Search
        </button>
      </form>

      <div className="mt-8">
        {users === null ? (
          <div className="space-y-4" aria-label="Loading users">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-3xl bg-ink/10" />
            ))}
          </div>
        ) : error && users.length === 0 ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="font-semibold text-red-800">Could not load users.</p>
            <p className="mt-1 text-sm text-red-700/80">Please refresh and try again.</p>
          </div>
        ) : users.length === 0 ? (
          <EmptyState title="No users found" message="No accounts match your search." />
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-ink/10 bg-white/70">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-[11px] tracking-[0.18em] text-ink/50 uppercase">
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Joined</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-ink/5 last:border-0">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{user.name}</p>
                      <p className="text-xs text-ink/55">{user.email}</p>
                    </td>
                    <td className="px-5 py-4 text-ink/70">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB") : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        aria-label={`Role for ${user.name}`}
                        value={user.role}
                        disabled={busyId === user.id}
                        onChange={(e) => void handleRoleChange(user, e.target.value)}
                        className="rounded-full border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold capitalize disabled:opacity-60"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        aria-label={`Status for ${user.name}`}
                        value={user.status}
                        disabled={busyId === user.id}
                        onChange={(e) => void handleStatusChange(user, e.target.value)}
                        className="rounded-full border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold capitalize disabled:opacity-60"
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
