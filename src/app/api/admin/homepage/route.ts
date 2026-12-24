import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleAdminError, safeImageUrlSchema } from "@/lib/api-utils";
import { deleteUploadedImageIfManaged } from "@/lib/upload";

export const dynamic = "force-dynamic";

const homepageSchema = z.object({
  heroHeadline: z.string().trim().min(1).max(120),
  heroSubtext: z.string().trim().min(1).max(400),
  heroImageUrl: safeImageUrlSchema,
  aboutTitle: z.string().trim().min(1).max(120),
  aboutText: z.string().trim().min(1).max(2000),
  aboutImageUrl: safeImageUrlSchema,
});

export async function GET() {
  try {
    await requireAdmin();
    const homepage = await prisma.homepageContent.findUnique({ where: { id: 1 } });
    return NextResponse.json({ homepage });
  } catch (error) {
    return handleAdminError(error, "Failed to load homepage content");
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = homepageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid homepage content" },
        { status: 400 }
      );
    }

    const existing = await prisma.homepageContent.findUnique({ where: { id: 1 } });

    const homepage = await prisma.homepageContent.upsert({
      where: { id: 1 },
      update: parsed.data,
      create: { id: 1, ...parsed.data },
    });

    if (existing) {
      if (existing.heroImageUrl !== parsed.data.heroImageUrl) {
        await deleteUploadedImageIfManaged(existing.heroImageUrl);
      }
      if (existing.aboutImageUrl !== parsed.data.aboutImageUrl) {
        await deleteUploadedImageIfManaged(existing.aboutImageUrl);
      }
    }

    return NextResponse.json({ homepage });
  } catch (error) {
    return handleAdminError(error, "Failed to update homepage content");
  }
}
