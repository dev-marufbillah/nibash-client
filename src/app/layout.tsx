import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { Preloader } from "@/components/home/preloader";
import { FloatingActions } from "@/components/home/floating-actions";
import { Footer } from "@/components/layout/footer";
import { HeaderWithPathname } from "@/components/layout/header";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import { Logo } from "@/components/brand/logo";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Providers } from "@/components/providers/providers";
import { brandConfig } from "@/config/brand";
import "./globals.css";

const displayFont = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const sansFont = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `${brandConfig.name} — ${brandConfig.descriptor}`,
    template: `%s | ${brandConfig.name}`,
  },
  description: `${brandConfig.tagline} Explore residential, commercial, condominium and land projects in Bangladesh.`,
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: brandConfig.name,
    description: brandConfig.tagline,
    type: "website",
    images: ["/brand/logo-light.svg"],
  },
  twitter: {
    card: "summary",
    title: brandConfig.name,
    description: brandConfig.tagline,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${displayFont.variable} ${sansFont.variable} h-full`}
    >
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <SmoothScroll>
          <Providers>
            <Preloader />
            <Suspense
              fallback={
                <div className="border-b border-ink/10 bg-background">
                  <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5">
                    <Logo tone="dark" />
                    <span className="text-[11px] font-semibold tracking-[0.25em] text-ink/50 uppercase">
                      Nibash Estates
                    </span>
                  </div>
                </div>
              }
            >
              <HeaderWithPathname />
            </Suspense>
            <main>{children}</main>
            <Footer />
            <FloatingActions />
            <AssistantWidget />
          </Providers>
        </SmoothScroll>
      </body>
    </html>
  );
}
