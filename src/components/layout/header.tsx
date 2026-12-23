"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, Menu, MessageCircle, Phone, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { getSocialLinks } from "@/components/brand/social-icons";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { fetchMe } from "@/lib/admin-api";
import { signOut, useSession } from "@/lib/auth-client";
import { brandConfig, type BrandConfig } from "@/config/brand";
import { fadeUp, overlayPanel, staggerContainer } from "@/lib/motion-presets";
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
  const logoTone = lightTop ? "light" : "dark";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          lightTop ? "text-paper" : "text-ink",
          scrolled &&
            "border-b border-ink/10 bg-paper/90 text-ink shadow-[0_12px_40px_rgba(16,22,19,0.08)] backdrop-blur-xl dark:border-paper/10 dark:bg-background/90",
        )}
      >
        <div className="mx-auto grid h-16 max-w-[1680px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 md:h-20 lg:px-12">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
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

          <div className="flex items-center justify-self-end gap-2 sm:gap-4">
            <a
              href={brand.phoneHref}
              className="hidden items-center gap-2 text-xs font-semibold tracking-wide transition-colors hover:text-bronze 2xl:inline-flex"
            >
              <Phone className="h-4 w-4 text-bronze" aria-hidden />
              {brand.phoneDisplay}
            </a>
            <a
              href={brand.whatsappHref}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat on WhatsApp"
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-bronze hover:text-bronze",
                lightTop ? "border-paper/35" : "border-ink/20 dark:border-paper/25",
              )}
            >
              <MessageCircle className="h-[18px] w-[18px]" aria-hidden />
            </a>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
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
                      className="h-9 w-9 rounded-full border border-ink/20 object-cover"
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
                  className="hidden text-[11px] font-semibold tracking-[0.3em] uppercase underline-offset-4 transition-colors hover:text-bronze hover:underline xl:inline"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="hidden items-center border border-ink/30 px-4 py-2 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze xl:inline-flex"
                >
                  Register
                </Link>
              </>
            )}
            <a
              href="#newsletter"
              className="hidden text-[11px] font-semibold tracking-[0.3em] uppercase underline-offset-4 transition-colors hover:text-bronze hover:underline xl:inline"
            >
              Subscribe
            </a>
            <Link
              href="/contact"
              className={cn(
                "hidden items-center border px-5 py-2.5 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors md:inline-flex",
                lightTop
                  ? "border-paper/45 hover:bg-paper hover:text-ink"
                  : "border-ink/30 hover:bg-ink hover:text-paper dark:border-paper/30",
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
            <div className="pointer-events-none absolute inset-0 opacity-[0.07]">
              <LogoMark tone="light" className="absolute -right-24 top-1/4 h-[560px] w-[560px]" />
            </div>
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
                <div className="grid gap-12 sm:grid-cols-3 lg:col-span-7">
                  {menuGroups.map((group) => (
                    <motion.nav
                      key={group.title}
                      variants={fadeUp}
                      aria-label={group.title}
                    >
                      <p className="mb-6 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
                        {group.title}
                      </p>
                      <ul className="space-y-4">
                        {group.links.map((link) => (
                          <motion.li key={`${group.title}-${link.href}-${link.label}`} variants={fadeUp}>
                            <Link
                              href={link.href}
                              onClick={() => setMenuOpen(false)}
                              className="group inline-flex items-baseline gap-2 font-display text-2xl font-light leading-tight transition-colors hover:text-bronze lg:text-[28px]"
                            >
                              <span className="transition-transform duration-300 group-hover:translate-x-1">
                                {link.label}
                              </span>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 translate-y-0.5 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                                aria-hidden
                              />
                            </Link>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.nav>
                  ))}
                </div>

                <motion.aside variants={fadeUp} className="lg:col-span-5">
                  <Link
                    href={brand.hero.featuredHref}
                    onClick={() => setMenuOpen(false)}
                    className="group relative block min-h-[320px] overflow-hidden border border-paper/15 bg-pine p-8 lg:min-h-[420px]"
                  >
                    <div
                      className="absolute inset-0 opacity-60"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 25% 20%, rgba(176,141,87,0.45), transparent 42%), linear-gradient(160deg, #1d3d31 0%, #101613 70%)",
                      }}
                    />
                    <LogoMark
                      tone="light"
                      className="absolute -bottom-10 -right-8 h-64 w-64 opacity-25 transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="relative flex h-full flex-col justify-end">
                      <p className="mb-3 text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
                        Featured
                      </p>
                      <p className="max-w-sm font-display text-3xl font-light leading-snug lg:text-4xl">
                        {brand.hero.headline}
                      </p>
                      <span className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] uppercase">
                        {brand.hero.featuredLabel}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                      </span>
                    </div>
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
