import { NextResponse } from "next/server";
import { z } from "zod";

export function handleAdminError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    const code = (error as { code: string }).code;
    if (code === "P2025") {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }
    if (code === "P2002") {
      return NextResponse.json(
        { error: "A record with this value already exists" },
        { status: 409 }
      );
    }
    if (code === "P2003") {
      return NextResponse.json(
        { error: "Referenced record does not exist" },
        { status: 400 }
      );
    }
  }

  console.error(fallbackMessage, error);
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}

/**
 * Validates that an image URL is either a managed upload (/api/uploads/*.webp),
 * a local static asset (/images/... without path traversal), or an http(s) URL.
 */
export function isSafeImageUrl(value: string): boolean {
  if (/^\/api\/uploads\/[a-zA-Z0-9_-]+\.webp$/.test(value)) {
    return true;
  }
  if (value.startsWith("/images/") && !value.includes("..") && !value.includes("\\")) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Image URL is required")
  .max(500)
  .refine(isSafeImageUrl, {
    message: "Image URL must be an uploaded asset, /images/ path, or http(s) URL",
  });

export const optionalSafeImageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => val === "" || isSafeImageUrl(val), {
    message: "Image URL must be an uploaded asset, /images/ path, or http(s) URL",
  })
  .optional()
  .nullable();

/**
 * Validates that a URL points to a Google Maps location over http(s).
 */
export function isSafeGoogleMapsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    if (host === "maps.app.goo.gl") return true;
    if (host === "goo.gl" && path.startsWith("/maps")) return true;
    if (host.startsWith("maps.google.")) return true;
    if (
      (host === "google.com" ||
        host.startsWith("www.google.") ||
        host.startsWith("google.")) &&
      path.startsWith("/maps")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export const optionalGoogleMapsUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((val) => val === "" || isSafeGoogleMapsUrl(val), {
    message:
      "Please enter a valid Google Maps link (e.g. https://maps.app.goo.gl/... or https://www.google.com/maps/...)",
  })
  .optional()
  .nullable();

export const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (val === "") return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http(s) URL" }
  )
  .optional()
  .nullable();

export const optionalPhoneSchema = z
  .string()
  .trim()
  .max(40)
  .refine((val) => val === "" || /^[+\d\s().-]{5,40}$/.test(val), {
    message: "Please enter a valid phone number",
  })
  .optional()
  .nullable();
