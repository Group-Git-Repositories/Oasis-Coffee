import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  signAdminToken,
  verifyAdminToken,
  type AdminSessionPayload,
} from "@/lib/jwt";

export {
  SESSION_COOKIE_NAME,
  signAdminToken,
  verifyAdminToken,
  type AdminSessionPayload,
};

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifyAdminToken(token);
  if (!session) return null;

  const admin = await prisma.admin.findUnique({
    where: { id: session.adminId },
    select: { id: true, username: true, tokenVersion: true },
  });

  if (!admin || admin.tokenVersion !== session.tokenVersion) {
    return null;
  }

  return {
    adminId: admin.id,
    username: admin.username,
    tokenVersion: admin.tokenVersion,
  };
}

export async function requireAdmin(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export function sessionCookieOptions(maxAge = SESSION_DURATION_SECONDS) {
  const isHttps =
    process.env.COOKIE_SECURE === "true" ||
    (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false);

  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
