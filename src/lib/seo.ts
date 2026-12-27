import type {
  CategoryWithProducts,
  GalleryItem,
  HomepageData,
  WebsiteSettingsData,
} from "@/types/site";

export function getSiteUrl(): string {
  const envUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined) ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ||
    "http://localhost:3005";

  const trimmed = envUrl.trim().replace(/\/+$/, "");
  try {
    return new URL(trimmed).toString().replace(/\/+$/, "");
  } catch {
    return "http://localhost:3005";
  }
}

export function toAbsoluteUrl(pathOrUrl: string, siteUrl = getSiteUrl()): string {
  if (!pathOrUrl) return siteUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteUrl}${normalizedPath}`;
}

export function extractCoordinatesFromMapsUrl(
  url?: string | null
): { latitude: number; longitude: number } | null {
  if (!url) return null;

  // Prefer the last !3dLAT!4dLNG pair (actual place pin when a URL also includes a search origin)
  const pinMatches = Array.from(
    url.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g)
  );
  if (pinMatches.length > 0) {
    const last = pinMatches[pinMatches.length - 1];
    const latitude = Number(last[1]);
    const longitude = Number(last[2]);
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      return { latitude, longitude };
    }
  }

  const atMatch = url.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const latitude = Number(atMatch[1]);
    const longitude = Number(atMatch[2]);
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      return { latitude, longitude };
    }
  }

  return null;
}

export function hasCustomBusinessAddress(address?: string | null): boolean {
  return Boolean(address) && !address!.startsWith("Editable in Admin");
}

export function buildCafeJsonLd({
  siteUrl,
  settings,
  homepage,
  categories,
  gallery,
}: {
  siteUrl: string;
  settings: WebsiteSettingsData;
  homepage: HomepageData;
  categories: CategoryWithProducts[];
  gallery: GalleryItem[];
}) {
  const sameAs = [
    settings.instagramUrl,
    settings.telegramUrl,
    settings.tiktokUrl,
  ].filter((v): v is string => Boolean(v && v.trim()));

  const imageUrls = Array.from(
    new Set(
      [
        homepage.heroImageUrl,
        homepage.aboutImageUrl,
        ...gallery.map((g) => g.imageUrl),
      ]
        .filter(Boolean)
        .map((img) => toAbsoluteUrl(img, siteUrl))
    )
  );

  const geo = extractCoordinatesFromMapsUrl(settings.googleMapsUrl);
  const customAddress = hasCustomBusinessAddress(settings.address);

  const menuSections = categories
    .filter((cat) => cat.products.length > 0)
    .map((cat) => ({
      "@type": "MenuSection",
      name: cat.name,
      ...(cat.description ? { description: cat.description } : {}),
      hasMenuItem: cat.products.map((product) => ({
        "@type": "MenuItem",
        name: product.name,
        ...(product.description ? { description: product.description } : {}),
        ...(product.imageUrl
          ? { image: toAbsoluteUrl(product.imageUrl, siteUrl) }
          : {}),
        offers: {
          "@type": "Offer",
          price: String(product.price),
          priceCurrency: "ETB",
          availability: "https://schema.org/InStock",
        },
      })),
    }));

  const websiteSchema = {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: settings.shopName,
    url: `${siteUrl}/`,
    publisher: {
      "@id": `${siteUrl}/#cafe`,
    },
  };

  const cafeSchema = {
    "@type": "CafeOrCoffeeShop",
    "@id": `${siteUrl}/#cafe`,
    name: settings.shopName,
    description: homepage.heroSubtext || homepage.aboutText,
    url: siteUrl,
    image: imageUrls,
    logo: toAbsoluteUrl(settings.logoUrl || "/images/oasis-logo.svg", siteUrl),
    servesCuisine: ["Coffee", "Specialty Tea", "Iced Drinks", "Mojitos"],
    priceRange: "ETB",
    ...(customAddress
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.address,
            addressLocality: "Addis Ababa",
            addressCountry: "ET",
          },
        }
      : {}),
    ...(geo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: geo.latitude,
            longitude: geo.longitude,
          },
        }
      : {}),
    ...(settings.googleMapsUrl ? { hasMap: settings.googleMapsUrl } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.openingHours ? { openingHours: settings.openingHours } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(menuSections.length > 0
      ? {
          hasMenu: {
            "@type": "Menu",
            name: `${settings.shopName} Menu`,
            hasMenuSection: menuSections,
          },
        }
      : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [websiteSchema, cafeSchema],
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
