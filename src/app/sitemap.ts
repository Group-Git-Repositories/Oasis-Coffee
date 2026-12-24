import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  let lastModified = new Date();

  try {
    const [homepage, settings] = await Promise.all([
      prisma.homepageContent.findUnique({
        where: { id: 1 },
        select: { updatedAt: true },
      }),
      prisma.websiteSettings.findUnique({
        where: { id: 1 },
        select: { updatedAt: true },
      }),
    ]);

    const dates = [homepage?.updatedAt, settings?.updatedAt].filter(
      (d): d is Date => Boolean(d)
    );
    if (dates.length > 0) {
      lastModified = new Date(Math.max(...dates.map((d) => d.getTime())));
    }
  } catch {
    // Fallback to current timestamp if DB is unavailable during static analysis
  }

  return [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
