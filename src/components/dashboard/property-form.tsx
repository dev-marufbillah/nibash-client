"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createManagerProperty,
  listCategories,
  updateManagerProperty,
  type CategoryInfo,
  type ManagerPropertyInput,
} from "@/lib/bookings-api";
import type { Property } from "@/lib/properties";
import { uploadConfigured, uploadMedia, validateMediaFile } from "@/lib/upload";

const PROPERTY_STATUSES = ["Handover-ready", "Ongoing", "Upcoming", "Completed"] as const;

const DEFAULT_CATEGORIES: CategoryInfo[] = [
  { id: "residential", slug: "residential", label: "Residential", description: "", propertyCount: 0, image: "" },
  { id: "commercial", slug: "commercial", label: "Commercial", description: "", propertyCount: 0, image: "" },
  { id: "condominium", slug: "condominium", label: "Condominium", description: "", propertyCount: 0, image: "" },
  { id: "land", slug: "land", label: "Land", description: "", propertyCount: 0, image: "" },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function linesToList(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 30);
}

function numberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

interface FieldsetProps {
  title: string;
  hint?: string;
  children: React.ReactNode;
}

function Fieldset({ title, hint, children }: FieldsetProps) {
  return (
    <fieldset className="rounded-3xl border border-ink/10 bg-white/70 p-6">
      <legend className="px-2">
        <span className="font-display text-xl text-ink">{title}</span>
      </legend>
      {hint ? <p className="-mt-1 mb-4 text-sm text-ink/60">{hint}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-bronze";
const labelClass = "block text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase";

export function ManagerPropertyForm({
  initial,
  propertyId,
}: {
  initial?: Property | null;
  propertyId?: string;
}) {
  const router = useRouter();
  const isEdit = Boolean(propertyId);
  const [categories, setCategories] = useState<CategoryInfo[]>(DEFAULT_CATEGORIES);
  const [saving, setSaving] = useState(false);

  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [categorySlug, setCategorySlug] = useState(initial?.categorySlug ?? "residential");
  const [categoryLabel, setCategoryLabel] = useState(initial?.categoryLabel ?? "Residential");
  const [area, setArea] = useState(initial?.area ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [status, setStatus] = useState(initial?.status ?? "Handover-ready");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [amenitiesText, setAmenitiesText] = useState((initial?.amenities ?? []).join("\n"));
  const [features, setFeatures] = useState(initial?.features ?? []);
  const [imagesText, setImagesText] = useState((initial?.images ?? []).join("\n"));
  const [beds, setBeds] = useState(initial?.beds === null || initial?.beds === undefined ? "" : String(initial.beds));
  const [baths, setBaths] = useState(initial?.baths === null || initial?.baths === undefined ? "" : String(initial.baths));
  const [sizeSqft, setSizeSqft] = useState(
    initial?.sizeSqft === null || initial?.sizeSqft === undefined ? "" : String(initial.sizeSqft),
  );
  const [priceText, setPriceText] = useState(initial?.priceText ?? "");
  const [lat, setLat] = useState(initial?.lat === null || initial?.lat === undefined ? "" : String(initial.lat));
  const [lng, setLng] = useState(initial?.lng === null || initial?.lng === undefined ? "" : String(initial.lng));
  const [reservationAmountBDT, setReservationAmountBDT] = useState(
    initial ? String(initial.reservationAmountBDT) : "0",
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [published, setPublished] = useState(initial?.published ?? true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await listCategories();
      if (!cancelled && loaded.length > 0) setCategories(loaded);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleCategoryChange(nextSlug: string) {
    setCategorySlug(nextSlug);
    const found = categories.find((c) => c.slug === nextSlug);
    if (found) setCategoryLabel(found.label);
  }

  const [uploading, setUploading] = useState(false);

  async function handleFilesSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    for (const file of files) {
      const problem = validateMediaFile(file);
      if (problem) {
        toast.error(problem);
        return;
      }
    }
    setUploading(true);
    const uploaded: string[] = [];
    try {
      for (const file of files) {
        uploaded.push(await uploadMedia(file));
      }
      setImagesText((prev) => [...linesToList(prev), ...uploaded].join("\n"));
      toast.success(`${uploaded.length} file(s) uploaded`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const payload: ManagerPropertyInput = {
      slug: slug.trim(),
      name: name.trim(),
      categorySlug,
      categoryLabel: categoryLabel.trim(),
      area: area.trim(),
      city: city.trim(),
      address: address.trim(),
      status,
      description: description.trim(),
      amenities: linesToList(amenitiesText),
      features: features
        .filter((f) => f.name.trim())
        .map((f) => ({
          name: f.name.trim(),
          description: f.description.trim() || undefined,
          category: f.category.trim() || undefined,
          image: f.image.trim() || undefined,
        })),
      images: linesToList(imagesText),
      beds: numberOrNull(beds),
      baths: numberOrNull(baths),
      sizeSqft: numberOrNull(sizeSqft),
      priceText: priceText.trim(),
      lat: numberOrNull(lat),
      lng: numberOrNull(lng),
      reservationAmountBDT: Math.max(0, Math.floor(numberOrNull(reservationAmountBDT) ?? 0)),
      featured,
      published,
    };
    setSaving(true);
    const result = isEdit
      ? await updateManagerProperty(propertyId as string, payload)
      : await createManagerProperty(payload);
    setSaving(false);
    if (result.ok) {
      toast.success(isEdit ? "Property updated" : "Property created");
      router.push("/dashboard/manager/properties");
      router.refresh();
    } else {
      const firstIssue = result.issues?.[0];
      toast.error(
        firstIssue
          ? `Please check the form: ${firstIssue}`
          : (result.error ?? "Could not save this property."),
      );
    }
  }

  function updateFeature(index: number, field: "name" | "description" | "category" | "image", value: string) {
    setFeatures((prev) => prev.map((f, i) => (i === index ? { ...f, [field]: value } : f)));
  }

  const imageUrls = linesToList(imagesText);

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-8">
      <Fieldset title="Basic information" hint="Name, category and where the property is. The web address (slug) cannot clash with another property.">
        <label className={labelClass}>
          Property name *
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. Palm Court Residence" />
        </label>
        <label className={labelClass}>
          Web address (slug) *
          <span className="mt-1.5 flex gap-2">
            <input required value={slug} onChange={(e) => setSlug(e.target.value)} className={`${inputClass} mt-0`} placeholder="palm-court-residence" />
            <button
              type="button"
              onClick={() => setSlug(slugify(name))}
              className="shrink-0 rounded-2xl border border-ink/20 px-4 text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors hover:border-bronze hover:text-bronze"
            >
              From name
            </button>
          </span>
        </label>
        <label className={labelClass}>
          Category *
          <select value={categorySlug} onChange={(e) => handleCategoryChange(e.target.value)} className={inputClass}>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Category label *
          <input required value={categoryLabel} onChange={(e) => setCategoryLabel(e.target.value)} className={inputClass} />
        </label>
        <label className={labelClass}>
          Area *
          <input required value={area} onChange={(e) => setArea(e.target.value)} className={inputClass} placeholder="e.g. Gulshan 2" />
        </label>
        <label className={labelClass}>
          City *
          <input required value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} placeholder="e.g. Dhaka" />
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          Full address
          <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} placeholder="Street, holding, road (optional)" />
        </label>
        <label className={labelClass}>
          Project status *
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
            {PROPERTY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Price text
          <input value={priceText} onChange={(e) => setPriceText(e.target.value)} className={inputClass} placeholder="e.g. BDT 1.45 crore" />
        </label>
      </Fieldset>

      <Fieldset title="Details & features" hint="One feature per line — these appear on the property page as amenities.">
        <label className={`${labelClass} sm:col-span-2`}>
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={4000} className={inputClass} placeholder="Tell the story of this property…" />
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          Features / amenities (one per line)
          <textarea value={amenitiesText} onChange={(e) => setAmenitiesText(e.target.value)} rows={5} className={inputClass} placeholder={"Rooftop terrace\nChildren's play area\n24/7 security"} />
        </label>
        <div className="sm:col-span-2">
          <span className={labelClass}>Included features (with details)</span>
          <div className="mt-2 space-y-3">
            {features.map((feature, index) => (
              <div key={index} className="grid gap-2 rounded-2xl border border-ink/10 p-3 sm:grid-cols-2">
                <input value={feature.name} onChange={(e) => updateFeature(index, "name", e.target.value)} className={inputClass} placeholder="Feature name *" aria-label="Feature name" />
                <input value={feature.category} onChange={(e) => updateFeature(index, "category", e.target.value)} className={inputClass} placeholder="Category (optional)" aria-label="Feature category" />
                <input value={feature.description} onChange={(e) => updateFeature(index, "description", e.target.value)} className={inputClass + " sm:col-span-2"} placeholder="Short description (optional)" aria-label="Feature description" />
                <input value={feature.image} onChange={(e) => updateFeature(index, "image", e.target.value)} className={inputClass + " sm:col-span-2"} placeholder="Image URL (optional)" aria-label="Feature image URL" />
                <button type="button" onClick={() => setFeatures((prev) => prev.filter((_, i) => i !== index))} className="justify-self-start text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase transition-colors hover:text-bronze">
                  Remove feature
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setFeatures((prev) => [...prev, { name: "", description: "", category: "", image: "" }])} className="mt-3 rounded-full border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze">
            + Add feature
          </button>
          <p className="mt-2 text-xs text-ink/55">Shown as feature cards on the property page. Leave empty to use the simple list above.</p>
        </div>
        <label className={labelClass}>
          Bedrooms
          <input type="number" min={0} max={50} value={beds} onChange={(e) => setBeds(e.target.value)} className={inputClass} placeholder="3" />
        </label>
        <label className={labelClass}>
          Bathrooms
          <input type="number" min={0} max={50} value={baths} onChange={(e) => setBaths(e.target.value)} className={inputClass} placeholder="2" />
        </label>
        <label className={labelClass}>
          Size (sqft)
          <input type="number" min={0} value={sizeSqft} onChange={(e) => setSizeSqft(e.target.value)} className={inputClass} placeholder="1450" />
        </label>
        <label className={labelClass}>
          Reservation amount (BDT) *
          <input type="number" min={0} step={1} required value={reservationAmountBDT} onChange={(e) => setReservationAmountBDT(e.target.value)} className={inputClass} placeholder="50000" />
        </label>
        <p className="text-sm text-ink/60 sm:col-span-2">
          This fixed amount is what customers pay once, after their visit is completed. It is
          stored on the property and always read server-side at payment time.
        </p>
      </Fieldset>

      <Fieldset title="Photos & map" hint="Paste one image URL per line. Leave latitude/longitude empty if unknown — the map toggle then hides this property.">
        <label className={`${labelClass} sm:col-span-2`}>
          Image URLs (one per line)
          <textarea value={imagesText} onChange={(e) => setImagesText(e.target.value)} rows={4} className={inputClass} placeholder="https://…/photo-1.jpg" />
        </label>
        <div className="sm:col-span-2">
          {uploadConfigured ? (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors hover:border-bronze hover:text-bronze">
              {uploading ? "Uploading…" : "Upload photos / video"}
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="sr-only"
                disabled={uploading}
                onChange={(e) => void handleFilesSelected(e)}
              />
            </label>
          ) : (
            <p className="text-sm text-ink/55">
              File upload is not configured yet — paste image URLs above instead.
            </p>
          )}
        </div>
        {imageUrls.length > 0 ? (
          <div className="flex flex-wrap gap-3 sm:col-span-2" aria-label="Image previews">
            {imageUrls.slice(0, 6).map((url) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={url} src={url} alt="" className="h-20 w-28 rounded-2xl object-cover" loading="lazy" />
            ))}
          </div>
        ) : null}
        <label className={labelClass}>
          Latitude
          <input value={lat} onChange={(e) => setLat(e.target.value)} className={inputClass} placeholder="23.7948" inputMode="decimal" />
        </label>
        <label className={labelClass}>
          Longitude
          <input value={lng} onChange={(e) => setLng(e.target.value)} className={inputClass} placeholder="90.4143" inputMode="decimal" />
        </label>
      </Fieldset>

      <Fieldset title="Visibility">
        <label className="flex items-center gap-3 text-sm text-ink">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-5 w-5 accent-[#15352b]" />
          Published (visible on the public website)
        </label>
        <label className="flex items-center gap-3 text-sm text-ink">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-5 w-5 accent-[#15352b]" />
          Featured on the home page
        </label>
      </Fieldset>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-ink px-8 py-3.5 text-[11px] font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create property"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/dashboard/manager/properties")}
          className="rounded-full border border-ink/25 px-8 py-3.5 text-[11px] font-semibold tracking-[0.25em] uppercase transition-colors hover:border-bronze hover:text-bronze"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
