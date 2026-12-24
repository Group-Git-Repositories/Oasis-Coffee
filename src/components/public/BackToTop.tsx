"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-5 right-5 z-30 p-3.5 rounded-full bg-[var(--forest)] hover:bg-[var(--forest-hover)] text-[#FAF6EE] shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer animate-modal-in"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
