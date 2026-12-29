"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "menu", label: "Menu" },
  { id: "gallery", label: "Gallery" },
  { id: "about", label: "About" },
];

const SCROLL_THRESHOLD = 40;

interface DockCoords {
  heroX: number;
  heroY: number;
  navX: number;
  navY: number;
  navScale: number;
}

export function Navbar({
  shopName,
  logoUrl,
}: {
  shopName: string;
  logoUrl: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dockCoords, setDockCoords] = useState<DockCoords | null>(null);
  const [animateDock, setAnimateDock] = useState(false);

  const scrolledRef = useRef(false);
  const transitionTimerRef = useRef<number | null>(null);

  const measureSlots = useCallback(() => {
    const heroEl = document.getElementById("hero-logo-slot");
    const navEl = document.getElementById("navbar-logo-slot");
    if (!heroEl || !navEl) return;

    const heroRect = heroEl.getBoundingClientRect();
    const navRect = navEl.getBoundingClientRect();
    if (heroRect.width === 0 || navRect.width === 0) return;

    setDockCoords({
      heroX: heroRect.left,
      heroY: heroRect.top,
      navX: navRect.left,
      navY: navRect.top,
      navScale: navRect.width / heroRect.width,
    });
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const initialScrolled = window.scrollY > SCROLL_THRESHOLD;
    scrolledRef.current = initialScrolled;
    setScrolled(initialScrolled);
    measureSlots();

    const fallback = document.getElementById("hero-logo-fallback");
    if (fallback) {
      fallback.classList.add("opacity-0", "pointer-events-none");
    }

    let rafId = 0;
    const handleScroll = () => {
      const nextScrolled = window.scrollY > SCROLL_THRESHOLD;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        if (!nextScrolled) {
          measureSlots();
        }
        setAnimateDock(!reducedMotion);
        setScrolled(nextScrolled);

        if (transitionTimerRef.current !== null) {
          window.clearTimeout(transitionTimerRef.current);
        }
        transitionTimerRef.current = window.setTimeout(() => {
          setAnimateDock(false);
          measureSlots();
        }, 720);
      } else if (!nextScrolled) {
        // Keep floating logo aligned 1:1 with hero slot between 0 and 40px scroll
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(measureSlots);
      }
    };

    const handleResize = () => {
      setAnimateDock(false);
      measureSlots();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [measureSlots]);

  useEffect(() => {
    if (!mobileOpen) return;

    const closeOnScroll = () => setMobileOpen(false);
    window.addEventListener("scroll", closeOnScroll, { passive: true });
    window.addEventListener("touchmove", closeOnScroll, { passive: true });
    window.addEventListener("wheel", closeOnScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", closeOnScroll);
      window.removeEventListener("touchmove", closeOnScroll);
      window.removeEventListener("wheel", closeOnScroll);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const resolvedLogo = logoUrl || "/images/oasis-logo.svg";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 ${
          mobileOpen && !scrolled ? "z-50" : "z-40"
        } transition-[background-color,box-shadow] duration-300 ${
          scrolled
            ? "bg-[var(--bg-primary)]/85 backdrop-blur-md shadow-sm"
            : "bg-gradient-to-b from-black/55 to-transparent bg-no-repeat"
        }`}
      >
        <div className="relative py-3">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          {/* Top-Left Area: Left Theme Toggle (at scrollY=0) <-> Docked Brand Logo + Title (when scrolled) */}
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-hidden={scrolled}
              tabIndex={scrolled ? -1 : 0}
              className={`absolute left-0 top-0 z-10 w-10 h-10 rounded-full flex items-center justify-center bg-white/15 text-[#FAF6EE] hover:bg-white/25 transition-all duration-200 cursor-pointer ${
                scrolled
                  ? "opacity-0 scale-75 pointer-events-none"
                  : "opacity-100 scale-100 pointer-events-auto"
              }`}
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("home");
              }}
              aria-label={`${shopName} Home`}
              tabIndex={scrolled ? 0 : -1}
              className={`flex items-center gap-2.5 group focus:outline-none ${
                scrolled ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              {/* Reserved 40x40 target slot for the docking logo */}
              <div
                id="navbar-logo-slot"
                className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center"
              >
                {!dockCoords && scrolled && (
                  <img
                    src={resolvedLogo}
                    alt={shopName}
                    className="w-10 h-10 rounded-full object-cover shadow-sm"
                  />
                )}
              </div>
              <span
                className={`font-display text-lg sm:text-xl font-bold tracking-tight transition-all duration-500 ${
                  scrolled
                    ? "opacity-100 translate-x-0 delay-150 text-[var(--text-primary)]"
                    : "opacity-0 -translate-x-2 text-[#FAF6EE]"
                }`}
              >
                {shopName}
              </span>
            </a>
          </div>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? scrolled
                        ? "bg-[var(--forest)] text-[#FAF6EE] shadow-sm"
                        : "bg-[#FAF6EE] text-[#1F2421] shadow-sm"
                      : scrolled
                        ? "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                        : "text-[#FAF6EE]/90 hover:text-white hover:bg-white/15"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-hidden={!scrolled}
              tabIndex={scrolled ? 0 : -1}
              className={`h-10 rounded-full flex items-center justify-center overflow-hidden bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--border-color)] transition-all duration-300 cursor-pointer ${
                scrolled
                  ? "w-10 ml-2 opacity-100 scale-100 delay-150 pointer-events-auto"
                  : "w-0 ml-0 opacity-0 scale-75 pointer-events-none"
              }`}
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4 shrink-0" />
              ) : (
                <Sun className="w-4 h-4 shrink-0" />
              )}
            </button>
          </nav>

          {/* Mobile Controls */}
          <div
            className={`flex md:hidden items-center transition-all duration-300 ${
              scrolled ? "gap-2" : "gap-0"
            }`}
          >
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-hidden={!scrolled}
              tabIndex={scrolled ? 0 : -1}
              className={`h-10 rounded-full flex items-center justify-center overflow-hidden bg-[var(--bg-secondary)] text-[var(--text-primary)] transition-all duration-300 ${
                scrolled
                  ? "w-10 opacity-100 scale-100 delay-150 pointer-events-auto"
                  : "w-0 opacity-0 scale-75 pointer-events-none"
              }`}
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4 shrink-0" />
              ) : (
                <Sun className="w-4 h-4 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                scrolled
                  ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                  : "bg-white/15 text-[#FAF6EE]"
              }`}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
          </div>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[var(--border-color)] transition-opacity duration-300 ${
              scrolled ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileOpen && (
          <div className="md:hidden mt-2 mx-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] shadow-xl p-3 animate-modal-in">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                      isActive
                        ? "bg-[var(--forest)] text-[#FAF6EE]"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Floating Shared Brand Logo (Hero centerpiece -> Navbar top-left) */}
      {dockCoords && (
        <a
          id="floating-brand-logo"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("home");
          }}
          aria-label={`${shopName} Home`}
          style={{
            transformOrigin: "top left",
            transform: scrolled
              ? `translate3d(${dockCoords.navX}px, ${dockCoords.navY}px, 0) scale(${dockCoords.navScale})`
              : `translate3d(${dockCoords.heroX}px, ${dockCoords.heroY}px, 0) scale(1)`,
            filter: scrolled
              ? "drop-shadow(0 1px 3px rgba(0, 0, 0, 0.18))"
              : "drop-shadow(0 12px 26px rgba(0, 0, 0, 0.42))",
          }}
          className={`fixed top-0 left-0 z-[41] w-32 h-32 sm:w-40 sm:h-40 rounded-full block cursor-pointer focus:outline-none ${
            animateDock
              ? "transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : ""
          }`}
        >
          <img
            src={resolvedLogo}
            alt={shopName}
            className="w-full h-full rounded-full object-cover"
          />
        </a>
      )}
    </>
  );
}
