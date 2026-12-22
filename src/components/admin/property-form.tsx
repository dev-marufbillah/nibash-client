"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { categories } from "@/config/brand";
import { adminFetch } from "@/lib/admin-api";

export interface PropertyFormValues {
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
  beds: number | null;
  baths: number | null;
  sizeSqft: number | null;
  priceText: string;
  lat: number | null;
  lng: number | null;
  featured: boolean;
  published: boolean;
}

const STATUSES = ["Handover-ready", "Ongoing", "Upcoming", "Completed"] as const;

const inputClass =
  "w-full border border-ink/20 bg-transparent px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-bronze";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

interface DraftState {
  slug: string;
  name: string;
  categorySlug: string;
  area: string;
  city: string;
  address: string;
  status: string;
  description: string;
  amenitiesText: string;
  imagesText: string;
  beds: string;
  baths: string;
  sizeSqft: string;
  priceText: string;
  lat: string;
  lng: string;
  featured: boolean;
  published: boolean;
}

export function PropertyForm({ initial }: { initial?: PropertyFormValues | null }) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [draft, setDraft] = useState<DraftState>(() => ({
    slug: initial?.slug ?? "",
    name: initial?.name ?? "",
    categorySlug: initial?.categorySlug ?? "residential",
    area: initial?.area ?? "",
    city: initial?.city ?? "",
    address: initial?.address ?? "",
    status: initial?.status ?? "Ongoing",
    description: initial?.description ?? "",
    amenitiesText: (initial?.amenities ?? []).join("\n"),
    imagesText: (initial?.images ?? []).join("\n"),
    beds: initial?.beds != null ? String(initial.beds) : "",
    baths: initial?.baths != null ? String(initial.baths) : "",
    sizeSqft: initial?.sizeSqft != null ? String(initial.sizeSqft) : "",
    priceText: initial?.priceText ?? "",
    lat: initial?.lat != null ? String(initial.lat) : "",
    lng: initial?.lng != null ? String(initial.lng) : "",
    featured: initial?.featured ?? false,
    published: initial?.published ?? true,
  }));

  const categoryLabel = useMemo(
    () => categories.find((item) => item.slug === draft.categorySlug)?.label ?? draft.categorySlug,
    [draft.categorySlug],
  );

  function update<K extends keyof DraftState>(key: K, value: DraftState[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleNameChange(value: string) {
    setDraft((current) => ({
      ...current,
      name: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      slug: draft.slug.trim(),
      name: draft.name.trim(),
      categorySlug: draft.categorySlug,
      categoryLabel,
      area: draft.area.trim(),
      city: draft.city.trim(),
      address: draft.address.trim(),
      status: draft.status,
      description: draft.description.trim(),
      amenities: draft.amenitiesText.split("\n").map((line) => line.trim()).filter(Boolean),
      images: draft.imagesText.split("\n").map((line) => line.trim()).filter(Boolean),
      beds: parseOptionalNumber(draft.beds),
      baths: parseOptionalNumber(draft.baths),
      sizeSqft: parseOptionalNumber(draft.sizeSqft),
      priceText: draft.priceText.trim(),
      lat: parseOptionalNumber(draft.lat),
      lng: parseOptionalNumber(draft.lng),
      featured: draft.featured,
      published: draft.published,
    };

    const result = isEdit
      ? await adminFetch(`/admin/properties/${encodeURIComponent(initial?.id ?? "")}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/admin/properties", {
          method: "POST",
          body: JSON.stringify(payload),
        });

    if (!result.ok) {
      const data = (result.data ?? {}) as { error?: string; issues?: string[] };
      const issues = Array.isArray(data.issues) ? data.issues.join(" · ") : "";
      setError([data.error ?? "Could not save this property.", issues].filter(Boolean).join(" "));
      setSubmitting(false);
      return;
    }

    router.push("/admin/properties");
    router.refresh();
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="max-w-3xl">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="property-name" className={labelClass}>Property name</label>
          <input id="property-name" required value={draft.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="Aurum Residence" className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-slug" className={labelClass}>URL slug</label>
          <input
            id="property-slug"
            required
            value={draft.slug}
            onChange={(e) => { setSlugTouched(true); update("slug", e.target.value); }}
            placeholder="aurum-residence"
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-ink/50">Public URL ends with /{draft.slug || "…"}</p>
        </div>
        <div>
          <label htmlFor="property-category" className={labelClass}>Category</label>
          <select id="property-category" value={draft.categorySlug} onChange={(e) => update("categorySlug", e.target.value)} className={inputClass}>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>{item.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="property-status" className={labelClass}>Status</label>
          <select id="property-status" value={draft.status} onChange={(e) => update("status", e.target.value)} className={inputClass}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="property-area" className={labelClass}>Area</label>
          <input id="property-area" required value={draft.area} onChange={(e) => update("area", e.target.value)} placeholder="Gulshan" className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-city" className={labelClass}>City</label>
          <input id="property-city" required value={draft.city} onChange={(e) => update("city", e.target.value)} placeholder="Dhaka" className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="property-address" className={labelClass}>Address</label>
          <input id="property-address" value={draft.address} onChange={(e) => update("address", e.target.value)} placeholder="Road 12, Gulshan-1, Dhaka" className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-beds" className={labelClass}>Bedrooms (optional)</label>
          <input id="property-beds" type="number" min={0} value={draft.beds} onChange={(e) => update("beds", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-baths" className={labelClass}>Bathrooms (optional)</label>
          <input id="property-baths" type="number" min={0} value={draft.baths} onChange={(e) => update("baths", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-size" className={labelClass}>Size in sq ft (optional)</label>
          <input id="property-size" type="number" min={0} value={draft.sizeSqft} onChange={(e) => update("sizeSqft", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-price" className={labelClass}>Price text</label>
          <input id="property-price" value={draft.priceText} onChange={(e) => update("priceText", e.target.value)} placeholder="Price on request" className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-lat" className={labelClass}>Latitude (optional)</label>
          <input id="property-lat" type="number" step="any" value={draft.lat} onChange={(e) => update("lat", e.target.value)} placeholder="23.7925" className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-lng" className={labelClass}>Longitude (optional)</label>
          <input id="property-lng" type="number" step="any" value={draft.lng} onChange={(e) => update("lng", e.target.value)} placeholder="90.4167" className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="property-description" className={labelClass}>Description</label>
          <textarea id="property-description" rows={5} value={draft.description} onChange={(e) => update("description", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-amenities" className={labelClass}>Amenities (one per line)</label>
          <textarea id="property-amenities" rows={5} value={draft.amenitiesText} onChange={(e) => update("amenitiesText", e.target.value)} placeholder={"Private terrace\n24/7 security"} className={inputClass} />
        </div>
        <div>
          <label htmlFor="property-images" className={labelClass}>Image URLs (one per line, https)</label>
          <textarea id="property-images" rows={5} value={draft.imagesText} onChange={(e) => update("imagesText", e.target.value)} placeholder="https://images.unsplash.com/…" className={inputClass} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-6">
        <label className="inline-flex items-center gap-2 text-sm text-ink/75">
          <input type="checkbox" checked={draft.featured} onChange={(e) => update("featured", e.target.checked)} className="h-4 w-4 accent-[#15352b]" />
          Featured (home page)
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-ink/75">
          <input type="checkbox" checked={draft.published} onChange={(e) => update("published", e.target.checked)} className="h-4 w-4 accent-[#15352b]" />
          Published (visible on public site)
        </label>
      </div>

      {error ? (
        <p role="alert" className="mt-6 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
        >
          {submitting ? "Saving…" : isEdit ? "Save changes" : "Create property"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/properties")}
          className="border border-ink/25 px-6 py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:border-bronze hover:text-bronze"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
