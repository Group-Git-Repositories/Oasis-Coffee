import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError } from "@/lib/api-utils";
import { deleteUploadedImageIfManaged } from "@/lib/upload";

const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(300).optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    const body = await req.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data" },
        { status: 400 }
      );
    }

    const data: { name?: string; description?: string | null } = {};
    if (parsed.data.name !== undefined) {
      const duplicate = await prisma.category.findFirst({
        where: {
          id: { not: categoryId },
          name: parsed.data.name,
        },
      });
      if (duplicate) {
        return NextResponse.json(
          { error: "A category with this name already exists" },
          { status: 409 }
        );
      }
      data.name = parsed.data.name;
    }
    if (parsed.data.description !== undefined) {
      data.description = parsed.data.description || null;
    }

    const category = await prisma.category.update({
      where: { id: categoryId },
      data,
    });

    return NextResponse.json({ category });
  } catch (error) {
    return handleAdminError(error, "Failed to update category");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    const url = new URL(req.url);
    const reassignToIdParam = url.searchParams.get("reassignToId");
    const forceDeleteProducts = url.searchParams.get("forceDeleteProducts") === "true";

    const products = await prisma.product.findMany({
      where: { categoryId },
      select: { id: true, imageUrl: true },
    });

    if (products.length > 0) {
      if (reassignToIdParam) {
        const reassignToId = Number(reassignToIdParam);
        if (
          !Number.isInteger(reassignToId) ||
          reassignToId <= 0 ||
          reassignToId === categoryId
        ) {
          return NextResponse.json(
            { error: "Invalid target category for reassignment" },
            { status: 400 }
          );
        }

        const targetCategory = await prisma.category.findUnique({
          where: { id: reassignToId },
        });
        if (!targetCategory) {
          return NextResponse.json(
            { error: "Target category not found" },
            { status: 404 }
          );
        }

        await prisma.product.updateMany({
          where: { categoryId },
          data: { categoryId: reassignToId },
        });
      } else if (forceDeleteProducts) {
        await prisma.$transaction([
          prisma.product.deleteMany({ where: { categoryId } }),
          prisma.category.delete({ where: { id: categoryId } }),
        ]);
        for (const product of products) {
          await deleteUploadedImageIfManaged(product.imageUrl);
        }
        return NextResponse.json({ success: true });
      } else {
        return NextResponse.json(
          {
            error: "Category contains products. Reassign or confirm product deletion.",
            productCount: products.length,
          },
          { status: 409 }
        );
      }
    }

    await prisma.category.delete({ where: { id: categoryId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleAdminError(error, "Failed to delete category");
  }
}
