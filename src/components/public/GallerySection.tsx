"use client";

import React, { useEffect, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/types/site";
import { Reveal } from "./Reveal";

export function GallerySection({ images }: { images: GalleryItem[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIndex(null);
      } else if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [selectedIndex, images.length]);

  if (images.length === 0) return null;

  const activeImage = selectedIndex !== null ? images[selectedIndex] : null;

  return (
    <section
      id="gallery"
      className="py-20 sm:py-28 px-4 sm:px-6 bg-[var(--bg-secondary)]/65"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--forest)] mb-2">
              <Camera className="w-3.5 h-3.5" />
              Inside Oasis
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[var(--text-primary)] mb-3">
              Moments &amp; Atmosphere
            </h2>
            <p className="text-[var(--text-secondary)] text-sm sm:text-base">
              Warm corners, hand-painted murals, and freshly poured cups.
            </p>
          </div>
        </Reveal>

        {/* Masonry + Responsive Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {images.map((item, idx) => (
            <Reveal key={item.id} delay={Math.min(idx * 60, 240)}>
              <button
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="group relative block w-full break-inside-avoid rounded-2xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer text-left"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title || "Oasis Coffee gallery"}
                  loading="lazy"
                  className="w-full h-auto object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                {(item.title || item.caption) && (
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                    {item.title && (
                      <p className="font-heading text-base font-semibold text-[#FAF6EE]">
                        {item.title}
                      </p>
                    )}
                    {item.caption && (
                      <p className="text-xs text-[#FAF6EE]/85 mt-0.5 line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                )}
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Gallery Lightbox */}
      {activeImage && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close gallery lightbox"
            className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex(
                    (selectedIndex - 1 + images.length) % images.length
                  );
                }}
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 z-10 p-3 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((selectedIndex + 1) % images.length);
                }}
                aria-label="Next image"
                className="absolute right-3 sm:right-6 z-10 p-3 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeImage.imageUrl}
              alt={activeImage.title || "Oasis Coffee"}
              className="max-h-[78vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 text-center text-[#FAF6EE] max-w-xl">
              {activeImage.title && (
                <h3 className="font-heading text-lg font-semibold">
                  {activeImage.title}
                </h3>
              )}
              {activeImage.caption && (
                <p className="text-sm text-[#FAF6EE]/80 mt-1">
                  {activeImage.caption}
                </p>
              )}
              <p className="text-xs text-[#FAF6EE]/50 mt-2">
                {selectedIndex + 1} / {images.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
