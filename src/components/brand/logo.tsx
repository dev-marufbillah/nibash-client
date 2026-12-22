import { brandConfig, type BrandConfig } from "@/config/brand";
import { cn } from "@/lib/utils";

type Tone = "dark" | "light" | "current";

const toneClass: Record<Tone, string> = {
  dark: "text-ink",
  light: "text-paper",
  current: "",
};

/**
 * Original Nibash mark: a rounded arch doorway whose inner lines form an "N",
 * with a thin roofline above. Replaceable via Admin Site Content (logoUrl props
 * on the parent surface) — this component only draws the default artwork.
 */
export function LogoMark({ tone = "current", className }: { tone?: Tone; className?: string }) {
  return (
    <svg
      viewBox="0 0 72 72"
      role="img"
      aria-label="Nibash Estates mark"
      className={cn("h-9 w-9 shrink-0", toneClass[tone], className)}
      fill="none"
    >
      <path d="M12 21 L36 8 L60 21" strokeWidth="3" strokeLinecap="round" stroke="var(--bronze)" />
      <path
        d="M20 58 V35 a16 16 0 0 1 32 0 V58"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M27.5 58 V34 L44.5 58 V34"
        stroke="var(--bronze)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 63 H56" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function Wordmark({
  brand = brandConfig,
  tone = "current",
  stacked = false,
  className,
}: {
  brand?: BrandConfig;
  tone?: Tone;
  stacked?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex-col leading-none", stacked ? "inline-flex" : "hidden sm:inline-flex", toneClass[tone], className)}>
      <span className="font-display text-[15px] font-medium tracking-[0.32em] uppercase sm:text-base">
        {brand.name}
      </span>
      <span
        className={cn(
          "mt-1 text-[8.5px] font-semibold tracking-[0.52em] uppercase text-bronze",
          stacked && "tracking-[0.62em]",
        )}
      >
        {brand.descriptor}
      </span>
    </span>
  );
}

export function Logo({
  brand = brandConfig,
  tone = "current",
  stacked = false,
  showWordmark = true,
  markClassName,
  className,
}: {
  brand?: BrandConfig;
  tone?: Tone;
  stacked?: boolean;
  showWordmark?: boolean;
  markClassName?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3",
        stacked && "flex-col gap-4 text-center",
        className,
      )}
    >
      <LogoMark tone={tone} className={markClassName} />
      {showWordmark ? <Wordmark brand={brand} tone={tone} stacked={stacked} /> : null}
    </span>
  );
}
