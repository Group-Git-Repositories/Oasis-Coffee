"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2, X } from "lucide-react";
import type { AdminCategory } from "./MenuTab";

export function CategoriesTab({
  categories,
  onRefresh,
}: {
  categories: AdminCategory[];
  onRefresh: () => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Safe delete state
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);
  const [reassignToId, setReassignToId] = useState<string>("");
  const [actionError, setActionError] = useState("");

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setError("");
    setModalOpen(true);
  };

  const openEdit = (cat: AdminCategory) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description || "");
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch(
        editing
          ? `/api/admin/categories/${editing.id}`
          : "/api/admin/categories",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim() || null,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save category");
        return;
      }
      setModalOpen(false);
      await onRefresh();
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  };

  const moveCategory = async (index: number, direction: -1 | 1) => {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= categories.length) return;
    setActionError("");
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(swapIdx, 0, moved);

    try {
      const res = await fetch("/api/admin/categories/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((c) => c.id) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "Failed to reorder categories");
        return;
      }
      await onRefresh();
    } catch {
      setActionError("Network error while reordering categories");
    }
  };

  const openDelete = (cat: AdminCategory) => {
    setActionError("");
    setDeleteTarget(cat);
    const other = categories.find((c) => c.id !== cat.id);
    setReassignToId(other ? String(other.id) : "delete-products");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError("");
    const count = deleteTarget._count?.products ?? 0;
    let query = "";
    if (count > 0) {
      query =
        reassignToId === "delete-products"
          ? "?forceDeleteProducts=true"
          : `?reassignToId=${reassignToId}`;
    }

    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}${query}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "Failed to delete category");
        return;
      }
      setDeleteTarget(null);
      await onRefresh();
    } catch {
      setActionError("Network error while deleting category");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Categories</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize your menu into horizontal scrollable categories.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 shadow-xs">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="p-4 sm:p-5 flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-semibold text-slate-900">{cat.name}</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                  {cat._count?.products ?? 0} products
                </span>
              </div>
              {cat.description && (
                <p className="text-xs text-slate-500 mt-1">{cat.description}</p>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => moveCategory(idx, -1)}
                disabled={idx === 0}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => moveCategory(idx, 1)}
                disabled={idx === categories.length - 1}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openDelete(cat)}
                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {categories.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-500">
            No categories yet.
          </p>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editing ? "Edit Category" : "New Category"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <p className="mb-3 text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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

      {/* Safe Delete Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6">
            <h3 className="text-lg font-bold text-slate-900">
              Delete &ldquo;{deleteTarget.name}&rdquo;?
            </h3>

            {(deleteTarget._count?.products ?? 0) > 0 ? (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-slate-600">
                  This category has{" "}
                  <span className="font-semibold">
                    {deleteTarget._count?.products}
                  </span>{" "}
                  product(s). Choose how to handle them:
                </p>
                <select
                  value={reassignToId}
                  onChange={(e) => setReassignToId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
                >
                  {categories
                    .filter((c) => c.id !== deleteTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        Move products to &ldquo;{c.name}&rdquo;
                      </option>
                    ))}
                  <option value="delete-products">
                    Permanently delete all products in this category
                  </option>
                </select>
              </div>
            ) : (
              <p className="text-sm text-slate-600 mt-2">
                This category has no products and can be safely removed.
              </p>
            )}

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
