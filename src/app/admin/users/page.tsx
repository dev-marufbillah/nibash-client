"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { adminFetch } from "@/lib/admin-api";
import { useSession } from "@/lib/auth-client";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt?: string | null;
}

const selectClass =
  "border border-ink/20 bg-transparent px-2 py-1.5 text-sm outline-none transition-colors focus:border-bronze";

function UsersContent() {
  const { data: session } = useSession();
  const ownEmail = (session?.user as { email?: string } | undefined)?.email;
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [edits, setEdits] = useState<Record<string, { role: string; status: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const query = search ? `?limit=100&search=${encodeURIComponent(search)}` : "?limit=100";
      const result = await adminFetch<{ users: AdminUser[] }>(`/admin/users${query}`);
      if (cancelled) return;
      if (!result.ok || !result.data) {
        setError("Could not load users. Please try again.");
      } else {
        const list = result.data.users ?? [];
        setUsers(list);
        setEdits(Object.fromEntries(list.map((user) => [user.id, { role: user.role, status: user.status }])));
      }
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [search]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
  }

  async function handleSave(user: AdminUser) {
    const edit = edits[user.id];
    if (!edit) return;
    setSavingId(user.id);
    setSavedId(null);
    setError("");
    const result = await adminFetch(`/admin/users/${encodeURIComponent(user.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ role: edit.role, status: edit.status }),
    });
    setSavingId(null);
    if (!result.ok) {
      const data = (result.data ?? {}) as { error?: string };
      setError(data.error ?? "Could not update this user. (You cannot change your own role or status.)");
      return;
    }
    setUsers((current) =>
      current.map((item) => (item.id === user.id ? { ...item, role: edit.role, status: edit.status } : item)),
    );
    setSavedId(user.id);
  }

  return (
    <div>
      <h2 className="font-display text-2xl tracking-[0.06em] uppercase">Users</h2>
      <p className="mt-2 text-sm text-ink/60" role="status">
        {loading ? "Loading…" : `${users.length} user${users.length === 1 ? "" : "s"} shown`}
      </p>

      <form onSubmit={handleSearch} className="mt-6 flex max-w-md gap-2">
        <label htmlFor="admin-user-search" className="sr-only">Search users</label>
        <input
          id="admin-user-search"
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by name or email"
          className="w-full border border-ink/20 bg-transparent px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-bronze"
        />
        <button
          type="submit"
          className="shrink-0 border border-ink/25 px-4 py-2.5 text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors hover:border-bronze hover:text-bronze"
        >
          Search
        </button>
      </form>

      {error ? (
        <p role="alert" className="mt-6 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
      ) : null}

      {loading ? (
        <p className="mt-10 text-sm text-ink/60" role="status">Loading users…</p>
      ) : users.length === 0 ? (
        <p className="mt-10 border border-ink/10 px-6 py-10 text-center text-sm text-ink/60">No users found.</p>
      ) : (
        <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
          {users.map((user) => {
            const edit = edits[user.id] ?? { role: user.role, status: user.status };
            const isOwn = ownEmail !== undefined && user.email === ownEmail;
            return (
              <li key={user.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {user.name} {isOwn ? <span className="text-bronze">(you)</span> : null}
                  </p>
                  <p className="text-sm text-ink/60">{user.email}</p>
                  {user.createdAt ? (
                    <p className="text-xs text-ink/45">
                      Joined {new Date(user.createdAt).toLocaleDateString("en-GB")}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <label className="sr-only" htmlFor={`role-${user.id}`}>Role for {user.email}</label>
                  <select
                    id={`role-${user.id}`}
                    disabled={isOwn}
                    value={edit.role}
                    onChange={(event) =>
                      setEdits((current) => ({ ...current, [user.id]: { ...edit, role: event.target.value } }))
                    }
                    className={selectClass}
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                  <label className="sr-only" htmlFor={`status-${user.id}`}>Status for {user.email}</label>
                  <select
                    id={`status-${user.id}`}
                    disabled={isOwn}
                    value={edit.status}
                    onChange={(event) =>
                      setEdits((current) => ({ ...current, [user.id]: { ...edit, status: event.target.value } }))
                    }
                    className={selectClass}
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                  <button
                    type="button"
                    disabled={isOwn || savingId === user.id}
                    onClick={() => void handleSave(user)}
                    className="border border-ink/25 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze disabled:opacity-50"
                  >
                    {savingId === user.id ? "Saving…" : savedId === user.id ? "Saved" : "Save"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <AdminGuard>
      <UsersContent />
    </AdminGuard>
  );
}
