"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Coffee, Maximize2, Search, X } from "lucide-react";
import type { CategoryWithProducts, ProductItem } from "@/types/site";
import {
  CoffeeBeanSketch,
  CoffeeBranchIllustration,
} from "@/components/HandDrawnAccents";
import { Reveal } from "./Reveal";

export function MenuSection({
  categories,
}: {
  categories: CategoryWithProducts[];
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    if (!activeProduct && !lightboxImage) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxImage) {
          setLightboxImage(null);
        } else {
          setActiveProduct(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeProduct, lightboxImage]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCategories = useMemo(
    () => categories.filter((cat) => cat.products.length > 0),
    [categories]
  );

  const effectiveSelectedCategoryId =
    selectedCategoryId === "all" ||
    visibleCategories.some((cat) => cat.id === selectedCategoryId)
      ? selectedCategoryId
      : "all";

  const filteredCategories = useMemo(() => {
    return visibleCategories
      .filter((cat) =>
        effectiveSelectedCategoryId === "all"
          ? true
          : cat.id === effectiveSelectedCategoryId
      )
      .map((cat) => ({
        ...cat,
        products: cat.products.filter((product) =>
          normalizedQuery
            ? product.name.toLowerCase().includes(normalizedQuery)
            : true
        ),
      }))
      .filter((cat) => cat.products.length > 0);
  }, [visibleCategories, effectiveSelectedCategoryId, normalizedQuery]);

  const totalMatchingProducts = filteredCategories.reduce(
    (sum, cat) => sum + cat.products.length,
    0
  );

  const renderProductCard = (product: ProductItem) => (
    <button
      key={product.id}
      type="button"
      onClick={() => setActiveProduct(product)}
      className="group text-left rounded-2xl bg-[#F6F0E5] dark:bg-[#201813] border border-[#D7C9B4] dark:border-[#433328] p-4 sm:p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-[var(--forest)]/55 dark:hover:border-[var(--forest)]/60 transition-all duration-200 flex items-center gap-4 cursor-pointer"
    >
      {product.imageUrl ? (
        <div className="w-20 h-20 sm:w-22 sm:h-22 shrink-0 rounded-xl overflow-hidden bg-[var(--bg-secondary)]">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div className="w-12 h-12 shrink-0 rounded-xl bg-[var(--forest-muted)] text-[var(--forest)] flex items-center justify-center group-hover:scale-105 transition-transform">
          <Coffee className="w-5 h-5" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-heading text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--forest)] transition-colors truncate">
            {product.name}
          </h4>
          <span className="shrink-0 inline-flex items-center px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-[#E9C46A]/25 text-[var(--coffee)] border border-[var(--coffee)]/20">
            {product.price} ETB
          </span>
        </div>
        {product.description && (
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 line-clamp-2">
            {product.description}
          </p>
        )}
      </div>
    </button>
  );

  return (
    <section
      id="menu"
      className="relative scroll-mt-16 pt-6 pb-16 sm:pt-10 sm:pb-24 px-4 sm:px-6 oasis-texture overflow-hidden"
    >
      {/* Subtle Hand-Drawn Botanical Accent */}
      <CoffeeBranchIllustration className="block absolute -right-4 top-2 w-24 h-24 sm:-right-5 sm:top-4 sm:w-32 sm:h-32 lg:-right-6 lg:top-6 lg:w-44 lg:h-44 text-[var(--forest)] opacity-25 pointer-events-none" />

      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center max-w-xl mx-auto mb-7 sm:mb-9">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--forest-muted)]/75 border border-[var(--forest)]/15 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--forest)] mb-4">
              <CoffeeBeanSketch className="w-4 h-4" />
              Handcrafted Daily
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
              Our Menu
            </h2>
            <div
              aria-hidden="true"
              className="w-16 h-0.5 mx-auto my-4 rounded-full bg-gradient-to-r from-transparent via-[var(--coffee-light)] to-transparent"
            />
            <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed">
              Freshly brewed coffee and cold drinks, made to slow the day down.
            </p>
          </div>
        </Reveal>

        {/* Search & Horizontal Category Navigation */}
        <div className="space-y-4 mb-10">
          {/* Instant Search Bar */}
          <div className="max-w-md mx-auto relative">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coffee, tea, mojito..."
              aria-label="Search menu products"
              className="w-full pl-11 pr-10 py-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--forest)] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Horizontal Scrolling Category Pills */}
          <div
            className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 px-1 sm:justify-center"
            role="tablist"
            aria-label="Menu categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveSelectedCategoryId === "all"}
              onClick={() => setSelectedCategoryId("all")}
              className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                effectiveSelectedCategoryId === "all"
                  ? "bg-[var(--forest)] text-[#FAF6EE] shadow-md"
                  : "bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-[var(--forest)]"
              }`}
            >
              All Drinks
            </button>
            {visibleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={effectiveSelectedCategoryId === cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  effectiveSelectedCategoryId === cat.id
                    ? "bg-[var(--forest)] text-[#FAF6EE] shadow-md"
                    : "bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-[var(--forest)]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        {totalMatchingProducts === 0 ? (
          <div className="text-center py-16 px-6 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] max-w-lg mx-auto shadow-sm">
            <Coffee className="w-10 h-10 mx-auto text-[var(--coffee)] mb-3 opacity-80" />
            <h3 className="font-heading text-xl font-semibold text-[var(--text-primary)] mb-1">
              No drinks matched &ldquo;{searchQuery}&rdquo;
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Try another name like Espresso, Machiato, Spris, or Mojito.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategoryId("all");
              }}
              className="px-5 py-2 rounded-full bg-[var(--forest)] text-[#FAF6EE] text-sm font-medium cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : effectiveSelectedCategoryId === "all" ? (
          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredCategories
                .flatMap((category) => category.products)
                .map(renderProductCard)}
            </div>
          </Reveal>
        ) : (
          <div className="space-y-12">
            {filteredCategories.map((category) => (
              <Reveal key={category.id}>
                <div>
                  <div className="border-b border-[var(--border-color)] pb-3 mb-6">
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                        {category.description}
                      </p>
                    )}
                  </div>

                  {/* Responsive Cards: Image cards when imageUrl exists, sleek compact café cards otherwise */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    {category.products.map(renderProductCard)}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Popup */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[var(--bg-secondary)]">
              {activeProduct.imageUrl ? (
                <div className="relative group">
                  <img
                    src={activeProduct.imageUrl}
                    alt={activeProduct.name}
                    className="w-full h-64 sm:h-72 object-cover cursor-zoom-in"
                    onClick={() =>
                      setLightboxImage({
                        url: activeProduct.imageUrl!,
                        name: activeProduct.name,
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        url: activeProduct.imageUrl!,
                        name: activeProduct.name,
                      })
                    }
                    aria-label="Open larger image"
                    className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/60 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-black/80 transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Zoom
                  </button>
                </div>
              ) : (
                <div className="w-full h-44 flex flex-col items-center justify-center text-[var(--forest)] bg-[var(--forest-muted)]/60">
                  <Coffee className="w-12 h-12 mb-2 opacity-80" />
                  <span className="text-xs font-medium uppercase tracking-widest opacity-75">
                    Oasis Coffee Menu
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="Close product details"
                className="absolute top-3 right-3 p-2 rounded-full bg-black/55 text-white hover:bg-black/75 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between gap-4 mb-3">
                <h3
                  id="product-modal-title"
                  className="font-display text-2xl font-bold text-[var(--text-primary)]"
                >
                  {activeProduct.name}
                </h3>
                <span className="shrink-0 px-4 py-1.5 rounded-full text-sm font-bold bg-[var(--forest)] text-[#FAF6EE]">
                  {activeProduct.price} ETB
                </span>
              </div>

              {activeProduct.description ? (
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                  {activeProduct.description}
                </p>
              ) : (
                <p className="text-sm text-[var(--text-secondary)] italic mb-6">
                  Prepared fresh to order at Oasis Coffee.
                </p>
              )}

              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                className="w-full py-3 rounded-xl bg-[var(--bg-secondary)] hover:bg-[var(--border-color)] text-[var(--text-primary)] font-semibold text-sm transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Image Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage.url}
            alt={lightboxImage.name}
            className="max-w-full max-h-[88vh] rounded-2xl object-contain shadow-2xl animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
