"use client";

import React from "react";
import {
  CheckCircle2,
  Coffee,
  FolderPlus,
  ImagePlus,
  Images,
  Layers,
  LayoutTemplate,
  PlusCircle,
  XCircle,
} from "lucide-react";

export interface OverviewStats {
  totalProducts: number;
  totalCategories: number;
  totalGalleryImages: number;
  availableProducts: number;
  unavailableProducts: number;
}

export function OverviewTab({
  stats,
  onNavigate,
}: {
  stats: OverviewStats;
  onNavigate: (tab: "menu" | "categories" | "gallery" | "homepage") => void;
}) {
  const cards = [
    {
      label: "Total Menu Products",
      value: stats.totalProducts,
      icon: Coffee,
      accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
    },
    {
      label: "Available Products",
      value: stats.availableProducts,
      icon: CheckCircle2,
      accent: "text-teal-600 bg-teal-50 border-teal-200",
    },
    {
      label: "Unavailable Products",
      value: stats.unavailableProducts,
      icon: XCircle,
      accent: "text-amber-600 bg-amber-50 border-amber-200",
    },
    {
      label: "Total Categories",
      value: stats.totalCategories,
      icon: Layers,
      accent: "text-indigo-600 bg-indigo-50 border-indigo-200",
    },
    {
      label: "Gallery Images",
      value: stats.totalGalleryImages,
      icon: Images,
      accent: "text-rose-600 bg-rose-50 border-rose-200",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Dashboard Overview</h2>
        <p className="text-sm text-slate-500 mt-1">
          Live statistics from your Oasis Coffee database.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs"
            >
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${card.accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate("menu")}
            className="flex items-center gap-3 p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm transition-all text-left cursor-pointer"
          >
            <PlusCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Add / Edit Products
              </p>
              <p className="text-xs text-slate-500">Manage prices &amp; stock</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("categories")}
            className="flex items-center gap-3 p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm transition-all text-left cursor-pointer"
          >
            <FolderPlus className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Manage Categories
              </p>
              <p className="text-xs text-slate-500">Create or reorder</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("gallery")}
            className="flex items-center gap-3 p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm transition-all text-left cursor-pointer"
          >
            <ImagePlus className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Upload Gallery
              </p>
              <p className="text-xs text-slate-500">Add shop photos</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("homepage")}
            className="flex items-center gap-3 p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-sm transition-all text-left cursor-pointer"
          >
            <LayoutTemplate className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Edit Homepage
              </p>
              <p className="text-xs text-slate-500">Hero &amp; About story</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
