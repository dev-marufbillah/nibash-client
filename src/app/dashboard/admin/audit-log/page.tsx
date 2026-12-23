"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/dashboard/booking-ui";
import { adminListAuditLog, type AuditEntry } from "@/lib/bookings-api";

export default function AdminAuditLogPage() {
  const [entries, setEntries] = useState<AuditEntry[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await adminListAuditLog();
      if (cancelled) return;
      setEntries(result);
      setError(result.length === 0);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">Admin</p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Audit Log</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Recent privileged actions across the platform — who changed what, and when.
      </p>

      <div className="mt-8">
        {entries === null ? (
          <div className="space-y-4" aria-label="Loading audit log">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-3xl bg-ink/10" />
            ))}
          </div>
        ) : error && entries.length === 0 ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="font-semibold text-red-800">Could not load the audit log.</p>
            <p className="mt-1 text-sm text-red-700/80">Please refresh and try again.</p>
          </div>
        ) : entries.length === 0 ? (
          <EmptyState title="No actions recorded yet" message="Privileged actions will appear here once they happen." />
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-ink/10 bg-white/70">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-[11px] tracking-[0.18em] text-ink/50 uppercase">
                  <th className="px-5 py-4 font-semibold">When</th>
                  <th className="px-5 py-4 font-semibold">Actor</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                  <th className="px-5 py-4 font-semibold">Target</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className="border-b border-ink/5 last:border-0">
                    <td className="px-5 py-4 text-ink/70">
                      {entry.createdAt ? new Date(entry.createdAt).toLocaleString("en-GB") : "—"}
                    </td>
                    <td className="px-5 py-4 text-ink/80">{entry.actorEmail || "System"}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-ink/8 px-3 py-1 font-mono text-xs text-ink">
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-ink/70">
                      {entry.targetType}: <span className="font-mono text-xs">{entry.targetId}</span>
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
