"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Analytics } from "@/lib/bookings-api";

const PINES = ["#15352b", "#b08d57", "#2c5f4f", "#c9a468", "#77613f", "#101613", "#8a7a5c", "#3d7a68"];

function ChartCard({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-white/70 p-5 sm:p-6">
      <h3 className="font-display text-xl text-ink">{title}</h3>
      <p className="mt-1 text-sm text-ink/55">{hint}</p>
      <div className="mt-4 h-64">{children}</div>
    </section>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-2xl bg-ink/[0.03] px-4 text-center text-sm text-ink/55">
      {message}
    </div>
  );
}

export function AdminCharts({ analytics }: { analytics: Analytics }) {
  const monthly = analytics.monthlyRevenue;
  const statuses = analytics.bookingStatusDistribution;
  const popular = analytics.popularProperties;
  const perManager = analytics.bookingsPerManager;

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <ChartCard title="Monthly revenue" hint="Paid reservation amounts (BDT) by month.">
        {monthly.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#10161322" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#10161388" />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="#10161388"
                tickFormatter={(value: number) =>
                  value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
                }
              />
              <Tooltip
                formatter={(value) => [`BDT ${Number(value ?? 0).toLocaleString("en-US")}`, "Revenue"]}
              />
              <Bar dataKey="revenueBDT" fill="#15352b" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="No paid transactions yet. Monthly revenue will appear here." />
        )}
      </ChartCard>

      <ChartCard title="Booking status distribution" hint="Where every site visit currently stands.">
        {statuses.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statuses}
                dataKey="count"
                nameKey="status"
                innerRadius={52}
                outerRadius={88}
                paddingAngle={2}
              >
                {statuses.map((entry, index) => (
                  <Cell key={entry.status} fill={PINES[index % PINES.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [`${Number(value ?? 0)}`, String(name)]} />
              <Legend formatter={(value: string) => value.replace("_", " ")} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="No bookings yet. The status mix will appear here." />
        )}
      </ChartCard>

      <ChartCard title="Popular properties" hint="Most-booked properties on the platform.">
        {popular.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={popular} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#10161322" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} stroke="#10161388" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="propertyName"
                width={130}
                tick={{ fontSize: 12 }}
                stroke="#10161388"
              />
              <Tooltip formatter={(value) => [`${Number(value ?? 0)} bookings`, "Total"]} />
              <Bar dataKey="bookings" fill="#b08d57" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="No bookings yet. Popular properties will appear here." />
        )}
      </ChartCard>

      <ChartCard title="Bookings per manager" hint="Visit requests handled by each property manager.">
        {perManager.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={perManager} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#10161322" vertical={false} />
              <XAxis dataKey="managerName" tick={{ fontSize: 12 }} stroke="#10161388" interval={0} angle={-18} textAnchor="end" height={52} />
              <YAxis tick={{ fontSize: 12 }} stroke="#10161388" allowDecimals={false} />
              <Tooltip
                formatter={(value, name) => [
                  `${Number(value ?? 0)}`,
                  String(name) === "count" ? "Bookings" : "Completed",
                ]}
              />
              <Legend />
              <Bar dataKey="count" name="Bookings" fill="#15352b" radius={[8, 8, 0, 0]} />
              <Bar dataKey="completed" name="Completed" fill="#b08d57" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="No bookings yet. Manager activity will appear here." />
        )}
      </ChartCard>
    </div>
  );
}
