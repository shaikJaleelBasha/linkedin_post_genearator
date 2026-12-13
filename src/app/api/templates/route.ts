import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { templateInputSchema } from "@/lib/validation";
import { handleApiError, ok, unauthorized } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const templates = await prisma.contentTemplate.findMany({
      where: {
        OR: [{ isSystem: true }, { userId: user.id }],
      },
      orderBy: [{ isSystem: "desc" }, { updatedAt: "desc" }],
    });

    return ok({ templates });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const body = await req.json();
    const parsed = templateInputSchema.parse(body);

    const template = await prisma.contentTemplate.create({
      data: {
        ...parsed,
        userId: user.id,
        isSystem: false,
      },
    });

    return ok({ template }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
