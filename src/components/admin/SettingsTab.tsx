"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, KeyRound, MapPin, Trash2 } from "lucide-react";
import type { WebsiteSettingsData } from "@/types/site";
import { ImageUploader } from "./ImageUploader";

export function SettingsTab({
  initialSettings,
  onRefresh,
}: {
  initialSettings: WebsiteSettingsData;
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState<WebsiteSettingsData>(initialSettings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(initialSettings);
  }, [initialSettings]);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save settings");
        return;
      }
      setSavedMsg("Website information & settings saved.");
      await onRefresh();
    } catch {
      setErrorMsg("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");

    if (newPassword !== confirmPassword) {
      setPwErr("New passwords do not match.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwErr(data.error || "Failed to change password");
        return;
      }
      setPwMsg("Admin password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPwErr("Network error");
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Website Information &amp; Settings
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage Oasis Coffee branding, location address, theme default, and
          admin security.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}
      {savedMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={saveSettings}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs"
      >
        <h3 className="font-bold text-slate-900">Shop Info &amp; Branding</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Coffee Shop Name
            </label>
            <input
              type="text"
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Default Public Theme
            </label>
            <select
              value={form.defaultTheme}
              onChange={(e) =>
                setForm({ ...form, defaultTheme: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            >
              <option value="light">Light Mode (Warm Cream)</option>
              <option value="dark">Dark Mode (Coffee Brown)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Coffee Shop Address (Location)
          </label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Enter exact street, landmark, or city"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Google Maps Location Link (Optional)
          </label>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="url"
                value={form.googleMapsUrl ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    googleMapsUrl: e.target.value || null,
                  })
                }
                placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
            </div>

            {form.googleMapsUrl && (
              <>
                <a
                  href={form.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 shrink-0"
                >
                  <span>Test</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, googleMapsUrl: null })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-medium text-red-700 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Paste your Google Maps pin URL so visitors can click the &ldquo;Visit
            Us&rdquo; card for directions. Delete or leave blank to keep it
            non-clickable.
          </p>
        </div>

        <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Opening Hours (Optional)
            </label>
            <input
              type="text"
              value={form.openingHours ?? ""}
              onChange={(e) =>
                setForm({ ...form, openingHours: e.target.value || null })
              }
              placeholder="e.g. Daily 7:00 AM – 9:00 PM"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Phone Number (Optional)
            </label>
            <input
              type="tel"
              value={form.phone ?? ""}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value || null })
              }
              placeholder="e.g. +251 91 123 4567"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-3">
          <h4 className="text-sm font-bold text-slate-800">
            Social Links (Optional)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                value={form.instagramUrl ?? ""}
                onChange={(e) =>
                  setForm({ ...form, instagramUrl: e.target.value || null })
                }
                placeholder="https://instagram.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Telegram URL
              </label>
              <input
                type="url"
                value={form.telegramUrl ?? ""}
                onChange={(e) =>
                  setForm({ ...form, telegramUrl: e.target.value || null })
                }
                placeholder="https://t.me/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                TikTok URL
              </label>
              <input
                type="url"
                value={form.tiktokUrl ?? ""}
                onChange={(e) =>
                  setForm({ ...form, tiktokUrl: e.target.value || null })
                }
                placeholder="https://tiktok.com/@..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="pt-2">
          <ImageUploader
            label="Oasis Coffee Logo"
            value={form.logoUrl}
            onChange={(url) =>
              setForm({ ...form, logoUrl: url || "/images/oasis-logo.svg" })
            }
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Website Settings"}
        </button>
      </form>

      {/* Admin Password Section */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-slate-700" />
          <h3 className="font-bold text-slate-900">Change Admin Password</h3>
        </div>

        {pwErr && (
          <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3.5 py-2">
            {pwErr}
          </p>
        )}
        {pwMsg && (
          <p className="text-sm text-emerald-700 bg-emerald-50 rounded-xl px-3.5 py-2">
            {pwMsg}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              New Password (8+ chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pwSaving}
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {pwSaving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
