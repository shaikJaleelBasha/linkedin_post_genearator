import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { brandSettingsSchema } from "@/lib/validation";
import { handleApiError, ok, unauthorized } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const settings = await prisma.brandSettings.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });

    return ok({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const body = await req.json();
    const parsed = brandSettingsSchema.parse(body);

    const settings = await prisma.brandSettings.upsert({
      where: { userId: user.id },
      update: parsed,
      create: {
        userId: user.id,
        ...parsed,
      },
    });

    return ok({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
