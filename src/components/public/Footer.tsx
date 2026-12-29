import React from "react";
import { Phone, Send } from "lucide-react";
import type { WebsiteSettingsData } from "@/types/site";

export function Footer({ settings }: { settings: WebsiteSettingsData }) {
  const year = new Date().getFullYear();
  const hasSocials =
    Boolean(settings.instagramUrl) ||
    Boolean(settings.telegramUrl) ||
    Boolean(settings.tiktokUrl) ||
    Boolean(settings.phone);

  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/50 py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        {/* Fixed RohaDev Branding */}
        <a
          href="https://main-website-portfolio-sandy.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="sm:order-2 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-xs hover:border-[var(--forest)]/60 hover:shadow-sm transition-all group"
        >
          <img
            src="/images/rohadev-logo.jpg"
            alt="RohaDev"
            className="w-9 h-9 object-contain rounded-md bg-white p-0.5 shrink-0"
          />
          <div className="text-left">
            <p className="text-xs font-bold tracking-wide text-[var(--text-primary)] group-hover:text-[var(--forest)] transition-colors">
              Developed by RohaDev
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              From Timeless Roots to Future Tech
            </p>
          </div>
        </a>

        <div className="sm:order-1">
          <p className="font-display font-bold text-lg text-[var(--text-primary)]">
            {settings.shopName}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            &copy; {year} {settings.shopName}. All rights reserved.
          </p>

          {hasSocials && (
            <div className="flex items-center justify-center sm:justify-start gap-2.5 mt-3">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--forest)] hover:border-[var(--forest)]/60 transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              )}
              {settings.telegramUrl && (
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Telegram"
                  className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--forest)] hover:border-[var(--forest)]/60 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </a>
              )}
              {settings.tiktokUrl && (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--forest)] hover:border-[var(--forest)]/60 transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                  </svg>
                </a>
              )}
              {settings.phone && (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  aria-label="Call Oasis Coffee"
                  className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--forest)] hover:border-[var(--forest)]/60 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
