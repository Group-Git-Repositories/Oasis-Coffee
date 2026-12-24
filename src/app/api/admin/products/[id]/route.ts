import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError, optionalSafeImageUrlSchema } from "@/lib/api-utils";
import { deleteUploadedImageIfManaged } from "@/lib/upload";

const updateProductSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().max(500).optional().nullable(),
  price: z.number().int().min(0).optional(),
  imageUrl: optionalSafeImageUrlSchema,
  isAvailable: z.boolean().optional(),
  categoryId: z.number().int().positive().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    if (parsed.data.categoryId !== undefined) {
      const targetCategory = await prisma.category.findUnique({
        where: { id: parsed.data.categoryId },
        select: { id: true },
      });
      if (!targetCategory) {
        return NextResponse.json(
          { error: "Selected category does not exist" },
          { status: 404 }
        );
      }
    }

    const nextImageUrl =
      parsed.data.imageUrl !== undefined
        ? parsed.data.imageUrl || null
        : undefined;

    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        name: parsed.data.name,
        description:
          parsed.data.description !== undefined
            ? parsed.data.description || null
            : undefined,
        price: parsed.data.price,
        imageUrl: nextImageUrl,
        isAvailable: parsed.data.isAvailable,
        categoryId: parsed.data.categoryId,
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    if (nextImageUrl !== undefined && nextImageUrl !== existing.imageUrl) {
      await deleteUploadedImageIfManaged(existing.imageUrl);
    }

    return NextResponse.json({ product });
  } catch (error) {
    return handleAdminError(error, "Failed to update product");
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await prisma.product.delete({ where: { id: productId } });
    await deleteUploadedImageIfManaged(existing.imageUrl);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleAdminError(error, "Failed to delete product");
  }
}
