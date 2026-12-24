"use client";

import React, { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";

export function ImageUploader({
  value,
  onChange,
  label = "Image",
  multiple = false,
  onMultiUpload,
  compact = false,
}: {
  value?: string | null;
  onChange?: (url: string | null) => void;
  label?: string;
  multiple?: boolean;
  onMultiUpload?: (urls: string[]) => void;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadedUrlsRef = useRef<Set<string>>(new Set());
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const cleanupIfUnsaved = (url: string | null | undefined) => {
    if (!url || !uploadedUrlsRef.current.has(url)) return;
    uploadedUrlsRef.current.delete(url);
    void fetch("/api/admin/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    }).catch(() => {});
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("file", f));

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      if (multiple && onMultiUpload) {
        onMultiUpload(data.urls || []);
      } else if (onChange && data.urls?.[0]) {
        cleanupIfUnsaved(value);
        uploadedUrlsRef.current.add(data.urls[0]);
        onChange(data.urls[0]);
      }
    } catch {
      setError("Failed to upload image");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!multiple && value && (
          <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple={multiple}
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-colors cursor-pointer disabled:opacity-60 ${
              compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
            }`}
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>
              {uploading
                ? "Uploading..."
                : multiple
                  ? "Select Images"
                  : value
                    ? "Replace Image"
                    : "Upload Image"}
            </span>
          </button>

          {!multiple && value && onChange && (
            <button
              type="button"
              onClick={() => {
                cleanupIfUnsaved(value);
                onChange(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      <p className="text-[11px] text-slate-400">
        PNG, JPG, WebP, or AVIF up to 8 MB.
      </p>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
