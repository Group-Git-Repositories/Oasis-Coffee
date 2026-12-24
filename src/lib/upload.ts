import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { del, put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR || "./storage/uploads";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);
}

export async function ensureUploadDir(): Promise<string> {
  const dir = getUploadDir();
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export async function saveOptimizedImage(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Invalid file type. Only JPEG, PNG, WebP, and AVIF images are allowed.");
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Image size must be between 1 byte and 8 MB.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  // Verify actual image header using sharp metadata
  let metadata;
  try {
    metadata = await sharp(inputBuffer).metadata();
  } catch {
    throw new Error("Corrupted or invalid image file.");
  }

  if (!metadata.format || !["jpeg", "png", "webp", "avif"].includes(metadata.format)) {
    throw new Error("Unsupported image format.");
  }

  const filename = `${crypto.randomUUID()}.webp`;
  const optimizedBuffer = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer();

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`oasis-coffee/${filename}`, optimizedBuffer, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
    });
    return blob.url;
  }

  if (process.env.VERCEL === "1") {
    throw new Error(
      "Image uploads on Vercel require BLOB_READ_WRITE_TOKEN (create a Blob Store in Vercel Storage)."
    );
  }

  const uploadDir = await ensureUploadDir();
  const outputPath = path.join(uploadDir, filename);
  await fs.writeFile(outputPath, optimizedBuffer);

  return `/api/uploads/${filename}`;
}

function isVercelBlobUrl(imageUrl: string): boolean {
  try {
    const parsed = new URL(imageUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function isManagedUploadReferenced(imageUrl: string): Promise<boolean> {
  const [productRef, galleryRef, homepageRef, settingsRef] = await Promise.all([
    prisma.product.findFirst({ where: { imageUrl }, select: { id: true } }),
    prisma.galleryImage.findFirst({ where: { imageUrl }, select: { id: true } }),
    prisma.homepageContent.findFirst({
      where: { OR: [{ heroImageUrl: imageUrl }, { aboutImageUrl: imageUrl }] },
      select: { id: true },
    }),
    prisma.websiteSettings.findFirst({
      where: { logoUrl: imageUrl },
      select: { id: true },
    }),
  ]);

  return Boolean(productRef || galleryRef || homepageRef || settingsRef);
}

export async function deleteUploadedImageIfManaged(imageUrl: string | null | undefined): Promise<void> {
  if (!imageUrl) {
    return;
  }

  const isLocalManaged = imageUrl.startsWith("/api/uploads/");
  const isBlobManaged = isVercelBlobUrl(imageUrl);
  if (!isLocalManaged && !isBlobManaged) {
    return;
  }

  if (isLocalManaged) {
    const filename = path.basename(imageUrl);
    if (!/^[a-zA-Z0-9_-]+\.webp$/.test(filename)) {
      return;
    }

    // Only delete from disk when no database record still references this asset
    if (await isManagedUploadReferenced(imageUrl)) {
      return;
    }

    const filePath = path.join(getUploadDir(), filename);
    try {
      await fs.unlink(filePath);
    } catch {
      // Ignore if already deleted
    }
    return;
  }

  if (isBlobManaged && process.env.BLOB_READ_WRITE_TOKEN) {
    if (await isManagedUploadReferenced(imageUrl)) {
      return;
    }

    try {
      await del(imageUrl);
    } catch {
      // Ignore if already deleted
    }
  }
}
