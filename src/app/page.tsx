import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/public/Navbar";
import { HeroSection } from "@/components/public/HeroSection";
import { MenuSection } from "@/components/public/MenuSection";
import { GallerySection } from "@/components/public/GallerySection";
import { AboutSection } from "@/components/public/AboutSection";
import { Footer } from "@/components/public/Footer";
import { BackToTop } from "@/components/public/BackToTop";
import { buildCafeJsonLd, getSiteUrl, serializeJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [homepage, settings, categories, gallery] = await Promise.all([
    prisma.homepageContent.findUnique({ where: { id: 1 } }),
    prisma.websiteSettings.findUnique({ where: { id: 1 } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        products: {
          where: { isAvailable: true },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        },
      },
    }),
    prisma.galleryImage.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  const safeHomepage = homepage ?? {
    heroHeadline: "But First ... Coffee",
    heroSubtext:
      "A quiet ritual in every cup — rich coffee, spiced teas, and refreshing cold drinks.",
    heroImageUrl: "/images/seed/hero-interior-murals.jpg",
    aboutTitle: "Oasis Coffee",
    aboutText:
      "Welcome to Oasis Coffee — a warm, student-friendly coffee shop.",
    aboutImageUrl: "/images/seed/oasis-sign.jpg",
  };

  const safeSettings = settings ?? {
    shopName: "Oasis Coffee",
    address: "Editable in Admin → Website Info",
    googleMapsUrl: null,
    openingHours: null,
    phone: null,
    instagramUrl: null,
    telegramUrl: null,
    tiktokUrl: null,
    logoUrl: "/images/oasis-logo.svg",
    defaultTheme: "light",
  };

  const jsonLd = buildCafeJsonLd({
    siteUrl: getSiteUrl(),
    settings: safeSettings,
    homepage: safeHomepage,
    categories,
    gallery,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Navbar shopName={safeSettings.shopName} logoUrl={safeSettings.logoUrl} />
      <main className="flex-1">
        <HeroSection
          homepage={safeHomepage}
          shopName={safeSettings.shopName}
          logoUrl={safeSettings.logoUrl}
        />
        <MenuSection categories={categories} />
        <GallerySection images={gallery} />
        <AboutSection
          homepage={safeHomepage}
          address={safeSettings.address}
          googleMapsUrl={safeSettings.googleMapsUrl}
          openingHours={safeSettings.openingHours}
          phone={safeSettings.phone}
        />
      </main>
      <Footer settings={safeSettings} />
      <BackToTop />
    </div>
  );
}
