import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError, optionalSafeImageUrlSchema } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

const createProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(100),
  description: z.string().trim().max(500).optional().nullable(),
  price: z.number().int().min(0, "Price must be 0 or greater"),
  imageUrl: optionalSafeImageUrlSchema,
  isAvailable: z.boolean().optional(),
  categoryId: z.number().int().positive("Category is required"),
});

export async function GET() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      orderBy: [{ categoryId: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
      include: {
        category: { select: { id: true, name: true } },
      },
    });
    return NextResponse.json({ products });
  } catch (error) {
    return handleAdminError(error, "Failed to load products");
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Selected category does not exist" },
        { status: 404 }
      );
    }

    const maxOrder = await prisma.product.aggregate({
      where: { categoryId: parsed.data.categoryId },
      _max: { sortOrder: true },
    });

    const product = await prisma.product.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        price: parsed.data.price,
        imageUrl: parsed.data.imageUrl || null,
        isAvailable: parsed.data.isAvailable ?? true,
        categoryId: parsed.data.categoryId,
        sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleAdminError(error, "Failed to create product");
  }
}
