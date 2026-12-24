"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Coffee,
  ExternalLink,
  Images,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { OverviewTab, type OverviewStats } from "@/components/admin/OverviewTab";
import {
  MenuTab,
  type AdminCategory,
  type AdminProduct,
} from "@/components/admin/MenuTab";
import { CategoriesTab } from "@/components/admin/CategoriesTab";
import { GalleryTab } from "@/components/admin/GalleryTab";
import { HomepageTab } from "@/components/admin/HomepageTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import type {
  GalleryItem,
  HomepageData,
  WebsiteSettingsData,
} from "@/types/site";

type TabId =
  | "overview"
  | "menu"
  | "categories"
  | "gallery"
  | "homepage"
  | "settings";

const SIDEBAR_ITEMS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "menu", label: "Menu Products", icon: Coffee },
  { id: "categories", label: "Categories", icon: Layers },
  { id: "gallery", label: "Gallery", icon: Images },
  { id: "homepage", label: "Homepage", icon: LayoutTemplate },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminUsername, setAdminUsername] = useState("admin");

  const [stats, setStats] = useState<OverviewStats>({
    totalProducts: 0,
    totalCategories: 0,
    totalGalleryImages: 0,
    availableProducts: 0,
    unavailableProducts: 0,
  });
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [homepage, setHomepage] = useState<HomepageData | null>(null);
  const [settings, setSettings] = useState<WebsiteSettingsData | null>(null);

  const refreshOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.ok) setStats(await res.json());
  }, []);

  const refreshCategories = useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    if (res.ok) setCategories((await res.json()).categories || []);
  }, []);

  const refreshProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) setProducts((await res.json()).products || []);
  }, []);

  const refreshGallery = useCallback(async () => {
    const res = await fetch("/api/admin/gallery");
    if (res.ok) setGallery((await res.json()).images || []);
  }, []);

  const refreshHomepage = useCallback(async () => {
    const res = await fetch("/api/admin/homepage");
    if (res.ok) setHomepage((await res.json()).homepage || null);
  }, []);

  const refreshSettings = useCallback(async () => {
    const res = await fetch("/api/admin/settings");
    if (res.ok) setSettings((await res.json()).settings || null);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) {
        router.push("/admin/login");
        return;
      }
      const meData = await meRes.json();
      if (meData.admin?.username) {
        setAdminUsername(meData.admin.username);
      }

      await Promise.all([
        refreshOverview(),
        refreshCategories(),
        refreshProducts(),
        refreshGallery(),
        refreshHomepage(),
        refreshSettings(),
      ]);
    } finally {
      setLoading(false);
    }
  }, [
    router,
    refreshOverview,
    refreshCategories,
    refreshProducts,
    refreshGallery,
    refreshHomepage,
    refreshSettings,
  ]);

  const refreshMenuSection = useCallback(async () => {
    await Promise.all([refreshProducts(), refreshCategories(), refreshOverview()]);
  }, [refreshProducts, refreshCategories, refreshOverview]);

  const refreshGallerySection = useCallback(async () => {
    await Promise.all([refreshGallery(), refreshOverview()]);
  }, [refreshGallery, refreshOverview]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600 text-sm">
        Loading Oasis Coffee Admin...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-slate-900 text-slate-200 shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-white text-sm">Oasis Coffee</p>
            <p className="text-[11px] text-slate-400">Admin CMS</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            <span>View Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-red-300 hover:bg-red-500/10 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out ({adminUsername})
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-slate-800 text-sm sm:text-base capitalize">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-64 bg-slate-900 text-slate-200 flex flex-col h-full z-10">
              <div className="p-5 border-b border-slate-800 flex items-center justify-between">
                <span className="font-bold text-white">Oasis Admin</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-4 space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        active
                          ? "bg-emerald-600 text-white"
                          : "text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Active Tab Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeTab === "overview" && (
            <OverviewTab stats={stats} onNavigate={(t) => setActiveTab(t)} />
          )}
          {activeTab === "menu" && (
            <MenuTab
              products={products}
              categories={categories}
              onRefresh={refreshMenuSection}
            />
          )}
          {activeTab === "categories" && (
            <CategoriesTab
              categories={categories}
              onRefresh={refreshMenuSection}
            />
          )}
          {activeTab === "gallery" && (
            <GalleryTab images={gallery} onRefresh={refreshGallerySection} />
          )}
          {activeTab === "homepage" && homepage && (
            <HomepageTab initialData={homepage} onRefresh={refreshHomepage} />
          )}
          {activeTab === "settings" && settings && (
            <SettingsTab initialSettings={settings} onRefresh={refreshSettings} />
          )}
        </main>
      </div>
    </div>
  );
}
