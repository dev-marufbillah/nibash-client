"use client";

import { useEffect, useState } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { adminFetch } from "@/lib/admin-api";

interface AdminRequest {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  propertyId: string;
  propertyName: string;
  preferredDate: string;
  status: string;
  createdAt: string | null;
}

interface AdminNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  requestId: string;
  read: boolean;
  createdAt: string | null;
}

const REQUEST_STATUSES = ["new", "contacted", "closed"] as const;
const selectClass =
  "border border-ink/20 bg-transparent px-2 py-1.5 text-sm outline-none transition-colors focus:border-bronze";

function RequestsContent() {
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusEdits, setStatusEdits] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [requestsResult, notificationsResult] = await Promise.all([
        adminFetch<{ requests: AdminRequest[] }>("/admin/requests?limit=100"),
        adminFetch<{ notifications: AdminNotification[]; unread: number }>("/admin/notifications"),
      ]);
      if (cancelled) return;
      if (!requestsResult.ok || !requestsResult.data) {
        setError("Could not load requests. Please try again.");
      } else {
        setRequests(requestsResult.data.requests ?? []);
        setStatusEdits(
          Object.fromEntries((requestsResult.data.requests ?? []).map((r) => [r.id, r.status])),
        );
      }
      if (notificationsResult.ok && notificationsResult.data) {
        setNotifications(notificationsResult.data.notifications ?? []);
        setUnread(notificationsResult.data.unread ?? 0);
      }
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSaveStatus(request: AdminRequest) {
    const status = statusEdits[request.id] ?? request.status;
    setSavingId(request.id);
    setError("");
    const result = await adminFetch(`/admin/requests/${encodeURIComponent(request.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setSavingId(null);
    if (!result.ok) {
      setError("Could not update this request. Please try again.");
      return;
    }
    setRequests((current) =>
      current.map((item) => (item.id === request.id ? { ...item, status } : item)),
    );
  }

  async function markRead(notification: AdminNotification) {
    const result = await adminFetch(`/admin/notifications/${encodeURIComponent(notification.id)}/read`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    if (!result.ok) return;
    setNotifications((current) =>
      current.map((item) => (item.id === notification.id ? { ...item, read: true } : item)),
    );
    setUnread((count) => Math.max(0, count - 1));
  }

  async function markAllRead() {
    const result = await adminFetch("/admin/notifications/read-all", { method: "POST", body: JSON.stringify({}) });
    if (!result.ok) return;
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
    setUnread(0);
  }

  if (loading) {
    return (
      <p className="text-sm text-ink/60" role="status">
        Loading requests…
      </p>
    );
  }

  return (
    <div className="space-y-12">
      {error ? (
        <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
      ) : null}

      <section aria-labelledby="admin-requests-heading">
        <h2 id="admin-requests-heading" className="font-display text-2xl tracking-[0.06em] uppercase">
          Requests inbox
        </h2>
        <p className="mt-2 text-sm text-ink/60" role="status">
          {requests.length} request{requests.length === 1 ? "" : "s"} ·{" "}
          {requests.filter((r) => r.status === "new").length} new
        </p>

        {requests.length === 0 ? (
          <p className="mt-8 border border-ink/10 px-6 py-10 text-center text-sm text-ink/60">
            No requests yet. Contact and visit forms will appear here.
          </p>
        ) : (
          <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {requests.map((request) => (
              <li key={request.id} className="py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 max-w-2xl">
                    <p className="text-sm">
                      <span className="font-semibold tracking-[0.14em] text-bronze uppercase">{request.type}</span>
                      {" · "}
                      <span className="font-medium">{request.name}</span>
                      <span className="text-ink/60"> · {request.email}</span>
                      {request.phone ? <span className="text-ink/60"> · {request.phone}</span> : null}
                    </p>
                    {request.propertyName ? (
                      <p className="mt-1 text-sm text-ink/70">About: {request.propertyName}</p>
                    ) : null}
                    {request.preferredDate ? (
                      <p className="mt-1 text-sm text-ink/60">Preferred date: {request.preferredDate}</p>
                    ) : null}
                    <p className="mt-2 text-sm leading-relaxed text-ink/75">{request.message}</p>
                    <p className="mt-2 text-xs text-ink/45">
                      {request.createdAt ? new Date(request.createdAt).toLocaleString("en-GB") : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <label className="sr-only" htmlFor={`req-status-${request.id}`}>
                      Status for request from {request.name}
                    </label>
                    <select
                      id={`req-status-${request.id}`}
                      value={statusEdits[request.id] ?? request.status}
                      onChange={(event) =>
                        setStatusEdits((current) => ({ ...current, [request.id]: event.target.value }))
                      }
                      className={selectClass}
                    >
                      {REQUEST_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={savingId === request.id}
                      onClick={() => void handleSaveStatus(request)}
                      className="border border-ink/25 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze disabled:opacity-60"
                    >
                      {savingId === request.id ? "Saving…" : "Save"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="admin-notifications-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="admin-notifications-heading" className="font-display text-2xl tracking-[0.06em] uppercase">
              Notifications
            </h2>
            <p className="mt-2 text-sm text-ink/60" role="status">
              {unread} unread
            </p>
          </div>
          {unread > 0 ? (
            <button
              type="button"
              onClick={() => void markAllRead()}
              className="border border-ink/25 px-4 py-2 text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              Mark all read
            </button>
          ) : null}
        </div>

        {notifications.length === 0 ? (
          <p className="mt-8 border border-ink/10 px-6 py-10 text-center text-sm text-ink/60">
            No notifications yet.
          </p>
        ) : (
          <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {notifications.map((notification) => (
              <li key={notification.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                <div className="min-w-0 max-w-2xl">
                  <p className="text-sm font-medium">
                    {notification.title}
                    {!notification.read ? (
                      <span className="ml-2 bg-bronze px-2 py-0.5 text-[10px] font-semibold tracking-[0.18em] text-white uppercase">
                        New
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/70">{notification.message}</p>
                  <p className="mt-1 text-xs text-ink/45">
                    {notification.createdAt ? new Date(notification.createdAt).toLocaleString("en-GB") : ""}
                  </p>
                </div>
                {!notification.read ? (
                  <button
                    type="button"
                    onClick={() => void markRead(notification)}
                    className="shrink-0 border border-ink/25 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                  >
                    Mark read
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminRequestsPage() {
  return (
    <AdminGuard>
      <RequestsContent />
    </AdminGuard>
  );
}
