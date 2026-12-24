import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    const [
      totalProducts,
      totalCategories,
      totalGalleryImages,
      availableProducts,
      unavailableProducts,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.galleryImage.count(),
      prisma.product.count({ where: { isAvailable: true } }),
      prisma.product.count({ where: { isAvailable: false } }),
    ]);

    return NextResponse.json({
      totalProducts,
      totalCategories,
      totalGalleryImages,
      availableProducts,
      unavailableProducts,
    });
  } catch (error) {
    return handleAdminError(error, "Failed to load dashboard overview");
  }
}
