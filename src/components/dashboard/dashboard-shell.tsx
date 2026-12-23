"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { fetchMe, type MeUser } from "@/lib/admin-api";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "@/lib/bookings-api";
import { useSession } from "@/lib/auth-client";

type Section = "customer" | "manager" | "admin";

const SECTION_LINKS: Record<Section, Array<{ href: string; label: string; hint: string }>> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", hint: "Your visits at a glance" },
    { href: "/dashboard/customer/bookings", label: "My Bookings", hint: "Visits, status and payments" },
    { href: "/dashboard/customer/payments", label: "Payments", hint: "Payment history and receipts" },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", hint: "Saved properties" },
    { href: "/dashboard/customer/compare", label: "Compare", hint: "Side-by-side comparison" },
    { href: "/dashboard/customer/profile", label: "Profile", hint: "Your account details" },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", hint: "Visits and revenue today" },
    { href: "/dashboard/manager/visits", label: "Visit Requests", hint: "Accept, prepare, complete" },
    { href: "/dashboard/manager/properties", label: "My Properties", hint: "Listings you manage" },
    { href: "/dashboard/manager/payments", label: "Payments", hint: "Revenue from your properties" },
    { href: "/dashboard/manager/profile", label: "Profile", hint: "Your account details" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", hint: "Platform analytics" },
    { href: "/dashboard/admin/bookings", label: "Bookings", hint: "All site visits" },
    { href: "/dashboard/admin/properties", label: "Properties", hint: "All listings" },
    { href: "/dashboard/admin/categories", label: "Categories", hint: "Manage property types" },
    { href: "/dashboard/admin/managers", label: "Managers & Users", hint: "Accounts and roles" },
    { href: "/dashboard/admin/transactions", label: "Transactions", hint: "Payments and refunds" },
    { href: "/dashboard/admin/audit-log", label: "Audit Log", hint: "Privileged actions" },
  ],
};

function sectionFromPath(pathname: string): Section {
  if (pathname.startsWith("/dashboard/manager")) return "manager";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  return "customer";
}

function canAccess(role: string, section: Section): boolean {
  if (role === "admin") return true;
  return role === section;
}

function ShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState<MeUser | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const section = sectionFromPath(pathname ?? "/dashboard/customer");
  const role = me?.role ?? "";
  const allowed = !role || canAccess(role, section);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!session?.user) {
        setLoadingMe(false);
        return;
      }
      const profile = await fetchMe();
      if (!cancelled) {
        setMe(profile);
        setLoadingMe(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  useEffect(() => {
    if (!me) return;
    let cancelled = false;
    (async () => {
      const items = await listNotifications();
      if (!cancelled) setNotifications(items);
    })();
    return () => {
      cancelled = true;
    };
  }, [me]);

  const unread = notifications.filter((n) => !n.read).length;

  async function handleNotificationClick(notification: AppNotification) {
    if (!notification.read) {
      await markNotificationRead(notification.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)),
      );
    }
    setShowNotifications(false);
    if (notification.bookingId) {
      const base =
        role === "manager"
          ? "/dashboard/manager/visits"
          : role === "admin"
            ? "/dashboard/admin/bookings"
            : "/dashboard/customer/bookings";
      router.push(`${base}/${notification.bookingId}`);
    }
  }

  async function handleReadAll() {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  }

  if (isPending || (session?.user && loadingMe)) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-28 md:pt-32">
        <div className="h-8 w-56 animate-pulse rounded bg-ink/10" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-ink/10" />
          ))}
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="mx-auto w-full max-w-xl px-5 pb-20 pt-32 text-center md:pt-36">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Nibash Estates Dashboard
        </p>
        <h1 className="font-display mt-4 text-3xl text-ink">Please sign in to continue</h1>
        <p className="mt-3 text-sm text-ink/65">
          Your bookings, visits and payments live in your personal dashboard.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
          >
            Login
          </Link>
          <Link
            href="/"
            className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (me && !allowed) {
    return (
      <div className="mx-auto w-full max-w-xl px-5 pb-20 pt-32 text-center md:pt-36">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">
          Access restricted
        </p>
        <h1 className="font-display mt-4 text-3xl text-ink">This dashboard is not for your role</h1>
        <p className="mt-3 text-sm text-ink/65">
          You are signed in as a {role}. Please open your own dashboard instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`/dashboard/${role === "manager" ? "manager" : role === "admin" ? "admin" : "customer"}`}
            className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine"
          >
            Open my dashboard
          </Link>
          <Link
            href="/"
            className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            Back to Home
          </Link>
          <Link
            href="/unauthorized"
            className="rounded-full border border-ink/25 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
          >
            About account access
          </Link>
        </div>
      </div>
    );
  }

  const links = SECTION_LINKS[section];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pb-10 pt-24 md:pt-28 lg:flex-row">
      <aside className="w-full shrink-0 lg:w-72">
        <div className="rounded-3xl border border-ink/10 bg-white/70 p-5">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-bronze uppercase">
            {section === "admin" ? "Admin" : section === "manager" ? "Property Manager" : "Customer"}{" "}
            Dashboard
          </p>
          <p className="font-display mt-2 text-xl text-ink">{me?.name ?? session.user.name}</p>
          <p className="text-xs text-ink/55">{me?.email ?? session.user.email}</p>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-expanded={mobileNavOpen}
            className="mt-5 w-full rounded-full border border-ink/20 px-4 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase lg:hidden"
          >
            {mobileNavOpen ? "Close menu" : "Open menu"}
          </button>

          <nav aria-label={`${section} dashboard`} className={`${mobileNavOpen ? "mt-4 block" : "mt-4 hidden"} lg:mt-6 lg:block`}>
            <ul className="space-y-1.5">
              {links.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== `/dashboard/${section}` && pathname?.startsWith(`${link.href}/`));
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-2xl px-4 py-3 transition-colors ${
                        active ? "bg-ink text-paper" : "text-ink hover:bg-ink/5"
                      }`}
                    >
                      <span className="block text-sm font-semibold">{link.label}</span>
                      <span className={`mt-0.5 block text-[11px] ${active ? "text-paper/70" : "text-ink/50"}`}>
                        {link.hint}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative mt-6 border-t border-ink/10 pt-5">
            <button
              type="button"
              onClick={() => setShowNotifications((v) => !v)}
              aria-expanded={showNotifications}
              className="flex w-full items-center justify-between rounded-full border border-ink/20 px-4 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              <span>Notifications</span>
              {unread > 0 ? (
                <span className="rounded-full bg-bronze px-2 py-0.5 text-[10px] font-bold text-white">
                  {unread} new
                </span>
              ) : (
                <span className="text-ink/45">None new</span>
              )}
            </button>
            {showNotifications ? (
              <div className="absolute right-0 left-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-ink/10 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase">Updates</p>
                  {unread > 0 ? (
                    <button
                      type="button"
                      onClick={() => void handleReadAll()}
                      className="text-[11px] font-semibold text-bronze underline-offset-2 hover:underline"
                    >
                      Mark all read
                    </button>
                  ) : null}
                </div>
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-sm text-ink/55">No notifications yet.</p>
                ) : (
                  <ul className="divide-y divide-ink/5">
                    {notifications.slice(0, 20).map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => void handleNotificationClick(n)}
                          className="block w-full px-4 py-3 text-left transition-colors hover:bg-ink/5"
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-ink">{n.title}</span>
                            {!n.read ? <span className="h-2 w-2 rounded-full bg-bronze" aria-label="Unread" /> : null}
                          </span>
                          <span className="mt-1 line-clamp-2 block text-xs text-ink/60">{n.message}</span>
                          {n.createdAt ? (
                            <span className="mt-1 block text-[11px] text-ink/40">
                              {new Date(n.createdAt).toLocaleString("en-GB")}
                            </span>
                          ) : null}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-28 md:pt-32">
          <div className="h-8 w-56 animate-pulse rounded bg-ink/10" />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-ink/10" />
            ))}
          </div>
        </div>
      }
    >
      <ShellInner>{children}</ShellInner>
    </Suspense>
  );
}
