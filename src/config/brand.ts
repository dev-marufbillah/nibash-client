/**
 * Single source of truth for the Nibash Estates brand.
 * The Admin "Site Content" table overrides these defaults at runtime;
 * keep every public surface (logo, titles, emails, README) reading from here.
 */
export type SocialKey = "facebook" | "linkedin" | "instagram" | "youtube" | "x";

export interface MenuLink {
  label: string;
  href: string;
}

export interface BrandConfig {
  /** Display brand name, e.g. "Nibash Estates". */
  name: string;
  legalName: string;
  descriptor: string;
  tagline: string;
  assistantName: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappHref: string;
  email: string;
  address: string;
  socials: Record<SocialKey, string>;
  menu: {
    quickLinks: MenuLink[];
    properties: MenuLink[];
    services: MenuLink[];
  };
  hero: {
    eyebrow: string;
    headline: string;
    subline: string;
    featuredLabel: string;
    featuredHref: string;
  };
  footerNote: string;
}

export const brandConfig: BrandConfig = {
  name: "Nibash Estates",
  legalName: "Nibash Estates Ltd.",
  descriptor: "Real Estate",
  tagline: "Homes shaped by light, land and lasting craft.",
  assistantName: "Nibash Assistant",
  phoneDisplay: "+880 1700-000000",
  phoneHref: "tel:+880170000000",
  whatsappNumber: "880170000000",
  whatsappHref: "https://wa.me/880170000000",
  email: "hello@nibash-estates.example",
  address: "House 12, Road 5, Gulshan-2, Dhaka, Bangladesh",
  socials: {
    facebook: "https://facebook.com/",
    linkedin: "https://linkedin.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
    x: "https://x.com/",
  },
  menu: {
    quickLinks: [
      { label: "The Brand", href: "/the-brand" },
      { label: "News and Events", href: "/news" },
      { label: "Contact", href: "/contact" },
    ],
    properties: [
      { label: "Residential", href: "/properties/residential" },
      { label: "Commercial", href: "/properties/commercial" },
      { label: "Condominium", href: "/properties/condominium" },
      { label: "Land", href: "/properties/land" },
    ],
    services: [
      { label: "Interior Design", href: "/services/interior-design" },
      { label: "Facility Maintenance", href: "/services/facility-maintenance" },
      { label: "Careers", href: "/careers" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  hero: {
    eyebrow: "Dhaka · Chattogram · Sylhet",
    headline: "Homes shaped by light, land and lasting craft.",
    subline:
      "Residential, commercial, condominium and land projects — explored online, visited in person, and reserved with confidence.",
    featuredLabel: "Discover featured residences",
    featuredHref: "/properties/residential",
  },
  footerNote:
    "Sample contact details shown until real business information is added in Site Content.",
};

export const categories = [
  { slug: "residential", label: "Residential" },
  { slug: "commercial", label: "Commercial" },
  { slug: "condominium", label: "Condominium" },
  { slug: "land", label: "Land" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];
