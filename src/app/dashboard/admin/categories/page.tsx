"use client";

import { useConfirm } from "@/components/dashboard/confirm-dialog";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/booking-ui";
import {
  adminCreateCategory,
  adminDeleteCategory,
  adminListCategories,
  adminUpdateCategory,
  type AdminCategory,
} from "@/lib/bookings-api";

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-bronze";
const labelClass = "block text-[11px] font-semibold tracking-[0.2em] text-ink/55 uppercase";

export default function AdminCategoriesPage() {
  const confirmDialog = useConfirm();
  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [error, setError] = useState(false);
  const [slug, setSlug] = useState("");
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    const result = await adminListCategories();
    setCategories(result);
    setError(result.length === 0);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await adminListCategories();
      if (cancelled) return;
      setCategories(result);
      setError(result.length === 0);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setCreating(true);
    const result = await adminCreateCategory({
      slug: slug.trim(),
      label: label.trim(),
      description: description.trim() || undefined,
      image: image.trim() || undefined,
    });
    setCreating(false);
    if (result.ok) {
      toast.success("Category created");
      setSlug("");
      setLabel("");
      setDescription("");
      void load();
    } else {
      toast.error(result.error ?? "Could not create this category.");
    }
  }

  function startEdit(category: AdminCategory) {
    setEditingSlug(category.slug);
    setEditLabel(category.label);
    setEditDescription(category.description);
    setEditImage(category.image ?? "");
  }

  async function handleSaveEdit(category: AdminCategory) {
    setBusyKey(category.slug);
    const result = await adminUpdateCategory(category.id || category.slug, {
      label: editLabel.trim(),
      description: editDescription.trim(),
      image: editImage.trim() || undefined,
    });
    setBusyKey(null);
    if (result.ok) {
      toast.success("Category updated");
      setEditingSlug(null);
      void load();
    } else {
      toast.error(result.error ?? "Could not update this category.");
    }
  }

  async function handleDelete(category: AdminCategory) {
    if (
      !(await confirmDialog(
        `Delete category "${category.label}"? This is blocked while properties use it.`,
        { confirmLabel: "Delete category", danger: true },
      ))
    ) {
      return;
    }
    setBusyKey(category.slug);
    const result = await adminDeleteCategory(category.id || category.slug);
    setBusyKey(null);
    if (result.ok) {
      toast.success("Category deleted");
      void load();
    } else {
      toast.error(result.error ?? "Could not delete this category.");
    }
  }

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.3em] text-bronze uppercase">Admin</p>
      <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">Categories</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Property types for the catalogue. A category cannot be deleted or renamed while
        properties use it.
      </p>

      <form
        onSubmit={(e) => void handleCreate(e)}
        className="mt-8 grid gap-4 rounded-3xl border border-ink/10 bg-white/70 p-6 sm:grid-cols-3"
      >
        <label className={labelClass}>
          Slug *
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g. penthouse"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Label *
          <input
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Penthouse"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Description
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Image URL
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://… (optional)"
            className={inputClass}
          />
        </label>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={creating}
            className="rounded-full bg-ink px-7 py-3 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
          >
            {creating ? "Creating…" : "Add category"}
          </button>
        </div>
      </form>

      <div className="mt-8">
        {categories === null ? (
          <div className="space-y-4" aria-label="Loading categories">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-3xl bg-ink/10" />
            ))}
          </div>
        ) : error && categories.length === 0 ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="font-semibold text-red-800">Could not load categories.</p>
            <p className="mt-1 text-sm text-red-700/80">Please refresh and try again.</p>
          </div>
        ) : categories.length === 0 ? (
          <EmptyState title="No categories yet" message="Create your first category above." />
        ) : (
          <ul className="space-y-4">
            {categories.map((category) => (
              <li key={category.slug} className="rounded-3xl border border-ink/10 bg-white/70 p-5 sm:p-6">
                {editingSlug === category.slug ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      Label
                      <input value={editLabel} onChange={(e) => setEditLabel(e.target.value)} className={inputClass} />
                    </label>
                    <label className={labelClass}>
                      Description
                      <input
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className={inputClass}
                      />
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      Image URL
                      <input
                        value={editImage}
                        onChange={(e) => setEditImage(e.target.value)}
                        placeholder="https://… (optional)"
                        className={inputClass}
                      />
                    </label>
                    <div className="flex gap-2.5 sm:col-span-2">
                      <button
                        type="button"
                        disabled={busyKey === category.slug}
                        onClick={() => void handleSaveEdit(category)}
                        className="rounded-full bg-ink px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSlug(null)}
                        className="rounded-full border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        {category.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={category.image}
                            alt=""
                            loading="lazy"
                            className="mb-3 h-16 w-full rounded-2xl object-cover"
                          />
                        ) : null}
                        <h2 className="font-display text-xl text-ink">{category.label}</h2>
                        <p className="mt-1 text-sm text-ink/60">
                          slug: <span className="font-mono">{category.slug}</span>
                          {category.description ? ` · ${category.description}` : ""}
                        </p>
                      </div>
                      <span className="inline-flex rounded-full bg-ink/8 px-3 py-1 text-[11px] font-semibold tracking-wide uppercase">
                        {category.propertyCount} propert{category.propertyCount === 1 ? "y" : "ies"}
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        className="rounded-full bg-ink px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-paper uppercase transition-colors hover:bg-pine"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busyKey === category.slug}
                        onClick={() => void handleDelete(category)}
                        className="rounded-full border border-red-300 px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-red-700 uppercase transition-colors hover:bg-red-50 disabled:opacity-60"
                      >
                        {busyKey === category.slug ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
