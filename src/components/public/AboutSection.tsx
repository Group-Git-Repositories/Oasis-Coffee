"use client";

import React from "react";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import type { HomepageData } from "@/types/site";
import { CoffeeBeanSketch } from "@/components/HandDrawnAccents";
import { Reveal } from "./Reveal";

export function AboutSection({
  homepage,
  address,
  googleMapsUrl,
  openingHours,
  phone,
}: {
  homepage: HomepageData;
  address: string;
  googleMapsUrl?: string | null;
  openingHours?: string | null;
  phone?: string | null;
}) {
  const locationCardContent = (
    <>
      <div className="w-11 h-11 rounded-xl bg-[var(--forest)] text-[#FAF6EE] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
        <MapPin className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
          Visit Us
        </h3>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-1">
          {address}
        </p>
      </div>
      {googleMapsUrl && (
        <ExternalLink
          aria-hidden="true"
          className="w-4 h-4 text-[var(--forest)] shrink-0 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
        />
      )}
    </>
  );

  return (
    <section
      id="about"
      className="relative py-20 sm:py-28 px-4 sm:px-6 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Supporting Photograph */}
          <div className="lg:col-span-6">
            <Reveal>
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[var(--border-color)] bg-[var(--bg-card)] aspect-[4/3]">
                <img
                  src={homepage.aboutImageUrl}
                  alt={homepage.aboutTitle}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>
          </div>

          {/* Story & Location */}
          <div className="lg:col-span-6">
            <Reveal delay={120}>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--forest)] mb-3">
                <CoffeeBeanSketch className="w-5 h-5" />
                <span>Our Story</span>
              </div>

              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[var(--text-primary)] mb-5">
                {homepage.aboutTitle}
              </h2>

              <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed whitespace-pre-line mb-8">
                {homepage.aboutText}
              </p>

              {/* Location Card */}
              <div className="space-y-3">
                {googleMapsUrl ? (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${address} in Google Maps`}
                    className="group rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-[var(--forest)]/60 hover:shadow-md p-5 flex items-center gap-4 transition-all"
                  >
                    {locationCardContent}
                  </a>
                ) : (
                  <div className="rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-5 flex items-start gap-4">
                    {locationCardContent}
                  </div>
                )}

                {(openingHours || phone) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {openingHours && (
                      <div className="rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[var(--forest-muted)] text-[var(--forest)] flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                            Hours
                          </p>
                          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                            {openingHours}
                          </p>
                        </div>
                      </div>
                    )}

                    {phone && (
                      <a
                        href={`tel:${phone.replace(/\s+/g, "")}`}
                        className="group rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-[var(--forest)]/60 hover:shadow-sm p-4 flex items-center gap-3.5 transition-all"
                      >
                        <div className="w-10 h-10 rounded-xl bg-[var(--forest-muted)] text-[var(--forest)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Phone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                            Call Us
                          </p>
                          <p className="text-sm text-[var(--text-secondary)] mt-0.5 truncate">
                            {phone}
                          </p>
                        </div>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
