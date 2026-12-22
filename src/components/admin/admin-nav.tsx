"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/properties", label: "Properties" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/site-content", label: "Site Content" },
  { href: "/admin/requests", label: "Requests" },
] as const;

function AdminNavInner() {
  const pathname = usePathname() ?? "/admin";

  return (
    <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
      {LINKS.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "border px-4 py-2 text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors",
              active
                ? "border-ink bg-ink text-paper"
                : "border-ink/25 hover:border-bronze hover:text-bronze",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminNav() {
  return (
    <Suspense
      fallback={
        <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="border border-ink/25 px-4 py-2 text-[11px] font-semibold tracking-[0.24em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      }
    >
      <AdminNavInner />
    </Suspense>
  );
}
