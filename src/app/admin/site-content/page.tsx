"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { adminFetch } from "@/lib/admin-api";
import { API_URL } from "@/lib/auth-client";

type SiteContentKey =
  | "heroEyebrow"
  | "heroHeadline"
  | "heroSubline"
  | "commitmentHeadline"
  | "commitmentBody"
  | "contactEmail"
  | "contactPhone"
  | "whatsappNumber"
  | "address"
  | "footerNote";

const FIELDS: Array<{ key: SiteContentKey; label: string; hint?: string; multiline?: boolean }> = [
  { key: "heroEyebrow", label: "Hero eyebrow" },
  { key: "heroHeadline", label: "Hero headline", hint: "One phrase per line — line breaks become headline lines.", multiline: true },
  { key: "heroSubline", label: "Hero subline", multiline: true },
  { key: "commitmentHeadline", label: "Commitment headline", hint: "One phrase per line.", multiline: true },
  { key: "commitmentBody", label: "Commitment body", multiline: true },
  { key: "contactEmail", label: "Contact email" },
  { key: "contactPhone", label: "Contact phone (display)" },
  { key: "whatsappNumber", label: "WhatsApp number (country code + number)" },
  { key: "address", label: "Office address", multiline: true },
  { key: "footerNote", label: "Footer note", multiline: true },
];

const inputClass =
  "w-full border border-ink/20 bg-transparent px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-bronze";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold tracking-[0.28em] text-ink/50 uppercase";

function SiteContentContent() {
  const [values, setValues] = useState<Record<SiteContentKey, string> | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch(`${API_URL}/site-content`, { credentials: "include" });
        if (!response.ok) throw new Error("load failed");
        const data = (await response.json()) as { values: Record<SiteContentKey, string> };
        if (!cancelled) setValues(data.values);
      } catch {
        if (!cancelled) setError("Could not load site content.");
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values) return;
    setSaving(true);
    setError("");
    setNotice("");
    const result = await adminFetch<{ values: Record<SiteContentKey, string> }>("/admin/site-content", {
      method: "PUT",
      body: JSON.stringify({ values }),
    });
    setSaving(false);
    if (!result.ok || !result.data) {
      setError("Could not save site content. Please try again.");
      return;
    }
    setValues(result.data.values);
    setNotice("Site content saved. The public site reflects these values where they are wired in.");
  }

  if (!values) {
    return (
      <p className="text-sm text-ink/60" role="status">
        {error || "Loading site content…"}
      </p>
    );
  }

  return (
    <div className="max-w-3xl">
      <h2 className="font-display text-2xl tracking-[0.06em] uppercase">Site Content</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/60">
        Edit the public copy and contact details stored in the database. Empty fields keep their
        previous values.
      </p>

      <form onSubmit={(event) => void handleSubmit(event)} className="mt-8 space-y-6">
        {FIELDS.map((field) => (
          <div key={field.key}>
            <label htmlFor={`sc-${field.key}`} className={labelClass}>
              {field.label}
            </label>
            {field.multiline ? (
              <textarea
                id={`sc-${field.key}`}
                rows={field.key.includes("Headline") ? 3 : 4}
                value={values[field.key] ?? ""}
                onChange={(event) =>
                  setValues((current) => (current ? { ...current, [field.key]: event.target.value } : current))
                }
                className={inputClass}
              />
            ) : (
              <input
                id={`sc-${field.key}`}
                type={field.key === "contactEmail" ? "email" : "text"}
                value={values[field.key] ?? ""}
                onChange={(event) =>
                  setValues((current) => (current ? { ...current, [field.key]: event.target.value } : current))
                }
                className={inputClass}
              />
            )}
            {field.hint ? <p className="mt-1.5 text-xs text-ink/50">{field.hint}</p> : null}
          </div>
        ))}

        {error ? (
          <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
        ) : null}
        {notice ? (
          <p role="status" className="border border-pine/40 bg-pine/5 px-4 py-3 text-sm text-pine">{notice}</p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.28em] text-paper uppercase transition-colors hover:bg-pine disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save site content"}
        </button>
      </form>
    </div>
  );
}

export default function AdminSiteContentPage() {
  return (
    <AdminGuard>
      <SiteContentContent />
    </AdminGuard>
  );
}
