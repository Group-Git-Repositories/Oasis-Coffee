"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Trash2, X } from "lucide-react";
import type { GalleryItem } from "@/types/site";
import { ImageUploader } from "./ImageUploader";

export function GalleryTab({
  images,
  onRefresh,
}: {
  images: GalleryItem[];
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const handleMultiUpload = async (urls: string[]) => {
    if (urls.length === 0) return;
    setActionError("");
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: urls.map((url) => ({ imageUrl: url })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "Failed to add gallery images");
        return;
      }
      await onRefresh();
    } catch {
      setActionError("Network error while adding gallery images");
    }
  };

  const openEdit = (item: GalleryItem) => {
    setActionError("");
    setEditing(item);
    setTitle(item.title || "");
    setCaption(item.caption || "");
    setImageUrl(item.imageUrl);
  };

  const closeEditModal = () => {
    if (
      editing &&
      imageUrl &&
      imageUrl !== editing.imageUrl &&
      imageUrl.startsWith("/api/uploads/")
    ) {
      void fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: imageUrl }),
      }).catch(() => {});
    }
    setEditing(null);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/gallery/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || null,
          caption: caption.trim() || null,
          imageUrl,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "Failed to update gallery image");
        return;
      }
      setEditing(null);
      await onRefresh();
    } catch {
      setActionError("Network error while updating gallery image");
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteImage = async () => {
    if (!deleteTarget) return;
    setActionError("");
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/gallery/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "Failed to delete gallery image");
        return;
      }
      setDeleteTarget(null);
      await onRefresh();
    } catch {
      setActionError("Network error while deleting gallery image");
    } finally {
      setDeleting(false);
    }
  };

  const moveImage = async (index: number, direction: -1 | 1) => {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= images.length) return;
    setActionError("");
    const reordered = [...images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(swapIdx, 0, moved);

    try {
      const res = await fetch("/api/admin/gallery/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((i) => i.id) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "Failed to reorder gallery images");
        return;
      }
      await onRefresh();
    } catch {
      setActionError("Network error while reordering gallery images");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Photo Gallery</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Upload multiple photos, add captions, replace, or reorder.
          </p>
        </div>
        <ImageUploader
          label=""
          multiple
          onMultiUpload={handleMultiUpload}
        />
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {images.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs flex flex-col"
          >
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <img
                src={item.imageUrl}
                alt={item.title || "Gallery photo"}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="font-semibold text-sm text-slate-900">
                  {item.title || "Untitled photo"}
                </p>
                {item.caption && (
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {item.caption}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveImage(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(idx, 1)}
                    disabled={idx === images.length - 1}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Edit Gallery Image
              </h3>
              <button
                type="button"
                onClick={closeEditModal}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveEdit} className="space-y-4">
              <ImageUploader
                label="Photo"
                value={imageUrl}
                onChange={(url) => url && setImageUrl(url)}
              />
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Title (Optional)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Caption (Optional)
                </label>
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl p-6">
            <h3 className="text-lg font-bold text-slate-900">
              Delete Gallery Image?
            </h3>
            <p className="text-sm text-slate-600 mt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold">
                {deleteTarget.title || "this photo"}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteImage}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
