import type { MetadataRoute } from "next";
import { categories } from "@/config/brand";
import { getProperties } from "@/lib/properties";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nibash-client.vercel.app").replace(
  /\/+$/,
  "",
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/properties`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...categories.map((category) => ({
      url: `${SITE_URL}/properties/${category.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  const { properties } = await getProperties({ limit: 60 });
  const propertyRoutes: MetadataRoute.Sitemap = properties.map((property) => ({
    url: `${SITE_URL}/properties/${property.categorySlug}/${property.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...propertyRoutes];
}
