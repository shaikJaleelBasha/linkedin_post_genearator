import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { badRequest, handleApiError } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: parsed.email.toLowerCase() },
    });
    if (existing) {
      return badRequest("An account with this email already exists");
    }

    const hashedPassword = await hashPassword(parsed.password);
    const user = await prisma.user.create({
      data: {
        email: parsed.email.toLowerCase(),
        hashedPassword,
        fullName: parsed.fullName,
        brandSettings: {
          create: {
            brandName: `${parsed.fullName}'s Studio`,
          },
        },
      },
      select: { id: true, email: true, fullName: true },
    });

    const token = await signSessionToken({
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
    });

    const res = NextResponse.json({ user, token }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
