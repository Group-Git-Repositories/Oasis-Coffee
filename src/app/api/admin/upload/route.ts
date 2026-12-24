import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { deleteUploadedImageIfManaged, saveOptimizedImage } from "@/lib/upload";
import { handleAdminError } from "@/lib/api-utils";

const deleteUploadSchema = z.object({
  url: z.string().trim().min(1).max(500),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();

    const formData = await req.formData();
    const files = formData
      .getAll("file")
      .filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    const urls: string[] = [];
    for (const file of files) {
      const url = await saveOptimizedImage(file);
      urls.push(url);
    }

    return NextResponse.json({ urls });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes("Invalid file") ||
        error.message.includes("Image size") ||
        error.message.includes("Corrupted") ||
        error.message.includes("Unsupported") ||
        error.message.includes("BLOB_READ_WRITE_TOKEN"))
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return handleAdminError(error, "Failed to upload image");
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = deleteUploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
    }

    await deleteUploadedImageIfManaged(parsed.data.url);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleAdminError(error, "Failed to clean up uploaded image");
  }
}
