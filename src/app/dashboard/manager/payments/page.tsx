"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/dashboard/booking-ui";
import {
  formatBDT,
  listPayments,
  type Transaction,
} from "@/lib/bookings-api";

const STATUS_STYLES: Record<Transaction["status"], string> = {
  pending: "bg-sky-100 text-sky-800",
  paid: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-ink/10 text-ink/60",
};

function ManagerPaymentsList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") ?? "";
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await listPayments({ status: statusFilter || undefined, limit: 100 });
      if (cancelled) return;
      if (result) {
        setTransactions(result.transactions);
        setError(false);
      } else {
        setTransactions([]);
        setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const summary = useMemo(() => {
    const list = transactions ?? [];
    return {
      paidBDT: list.filter((t) => t.status === "paid").reduce((sum, t) => sum + t.amountBDT, 0),
      paidCount: list.filter((t) => t.status === "paid").length,
      pendingCount: list.filter((t) => t.status === "pending").length,
    };
  }, [transactions]);

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
        Property Manager
      </p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Payments & Revenue</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Reservation payments for visits to your properties, with the BDT amount and USD charged.
      </p>

      {transactions !== null && !error ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Revenue collected", value: formatBDT(summary.paidBDT) },
            { label: "Paid transactions", value: String(summary.paidCount) },
            { label: "Pending now", value: String(summary.pendingCount) },
          ].map((card) => (
            <div key={card.label} className="rounded-3xl border border-ink/10 bg-white/70 p-5">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-ink/50 uppercase">
                {card.label}
              </p>
              <p className="font-display mt-2 text-3xl text-ink">{card.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-8 flex items-center gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase">Status</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              const value = e.target.value;
              router.replace(value ? `${pathname}?status=${value}` : pathname);
            }}
            className="rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm"
          >
            <option value="">All payments</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </label>
      </div>

      <div className="mt-8">
        {error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="font-semibold text-red-800">Could not load payments.</p>
            <p className="mt-1 text-sm text-red-700/80">Please refresh and try again.</p>
          </div>
        ) : transactions === null ? (
          <div className="space-y-4" aria-label="Loading payments">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-3xl bg-ink/10" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No payments yet"
            message="When customers pay reservation amounts for your completed visits, they appear here."
            actionLabel="View visit requests"
            actionHref="/dashboard/manager/visits"
          />
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-ink/10 bg-white/70">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-[11px] tracking-[0.18em] text-ink/50 uppercase">
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Visit</th>
                  <th className="px-5 py-4 font-semibold">Amount (BDT)</th>
                  <th className="px-5 py-4 font-semibold">Charged (USD)</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-ink/5 last:border-0">
                    <td className="px-5 py-4 text-ink/70">
                      {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString("en-GB") : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/dashboard/manager/visits/${tx.bookingId}`}
                        className="font-medium text-ink underline-offset-4 hover:underline"
                      >
                        #{tx.bookingId.slice(-6).toUpperCase()}
                      </Link>
                      {tx.attempt > 1 ? (
                        <span className="block text-xs text-ink/45">Attempt {tx.attempt}</span>
                      ) : null}
                    </td>
                    <td className="px-5 py-4 font-semibold text-ink">{formatBDT(tx.amountBDT)}</td>
                    <td className="px-5 py-4 text-ink/70">${(tx.amountUSDCents / 100).toFixed(2)}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ${STATUS_STYLES[tx.status]}`}
                      >
                        {tx.status}
                      </span>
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

export default function ManagerPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-3xl bg-ink/10" />
          ))}
        </div>
      }
    >
      <ManagerPaymentsList />
    </Suspense>
  );
}
