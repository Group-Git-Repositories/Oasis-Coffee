"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { HomepageData } from "@/types/site";
import { ImageUploader } from "./ImageUploader";

export function HomepageTab({
  initialData,
  onRefresh,
}: {
  initialData: HomepageData;
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState<HomepageData>(initialData);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update homepage");
        return;
      }
      setSaved(true);
      await onRefresh();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Homepage Content</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Edit the Hero banner and About Oasis Coffee section.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4" />
          Homepage content updated on the public website!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-slate-900">Hero Section</h3>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              required
              value={form.heroHeadline}
              onChange={(e) =>
                setForm({ ...form, heroHeadline: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Supporting Text
            </label>
            <textarea
              rows={2}
              required
              value={form.heroSubtext}
              onChange={(e) =>
                setForm({ ...form, heroSubtext: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
          <ImageUploader
            label="Hero Background Image"
            value={form.heroImageUrl}
            onChange={(url) => url && setForm({ ...form, heroImageUrl: url })}
          />
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-slate-900">About Section</h3>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Section Title
            </label>
            <input
              type="text"
              required
              value={form.aboutTitle}
              onChange={(e) =>
                setForm({ ...form, aboutTitle: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              About Description
            </label>
            <textarea
              rows={4}
              required
              value={form.aboutText}
              onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
          <ImageUploader
            label="About Supporting Image"
            value={form.aboutImageUrl}
            onChange={(url) => url && setForm({ ...form, aboutImageUrl: url })}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {saving ? "Saving Changes..." : "Save Homepage Content"}
        </button>
      </form>
    </div>
  );
}
