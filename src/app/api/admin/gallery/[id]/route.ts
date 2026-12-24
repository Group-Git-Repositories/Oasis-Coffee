import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError, safeImageUrlSchema } from "@/lib/api-utils";
import { deleteUploadedImageIfManaged } from "@/lib/upload";

const updateGallerySchema = z.object({
  title: z.string().trim().max(120).optional().nullable(),
  caption: z.string().trim().max(300).optional().nullable(),
  imageUrl: safeImageUrlSchema.optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const imageId = Number(id);
    if (!Number.isInteger(imageId) || imageId <= 0) {
      return NextResponse.json({ error: "Invalid image ID" }, { status: 400 });
    }

    const existing = await prisma.galleryImage.findUnique({
      where: { id: imageId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateGallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid gallery data" },
        { status: 400 }
      );
    }

    const image = await prisma.galleryImage.update({
      where: { id: imageId },
      data: {
        title:
          parsed.data.title !== undefined ? parsed.data.title || null : undefined,
        caption:
          parsed.data.caption !== undefined
            ? parsed.data.caption || null
            : undefined,
        imageUrl: parsed.data.imageUrl,
      },
    });

    if (
      parsed.data.imageUrl !== undefined &&
      parsed.data.imageUrl !== existing.imageUrl
    ) {
      await deleteUploadedImageIfManaged(existing.imageUrl);
    }

    return NextResponse.json({ image });
  } catch (error) {
    return handleAdminError(error, "Failed to update gallery image");
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const imageId = Number(id);
    if (!Number.isInteger(imageId) || imageId <= 0) {
      return NextResponse.json({ error: "Invalid image ID" }, { status: 400 });
    }

    const existing = await prisma.galleryImage.findUnique({
      where: { id: imageId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    await prisma.galleryImage.delete({ where: { id: imageId } });
    await deleteUploadedImageIfManaged(existing.imageUrl);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleAdminError(error, "Failed to delete gallery image");
  }
}
