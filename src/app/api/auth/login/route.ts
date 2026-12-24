import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  signAdminToken,
} from "@/lib/auth";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  recordFailedLogin,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required").max(64),
  password: z.string().min(1, "Password is required").max(128),
});

function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[0];
  }
  return "local";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials format" },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;
    const ip = getClientIp(req);
    const rateKey = `${ip}:${username.toLowerCase()}`;
    const ipRateKey = `ip:${ip}`;
    const rateCheck = checkLoginRateLimit(rateKey);
    const ipRateCheck = checkLoginRateLimit(ipRateKey, 20);

    if (!rateCheck.allowed || !ipRateCheck.allowed) {
      const retryAfter = Math.max(
        rateCheck.retryAfterSeconds,
        ipRateCheck.retryAfterSeconds
      );
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${Math.ceil(
            retryAfter / 60
          )} minute(s).`,
        },
        { status: 429 }
      );
    }

    const admin = await prisma.admin.findUnique({
      where: { username },
    });

    if (!admin) {
      recordFailedLogin(rateKey);
      recordFailedLogin(ipRateKey);
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      recordFailedLogin(rateKey);
      recordFailedLogin(ipRateKey);
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    clearLoginAttempts(rateKey);
    clearLoginAttempts(ipRateKey);
    const token = await signAdminToken({
      adminId: admin.id,
      username: admin.username,
      tokenVersion: admin.tokenVersion,
    });

    const response = NextResponse.json({
      success: true,
      admin: { id: admin.id, username: admin.username },
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
