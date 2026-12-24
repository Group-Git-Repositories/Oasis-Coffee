import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError, safeImageUrlSchema } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

const createGallerySchema = z.object({
  items: z
    .array(
      z.object({
        imageUrl: safeImageUrlSchema,
        title: z.string().trim().max(120).optional().nullable(),
        caption: z.string().trim().max(300).optional().nullable(),
      })
    )
    .min(1),
});

export async function GET() {
  try {
    await requireAdmin();
    const images = await prisma.galleryImage.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    return NextResponse.json({ images });
  } catch (error) {
    return handleAdminError(error, "Failed to load gallery images");
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createGallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid gallery data" },
        { status: 400 }
      );
    }

    const maxOrder = await prisma.galleryImage.aggregate({
      _max: { sortOrder: true },
    });
    let currentOrder = maxOrder._max.sortOrder ?? 0;

    const created = await prisma.$transaction(
      parsed.data.items.map((item) => {
        currentOrder += 1;
        return prisma.galleryImage.create({
          data: {
            imageUrl: item.imageUrl,
            title: item.title || null,
            caption: item.caption || null,
            sortOrder: currentOrder,
          },
        });
      })
    );

    return NextResponse.json({ images: created }, { status: 201 });
  } catch (error) {
    return handleAdminError(error, "Failed to add gallery images");
  }
}
