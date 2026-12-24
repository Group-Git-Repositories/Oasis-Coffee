import React from "react";

export function CoffeeBranchIllustration({
  className = "w-24 h-24",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 98C36 80 54 62 96 24"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <path
        d="M44 72C34 65 29 53 34 45C44 47 50 58 44 72Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M64 53C56 44 54 31 61 24C70 28 73 41 64 53Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M52 65C64 70 76 68 82 59C73 53 61 55 52 65Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M74 44C86 47 97 43 102 34C93 30 82 33 74 44Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Coffee cherries */}
      <circle cx="48" cy="69" r="4.5" fill="#9E3B33" fillOpacity="0.85" />
      <circle cx="67" cy="50" r="4" fill="#9E3B33" fillOpacity="0.85" />
      <circle cx="77" cy="40" r="3.5" fill="#9E3B33" fillOpacity="0.85" />
    </svg>
  );
}

export function CoffeeBeanSketch({
  className = "w-8 h-8",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <ellipse
        cx="20"
        cy="20"
        rx="12"
        ry="15"
        transform="rotate(-22 20 20)"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M14 9C19 15 16 24 26 31"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
