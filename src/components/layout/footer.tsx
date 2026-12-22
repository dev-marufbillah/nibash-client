import Link from "next/link";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { getSocialLinks } from "@/components/brand/social-icons";
import { CopyrightYear } from "@/components/layout/copyright-year";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { brandConfig, type BrandConfig } from "@/config/brand";

export function Footer({ brand = brandConfig }: { brand?: BrandConfig }) {
  const socials = getSocialLinks(brand);
  const columns = [
    { title: "Quick Links", links: brand.menu.quickLinks },
    { title: "Properties", links: brand.menu.properties },
    { title: "Services", links: brand.menu.services },
  ];

  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1680px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-b border-paper/12 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <Logo tone="light" brand={brand} stacked markClassName="h-14 w-14" />
            <p className="mx-auto mt-6 max-w-xs text-center text-sm leading-relaxed text-paper/65">
              {brand.tagline}
            </p>
            <div className="mt-6 flex justify-center gap-3">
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
          </div>

          <div id="newsletter" className="scroll-mt-28 lg:col-span-4">
            <p className="text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">
              Newsletter
            </p>
            <p className="mt-4 max-w-sm font-display text-2xl font-light leading-snug">
              New launches and open-house invitations, occasionally.
            </p>
            <NewsletterForm className="mt-6 max-w-md" />
            <p className="mt-3 text-xs text-paper/45">Demo form — email delivery is connected in a later phase.</p>
          </div>

          <div className="text-sm lg:col-span-4">
            <p className="text-[11px] font-semibold tracking-[0.34em] text-bronze uppercase">Contact</p>
            <ul className="mt-5 space-y-4 text-paper/70">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
                <span>{brand.address}</span>
              </li>
              <li>
                <a href={brand.phoneHref} className="flex gap-3 transition-colors hover:text-bronze">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
                  <span>{brand.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${brand.email}`} className="flex gap-3 transition-colors hover:text-bronze">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden />
                  <span>{brand.email}</span>
                </a>
              </li>
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-paper/40">{brand.footerNote}</p>
          </div>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-3">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-[11px] font-semibold tracking-[0.34em] text-paper/45 uppercase">
                {column.title}
              </p>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-paper/70 transition-colors hover:text-bronze"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-5 border-t border-paper/12 py-7 text-xs text-paper/50 md:flex-row">
          <p>
            © <CopyrightYear /> {brand.legalName} All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-bronze">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-bronze">
              Terms
            </Link>
            <a
              href="#top"
              className="inline-flex items-center gap-2 font-semibold tracking-[0.24em] uppercase transition-colors hover:text-bronze"
            >
              Back to top <ArrowUp className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
