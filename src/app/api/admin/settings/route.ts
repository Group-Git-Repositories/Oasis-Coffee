import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  handleAdminError,
  optionalGoogleMapsUrlSchema,
  optionalHttpUrlSchema,
  optionalPhoneSchema,
  safeImageUrlSchema,
} from "@/lib/api-utils";
import { deleteUploadedImageIfManaged } from "@/lib/upload";

export const dynamic = "force-dynamic";

const settingsSchema = z.object({
  shopName: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(300),
  googleMapsUrl: optionalGoogleMapsUrlSchema,
  openingHours: z.string().trim().max(160).optional().nullable(),
  phone: optionalPhoneSchema,
  instagramUrl: optionalHttpUrlSchema,
  telegramUrl: optionalHttpUrlSchema,
  tiktokUrl: optionalHttpUrlSchema,
  logoUrl: safeImageUrlSchema,
  defaultTheme: z.enum(["light", "dark"]),
});

export async function GET() {
  try {
    await requireAdmin();
    const settings = await prisma.websiteSettings.findUnique({ where: { id: 1 } });
    return NextResponse.json({ settings });
  } catch (error) {
    return handleAdminError(error, "Failed to load website settings");
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings data" },
        { status: 400 }
      );
    }

    const existing = await prisma.websiteSettings.findUnique({ where: { id: 1 } });

    const normalizedPayload = {
      ...parsed.data,
      googleMapsUrl: parsed.data.googleMapsUrl || null,
      openingHours: parsed.data.openingHours || null,
      phone: parsed.data.phone || null,
      instagramUrl: parsed.data.instagramUrl || null,
      telegramUrl: parsed.data.telegramUrl || null,
      tiktokUrl: parsed.data.tiktokUrl || null,
    };

    const settings = await prisma.websiteSettings.upsert({
      where: { id: 1 },
      update: normalizedPayload,
      create: {
        id: 1,
        ...normalizedPayload,
      },
    });

    if (existing && existing.logoUrl !== parsed.data.logoUrl) {
      await deleteUploadedImageIfManaged(existing.logoUrl);
    }

    return NextResponse.json({ settings });
  } catch (error) {
    return handleAdminError(error, "Failed to update website settings");
  }
}
