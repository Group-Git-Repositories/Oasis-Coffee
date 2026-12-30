"use client";

import React from "react";
import { ArrowDown, Coffee } from "lucide-react";
import type { HomepageData } from "@/types/site";

export function HeroSection({
  homepage,
  shopName,
  logoUrl,
}: {
  homepage: HomepageData;
  shopName: string;
  logoUrl: string;
}) {
  const handleExplore = () => {
    const el = document.getElementById("menu");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const ellipsisMatch = homepage.heroHeadline.match(/^(.*?\.\.\.)\s+(.+)$/);

  return (
    <section
      id="home"
      className="relative min-h-dvh flex items-center justify-center overflow-hidden"
    >
      {/* Background Photograph */}
      <img
        src={homepage.heroImageUrl}
        alt={`${shopName} interior`}
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] blur-[1px] brightness-110"
      />

      {/* Light Atmospheric Gradient Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(20, 29, 23, 0.40) 0%, rgba(24, 18, 14, 0.26) 50%, rgba(24, 18, 14, 0.48) 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center pt-14 pb-12">
        {/* Center Logo Slot (docked into Navbar on scroll) */}
        <div
          id="hero-logo-slot"
          className="w-32 h-32 sm:w-40 sm:h-40 mx-auto mb-5 rounded-full flex items-center justify-center"
        >
          <img
            id="hero-logo-fallback"
            src={logoUrl || "/images/oasis-logo.svg"}
            alt={shopName}
            className="w-full h-full rounded-full object-cover shadow-2xl transition-opacity duration-150"
          />
        </div>

        <div className="animate-fade-up">
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold text-[#FAF6EE] leading-[1.08] tracking-tight mb-5 drop-shadow-sm">
            {ellipsisMatch ? (
              <>
                {ellipsisMatch[1]} <br className="sm:hidden" />
                {ellipsisMatch[2]}
              </>
            ) : (
              homepage.heroHeadline
            )}
          </h1>

          <p className="max-w-xl mx-auto text-base sm:text-lg md:text-xl text-[#FAF6EE]/95 leading-relaxed mb-9 font-normal drop-shadow-sm">
            {homepage.heroSubtext}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleExplore}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#2D4A36] hover:bg-[#385C43] text-[#FAF6EE] font-semibold text-base shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Coffee className="w-5 h-5" />
              <span>Explore Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <button
        type="button"
        onClick={handleExplore}
        aria-label="Scroll to menu"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 p-2.5 rounded-full text-[#FAF6EE]/75 hover:text-[#FAF6EE] animate-bounce cursor-pointer"
      >
        <ArrowDown className="w-5 h-5" />
      </button>
    </section>
  );
}
