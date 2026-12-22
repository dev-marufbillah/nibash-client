/**
 * Server-side client for the public site-content API (Phase 6).
 * Returns the stored values map, or null when the API is unreachable —
 * callers then fall back to brand/config defaults.
 */

export type SiteContentValues = Partial<Record<string, string>>;

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(
  /\/+$/,
  "",
);

export async function getSiteContent(revalidate = 60): Promise<SiteContentValues | null> {
  try {
    const response = await fetch(`${API_URL}/site-content`, {
      headers: { Accept: "application/json" },
      next: { revalidate },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { values?: unknown };
    if (!data.values || typeof data.values !== "object") return null;
    return data.values as SiteContentValues;
  } catch {
    return null;
  }
}

export function splitLines(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  const lines = value.split("\n").map((line) => line.trim()).filter(Boolean);
  return lines.length > 0 ? lines : undefined;
}
