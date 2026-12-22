"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminGuard } from "@/components/admin/admin-guard";
import { adminFetch } from "@/lib/admin-api";

interface AdminStats {
  users: { total: number; admins: number; customers: number; suspended: number };
  properties: {
    total: number;
    published: number;
    featured: number;
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
  };
  requests: { total: number; new: number };
  integrations: { google: boolean; stripe: boolean; gemini: boolean };
  recentUsers: Array<{ id: string; name: string; email: string; role: string; status: string }>;
  recentProperties: Array<{
    id: string;
    slug: string;
    name: string;
    categoryLabel: string;
    city: string;
    status: string;
    published: boolean;
  }>;
}

function StatCard({ label, value, href }: { label: string; value: number; href?: string }) {
  const inner = (
    <>
      <p className="font-display text-4xl font-light">{value}</p>
      <p className="mt-2 text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase">{label}</p>
    </>
  );
  return href ? (
    <Link href={href} className="block border border-ink/10 px-6 py-6 transition-colors hover:border-bronze">
      {inner}
    </Link>
  ) : (
    <div className="border border-ink/10 px-6 py-6">{inner}</div>
  );
}

function CountList({ title, counts }: { title: string; counts: Record<string, number> }) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return (
    <div className="border border-ink/10 px-6 py-6">
      <h2 className="font-display text-xl tracking-[0.06em] uppercase">{title}</h2>
      {entries.length === 0 ? (
        <p className="mt-4 text-sm text-ink/55">No data yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10">
          {entries.map(([key, count]) => (
            <li key={key} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="text-sm text-ink/75 capitalize">{key}</span>
              <span className="font-display text-lg">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IntegrationRow({ name, configured, note }: { name: string; configured: boolean; note: string }) {
  return (
    <li className="flex items-baseline justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-ink/55">{note}</p>
      </div>
      <span
        className={
          configured
            ? "bg-pine px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-paper uppercase"
            : "border border-ink/25 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-ink/60 uppercase"
        }
      >
        {configured ? "Configured" : "Not set"}
      </span>
    </li>
  );
}

function OverviewContent() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const result = await adminFetch<AdminStats>("/admin/stats");
      if (cancelled) return;
      if (!result.ok || !result.data) {
        setError("Could not load dashboard statistics. Please try again.");
        return;
      }
      setStats(result.data);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
        {error}
      </p>
    );
  }

  if (!stats) {
    return (
      <p className="text-sm text-ink/60" role="status">
        Loading statistics…
      </p>
    );
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered users" value={stats.users.total} href="/admin/users" />
        <StatCard label="Published properties" value={stats.properties.published} href="/admin/properties" />
        <StatCard label="New requests" value={stats.requests.new} href="/admin/requests" />
        <StatCard label="Featured properties" value={stats.properties.featured} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <CountList title="Properties by category" counts={stats.properties.byCategory} />
        <CountList title="Properties by status" counts={stats.properties.byStatus} />
        <div className="border border-ink/10 px-6 py-6">
          <h2 className="font-display text-xl tracking-[0.06em] uppercase">Integrations</h2>
          <ul className="mt-3 divide-y divide-ink/10">
            <IntegrationRow name="Google sign-in" configured={stats.integrations.google} note="OAuth client in server env" />
            <IntegrationRow name="Stripe payments" configured={stats.integrations.stripe} note="Needs Stripe test secret key" />
            <IntegrationRow name="Gemini assistant" configured={stats.integrations.gemini} note="Needs Gemini API key" />
          </ul>
          <p className="mt-4 text-sm text-ink/60">
            Users: {stats.users.customers} customers · {stats.users.admins} admins · {stats.users.suspended} suspended
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-ink/10 px-6 py-6">
          <h2 className="font-display text-xl tracking-[0.06em] uppercase">Recent users</h2>
          {stats.recentUsers.length === 0 ? (
            <p className="mt-4 text-sm text-ink/55">No users yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/10">
              {stats.recentUsers.map((user) => (
                <li key={user.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="text-sm">
                    <span className="font-medium">{user.name}</span>{" "}
                    <span className="text-ink/55">· {user.email}</span>
                  </span>
                  <span className="shrink-0 text-xs tracking-[0.14em] text-bronze uppercase">{user.role}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border border-ink/10 px-6 py-6">
          <h2 className="font-display text-xl tracking-[0.06em] uppercase">Recent properties</h2>
          {stats.recentProperties.length === 0 ? (
            <p className="mt-4 text-sm text-ink/55">No properties yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/10">
              {stats.recentProperties.map((property) => (
                <li key={property.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="text-sm">
                    <span className="font-medium">{property.name}</span>{" "}
                    <span className="text-ink/55">· {property.categoryLabel}, {property.city}</span>
                  </span>
                  <span className="shrink-0 text-xs tracking-[0.14em] text-bronze uppercase">
                    {property.published ? property.status : "Draft"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <AdminGuard>
      <OverviewContent />
    </AdminGuard>
  );
}
