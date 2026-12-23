"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import { formatBDT, getAnalytics, type Analytics } from "@/lib/bookings-api";
import { AdminCharts } from "@/components/dashboard/admin-charts";

interface AdminStats {
  users?: { total: number; customers: number; suspended: number };
  properties?: { total: number; published: number };
  requests?: { total: number; new: number };
}

const SECTION_CARDS = [
  { href: "/dashboard/admin/bookings", title: "Bookings", text: "All site visits with filters and issue reports." },
  { href: "/dashboard/admin/properties", title: "Properties", text: "Every listing, published or draft." },
  { href: "/dashboard/admin/categories", title: "Categories", text: "Property types used across the catalogue." },
  { href: "/dashboard/admin/managers", title: "Managers & Users", text: "Create manager accounts and manage roles." },
  { href: "/dashboard/admin/transactions", title: "Transactions", text: "Payments, revenue and refunds." },
  { href: "/dashboard/admin/audit-log", title: "Audit Log", text: "Who changed what, and when." },
  { href: "/admin/site-content", title: "Site Content", text: "Hero, contact info and page texts." },
  { href: "/admin/requests", title: "Requests Inbox", text: "Contact and visit messages from visitors." },
];

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [statsResult, analyticsResult] = await Promise.all([
        adminFetch<AdminStats>("/admin/stats"),
        getAnalytics(),
      ]);
      if (cancelled) return;
      if (statsResult.ok) setStats(statsResult.data);
      if (analyticsResult) setAnalytics(analyticsResult);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    { label: "Total users", value: stats ? String(stats.users?.total ?? 0) : "—" },
    { label: "Customers", value: stats ? String(stats.users?.customers ?? 0) : "—" },
    { label: "Published properties", value: stats ? String(stats.properties?.published ?? 0) : "—" },
    { label: "Total bookings", value: analytics ? String(analytics.totals.bookings) : "—" },
    { label: "Total managers", value: analytics ? String(analytics.totals.managers ?? 0) : "—" },
    { label: "Completed visits", value: analytics ? String(analytics.totals.completedBookings ?? 0) : "—" },
    {
      label: "Revenue collected",
      value: analytics ? formatBDT(analytics.totals.revenueBDT) : "—",
    },
    {
      label: "Awaiting payment",
      value: analytics ? `${analytics.awaitingPayment.count} (${formatBDT(analytics.awaitingPayment.totalBDT)})` : "—",
    },
  ];

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">Admin</p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Platform Overview</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Users, properties, bookings and money — the whole platform from one place.
      </p>

      {loading ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-3xl bg-ink/10" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <div key={card.label} className="rounded-3xl border border-ink/10 bg-white/70 p-5">
                <p className="text-[11px] font-semibold tracking-[0.22em] text-ink/50 uppercase">
                  {card.label}
                </p>
                <p className="font-display mt-2 text-3xl text-ink">{card.value}</p>
              </div>
            ))}
          </div>

          <h2 className="font-display mt-12 text-2xl text-ink">Platform analytics</h2>
          <p className="mt-2 max-w-xl text-sm text-ink/60">
            Live aggregations from bookings and payments — revenue, status mix, popular
            properties and manager activity.
          </p>
          <div className="mt-6">
            {analytics ? (
              <AdminCharts analytics={analytics} />
            ) : (
              <p className="rounded-3xl border border-dashed border-ink/20 bg-white/60 px-6 py-10 text-center text-sm text-ink/60">
                Analytics are unavailable right now. Please refresh the page.
              </p>
            )}
          </div>

          {analytics && analytics.awaitingPayment.bookings.length > 0 ? (
            <section className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
              <h3 className="font-display text-xl text-ink">Completed visits awaiting payment</h3>
              <p className="mt-1 text-sm text-ink/60">
                These customers finished their visits but have not paid the reservation amount
                yet — {analytics.awaitingPayment.count} booking(s) totalling{" "}
                {formatBDT(analytics.awaitingPayment.totalBDT)}.
              </p>
              <ul className="mt-4 space-y-2.5">
                {analytics.awaitingPayment.bookings.slice(0, 5).map((booking) => (
                  <li key={booking.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/70 px-4 py-3 text-sm">
                    <Link
                      href={`/dashboard/admin/bookings/${booking.id}`}
                      className="font-semibold text-ink underline-offset-4 hover:underline"
                    >
                      {booking.propertyName}
                    </Link>
                    <span className="text-ink/60">
                      {booking.customerName} · {formatBDT(booking.reservationAmountBDT)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <h2 className="font-display mt-12 text-2xl text-ink">Manage</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {SECTION_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-3xl border border-ink/10 bg-white/70 p-5 transition-colors hover:border-bronze/60"
              >
                <p className="font-display text-xl text-ink group-hover:underline">{card.title}</p>
                <p className="mt-1 text-sm text-ink/60">{card.text}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
