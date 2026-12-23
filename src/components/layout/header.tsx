"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, LayoutDashboard, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Logo } from "@/components/brand/logo";
import { getSocialLinks } from "@/components/brand/social-icons";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { fetchMe } from "@/lib/admin-api";
import { signOut, useSession } from "@/lib/auth-client";
import { brandConfig, type BrandConfig } from "@/config/brand";
import { fadeUp, overlayPanel, staggerContainer } from "@/lib/motion-presets";
import { heroPoster } from "@/config/home-content";
import { cn } from "@/lib/utils";

interface HeaderProps {
  brand?: BrandConfig;
  pathname?: string;
}

function lockScroll(locked: boolean) {
  const lenis = window.__nibashLenis;
  if (locked) {
    lenis?.stop();
    document.body.style.overflow = "hidden";
  } else {
    lenis?.start();
    document.body.style.overflow = "";
  }
}

export function Header({ brand = brandConfig, pathname = "/" }: HeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { data: session } = useSession();
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountRole, setAccountRole] = useState("customer");
  const sessionUserId = session?.user?.id ?? "";

  useEffect(() => {
    if (!sessionUserId) return;
    let cancelled = false;
    (async () => {
      const me = await fetchMe();
      if (!cancelled && me?.role) setAccountRole(me.role);
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionUserId]);

  const dashboardHref =
    accountRole === "admin"
      ? "/dashboard/admin"
      : accountRole === "manager"
        ? "/dashboard/manager"
        : "/dashboard/customer";

  async function handleLogout() {
    setAccountOpen(false);
    await signOut();
    router.push("/");
  }
  const socials = getSocialLinks(brand);

  const lightTop = pathname === "/" && !scrolled;
  const logoTone = "light";

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (!menuOpen && !searchOpen) {
        if (y > 160 && y > lastY + 6) setHidden(true);
        else if (y < lastY - 4 || y <= 160) setHidden(false);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    lockScroll(menuOpen || searchOpen);
    return () => lockScroll(false);
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const params = new URLSearchParams();
      const set = (key: string, value: string) => {
        if (value && value !== "all") params.set(key, value);
      };
      set("q", String(data.get("q") ?? "").trim());
      set("category", String(data.get("category") ?? ""));
      set("status", String(data.get("status") ?? ""));
      set("location", String(data.get("location") ?? ""));
      set("size", String(data.get("size") ?? ""));
      setSearchOpen(false);
      router.push(`/properties${params.toString() ? `?${params.toString()}` : ""}`);
    },
    [router],
  );

  const menuGroups = [
    { title: "Quick Links", links: brand.menu.quickLinks },
    { title: "Properties", links: brand.menu.properties },
    { title: "Services", links: brand.menu.services },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.9,0.2,1)] will-change-transform",
          hidden && !menuOpen && !searchOpen && "-translate-y-full",
          lightTop
            ? "text-paper"
            : "border-b border-paper/10 bg-ink/90 text-paper backdrop-blur-xl",
        )}
      >
        <div className="mx-auto grid h-16 max-w-[1680px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 md:h-20 lg:px-12">
          <button
            type="button"
            onClick={() => { setHidden(false); setMenuOpen(true); }}
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="site-menu-overlay"
            className="group inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.3em] uppercase transition-colors hover:text-bronze"
          >
            <Menu className="h-5 w-5" aria-hidden />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <Link
            href="/"
            aria-label={`${brand.name} home`}
            className="justify-self-center whitespace-nowrap"
          >
            <Logo tone={logoTone} brand={brand} markClassName="h-8 w-8 md:h-9 md:w-9" />
          </Link>

          <div className="flex items-center justify-self-end gap-2 sm:gap-5">
            <button
              type="button"
              onClick={() => { setHidden(false); setSearchOpen(true); }}
              aria-expanded={searchOpen}
              className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.3em] uppercase transition-colors hover:text-bronze"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden />
              <span className="hidden lg:inline">Search</span>
            </button>
            {session?.user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  aria-label="Account menu"
                  className="inline-flex items-center gap-2 transition-colors hover:text-bronze"
                >
                  {session.user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.image}
                      alt=""
                      className="h-9 w-9 rounded-full border border-paper/30 object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-semibold text-paper">
                      {(session.user.name ?? "U").charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-28 truncate text-[11px] font-semibold tracking-[0.2em] uppercase lg:inline">
                    {session.user.name?.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </button>
                {accountOpen ? (
                  <>
                    <button
                      type="button"
                      aria-label="Close account menu"
                      className="fixed inset-0 z-10 cursor-default"
                      onClick={() => setAccountOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 z-20 mt-3 w-64 rounded-2xl border border-ink/15 bg-paper p-2 text-ink shadow-xl"
                    >
                      <div className="border-b border-ink/10 px-3 py-2.5">
                        <p className="truncate text-sm font-semibold">{session.user.name}</p>
                        <p className="truncate text-xs text-ink/55">{session.user.email}</p>
                      </div>
                      <Link
                        href={dashboardHref}
                        role="menuitem"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-ink/5"
                      >
                        <LayoutDashboard className="h-4 w-4 text-bronze" aria-hidden /> My Dashboard
                      </Link>
                      <Link
                        href="/profile"
                        role="menuitem"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-ink/5"
                      >
                        <UserRound className="h-4 w-4 text-bronze" aria-hidden /> My Profile
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleLogout()}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-ink/5"
                      >
                        <LogOut className="h-4 w-4 text-bronze" aria-hidden /> Logout
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden text-[11px] font-semibold tracking-[0.3em] uppercase underline-offset-4 transition-colors hover:text-bronze hover:underline lg:inline"
                >
                  Login
                </Link>
              </>
            )}
            <Link
              href="/contact"
              className={cn(
                "hidden items-center border px-5 py-2.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors md:inline-flex",
                "border-paper/45 hover:bg-paper hover:text-ink",
              )}
            >
              Contact Us
            </Link>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="site-menu-overlay"
            key="menu"
            variants={overlayPanel}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[80] overflow-y-auto bg-ink text-paper"
            role="dialog"
            aria-modal="true"
            aria-label={`${brand.name} menu`}
          >
            <div className="relative mx-auto flex min-h-full max-w-[1680px] flex-col px-5 sm:px-8 lg:px-12">
              <div className="flex h-16 items-center justify-between md:h-20">
                <Logo tone="light" brand={brand} />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.3em] uppercase transition-colors hover:text-bronze"
                >
                  Close <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid flex-1 gap-12 py-10 lg:grid-cols-12 lg:py-16"
              >
                <div className="flex flex-col justify-center lg:col-span-7">
                  <motion.nav variants={fadeUp} aria-label="Primary">
                    <ul className="space-y-1">
                      {menuGroups[0].links.map((link) => (
                        <motion.li key={`${link.href}-${link.label}`} variants={fadeUp}>
                          <Link
                            href={link.href}
                            onClick={() => setMenuOpen(false)}
                            className="block py-1 font-sans text-5xl font-light leading-[1.08] tracking-tight transition-all duration-300 hover:translate-x-2 hover:text-bronze sm:text-6xl lg:text-7xl"
                          >
                            {link.label}
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.nav>
                  <motion.div
                    variants={fadeUp}
                    className="mt-10 grid max-w-xl grid-cols-2 gap-10 border-t border-paper/15 pt-8"
                  >
                    {menuGroups.slice(1).map((group) => (
                      <nav key={group.title} aria-label={group.title}>
                        <p className="mb-4 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
                          {group.title}
                        </p>
                        <ul className="space-y-2.5">
                          {group.links.map((link) => (
                            <li key={`${group.title}-${link.href}-${link.label}`}>
                              <Link
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className="text-base text-paper/70 transition-colors hover:text-bronze"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </nav>
                    ))}
                  </motion.div>
                  <motion.div variants={fadeUp} className="mt-10 border-t border-paper/15 pt-8">
                    <p className="mb-4 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
                      Your account
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {session?.user ? (
                        <>
                          <Link
                            href={dashboardHref}
                            onClick={() => setMenuOpen(false)}
                            className="inline-flex items-center bg-paper px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-ink uppercase transition-colors hover:bg-bronze"
                          >
                            My Dashboard
                          </Link>
                          <Link
                            href="/profile"
                            onClick={() => setMenuOpen(false)}
                            className="inline-flex items-center border border-paper/40 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                          >
                            My Profile
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            href="/login"
                            onClick={() => setMenuOpen(false)}
                            className="inline-flex items-center border border-paper/40 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
                          >
                            Login
                          </Link>
                          <Link
                            href="/register"
                            onClick={() => setMenuOpen(false)}
                            className="inline-flex items-center bg-paper px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-ink uppercase transition-colors hover:bg-bronze"
                          >
                            Register
                          </Link>
                        </>
                      )}
                    </div>
                  </motion.div>
                </div>

                <motion.aside variants={fadeUp} className="lg:col-span-5">
                  <Link
                    href={brand.hero.featuredHref}
                    onClick={() => setMenuOpen(false)}
                    className="group relative block min-h-[320px] overflow-hidden bg-pine lg:h-full lg:min-h-[480px]"
                    aria-label={`${brand.hero.featuredLabel}: ${brand.hero.headline}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={heroPoster}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" aria-hidden="true" />
                    <span className="relative flex min-h-[320px] flex-col justify-end p-8 lg:min-h-[480px]">
                      <span className="mb-3 block text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
                        Featured
                      </span>
                      <span className="block max-w-sm font-display text-3xl font-light leading-snug lg:text-4xl">
                        {brand.hero.headline}
                      </span>
                      <span className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] uppercase">
                        {brand.hero.featuredLabel}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                </motion.aside>
              </motion.div>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="grid gap-8 border-t border-paper/15 py-8 md:grid-cols-3 md:items-end"
              >
                <div className="text-sm text-paper/70">
                  <p className="text-paper">{brand.address}</p>
                  <p className="mt-2">
                    <a href={brand.phoneHref} className="transition-colors hover:text-bronze">
                      {brand.phoneDisplay}
                    </a>{" "}
                    ·{" "}
                    <a href={`mailto:${brand.email}`} className="transition-colors hover:text-bronze">
                      {brand.email}
                    </a>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  {socials.map(({ key, label, href, Icon }) => (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${brand.name} on ${label}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper/25 transition-colors hover:border-bronze hover:text-bronze"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
                <NewsletterForm id="menu-newsletter-email" compact />
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen ? (
          <motion.div
            key="search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[90] overflow-y-auto bg-ink text-paper"
            role="dialog"
            aria-modal="true"
            aria-label="Search properties"
          >
            <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-5 py-16 sm:px-8">
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-paper/25 transition-colors hover:border-bronze hover:text-bronze sm:right-8 sm:top-8"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
              <p className="mb-3 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
                Search properties
              </p>
              <h2 className="font-display text-4xl font-light md:text-5xl">Find your next address</h2>
              <form onSubmit={submitSearch} className="mt-10 space-y-7">
                <label className="block">
                  <span className="sr-only">Search by project name</span>
                  <input
                    name="q"
                    type="search"
                    autoFocus
                    placeholder="Search by project name"
                    className="w-full border-b border-paper/35 bg-transparent py-3 text-lg text-paper placeholder:text-paper/40 focus:border-bronze focus:outline-none"
                  />
                </label>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      name: "category",
                      label: "Property type",
                      options: [
                        { value: "all", label: "All types" },
                        ...brand.menu.properties.map((item) => ({
                          value: item.href.split("/").pop() ?? "",
                          label: item.label,
                        })),
                      ],
                    },
                    {
                      name: "location",
                      label: "Location",
                      options: [
                        { value: "all", label: "All locations" },
                        { value: "Gulshan", label: "Gulshan" },
                        { value: "Banani", label: "Banani" },
                        { value: "Dhanmondi", label: "Dhanmondi" },
                        { value: "Uttara", label: "Uttara" },
                        { value: "Bashundhara", label: "Bashundhara" },
                      ],
                    },
                    {
                      name: "size",
                      label: "Unit size",
                      options: [
                        { value: "all", label: "All sizes" },
                        { value: "under-1200", label: "Under 1,200 sq ft" },
                        { value: "1200-2000", label: "1,200 – 2,000 sq ft" },
                        { value: "2000-3500", label: "2,000 – 3,500 sq ft" },
                        { value: "3500-plus", label: "3,500+ sq ft" },
                      ],
                    },
                    {
                      name: "status",
                      label: "Status",
                      options: [
                        { value: "all", label: "All" },
                        { value: "Upcoming", label: "Upcoming" },
                        { value: "Ongoing", label: "Ongoing" },
                        { value: "Handover-ready", label: "Handover-ready" },
                      ],
                    },
                  ].map((field) => (
                    <label key={field.name} className="block">
                      <span className="mb-2 block text-[10px] font-semibold tracking-[0.3em] text-paper/55 uppercase">
                        {field.label}
                      </span>
                      <select
                        name={field.name}
                        className="w-full border-b border-paper/35 bg-transparent py-2.5 text-sm text-paper focus:border-bronze focus:outline-none [&>option]:text-ink"
                        defaultValue="all"
                      >
                        {field.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-3 border border-paper/40 px-8 py-3.5 text-[11px] font-semibold tracking-[0.3em] uppercase transition-colors hover:border-bronze hover:bg-bronze hover:text-ink"
                >
                  Search properties
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </form>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

/** Reads the current pathname and passes it down (kept in its own component
 * so Cache Components prerendering can stream it behind Suspense). */
export function HeaderWithPathname({ brand = brandConfig }: HeaderProps) {
  const pathname = usePathname() ?? "/";
  return <Header brand={brand} pathname={pathname} />;
}
