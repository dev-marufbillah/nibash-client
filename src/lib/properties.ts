/**
 * Server-side client for the public property API (Phase 5).
 *
 * Used by React Server Components (home page, listing, category and
 * detail routes). Every helper fails soft — returning empty/null — so
 * callers can fall back to the Phase 4 sample content if the API is
 * unreachable, instead of breaking the build or the page.
 */

export interface PropertyFeature {
  name: string;
  description: string;
  category: string;
  image: string;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryLabel: string;
  area: string;
  city: string;
  address: string;
  status: string;
  description: string;
  amenities: string[];
  images: string[];
  image: string;
  beds: number | null;
  baths: number | null;
  sizeSqft: number | null;
  priceText: string;
  lat: number | null;
  lng: number | null;
  featured: boolean;
  reservationAmountBDT: number;
  managerId: string;
  features: PropertyFeature[];
  managerName: string;
  published: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

function asFeatures(value: unknown): PropertyFeature[] {
  if (!Array.isArray(value)) return [];
  const out: PropertyFeature[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const name = typeof record.name === "string" ? record.name.trim() : "";
    if (!name) continue;
    out.push({
      name: name.slice(0, 80),
      description: typeof record.description === "string" ? record.description.slice(0, 300) : "",
      category: typeof record.category === "string" ? record.category.slice(0, 60) : "",
      image: typeof record.image === "string" ? record.image.slice(0, 2000) : "",
    });
  }
  return out.slice(0, 20);
}

export interface PropertyListResult {
  properties: Property[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export type PropertyListParams = Record<string, string | number | undefined>;

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(
  /\/+$/,
  "",
);

async function fetchJson(path: string, revalidate?: number): Promise<unknown | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      ...(revalidate ? { next: { revalidate } } : { cache: "no-store" as const }),
    });
    if (!response.ok) return null;
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNumberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asIsoDate(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.length > 0);
}

function normalizeProperty(raw: unknown): Property | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const id = asString(record.id) || asString(record.slug);
  if (!id) return null;
  const images = asStringArray(record.images);
  const image = asString(record.image) || images[0] || "";
  return {
    id,
    slug: asString(record.slug) || id,
    name: asString(record.name),
    categorySlug: asString(record.categorySlug),
    categoryLabel: asString(record.categoryLabel),
    area: asString(record.area),
    city: asString(record.city),
    address: asString(record.address),
    status: asString(record.status),
    description: asString(record.description),
    amenities: asStringArray(record.amenities),
    images,
    image,
    beds: asNumberOrNull(record.beds),
    baths: asNumberOrNull(record.baths),
    sizeSqft: asNumberOrNull(record.sizeSqft),
    priceText: asString(record.priceText),
    lat: asNumberOrNull(record.lat),
    lng: asNumberOrNull(record.lng),
    featured: record.featured === true,
    reservationAmountBDT: asNumberOrNull(record.reservationAmountBDT) ?? 0,
    managerId: asString(record.managerId),
    features: asFeatures(record.features),
    managerName: asString(record.managerName),
    published: record.published !== false,
    createdAt: asIsoDate(record.createdAt),
    updatedAt: asIsoDate(record.updatedAt),
  };
}

export async function getProperties(
  params: PropertyListParams = {},
  revalidate?: number,
): Promise<PropertyListResult> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const suffix = query.toString() ? `?${query.toString()}` : "";
  const data = await fetchJson(`/properties${suffix}`, revalidate);
  const empty: PropertyListResult = { properties: [], total: 0, page: 1, limit: 24, pages: 1 };
  if (!data || typeof data !== "object") return empty;
  const record = data as Record<string, unknown>;
  const list = Array.isArray(record.properties) ? record.properties : [];
  const properties = list
    .map(normalizeProperty)
    .filter((property): property is Property => property !== null);
  const page = asNumberOrNull(record.page) ?? 1;
  const limit = asNumberOrNull(record.limit) ?? 24;
  const total = asNumberOrNull(record.total) ?? properties.length;
  const pages = asNumberOrNull(record.pages) ?? Math.max(1, Math.ceil(total / Math.max(limit, 1)));
  return { properties, total, page, limit, pages };
}

export async function getProperty(
  category: string,
  id: string,
  revalidate?: number,
): Promise<Property | null> {
  const data = await fetchJson(
    `/properties/${encodeURIComponent(category)}/${encodeURIComponent(id)}`,
    revalidate,
  );
  if (!data || typeof data !== "object") return null;
  return normalizeProperty((data as Record<string, unknown>).property);
}

export async function getFeaturedProperties(limit = 6): Promise<Property[]> {
  const result = await getProperties({ featured: "true", limit }, 60);
  return result.properties;
}
