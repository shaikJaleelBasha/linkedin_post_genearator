import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { templateInputSchema } from "@/lib/validation";
import {
  badRequest,
  handleApiError,
  notFound,
  ok,
  unauthorized,
} from "@/lib/api-response";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const { id } = await context.params;
    const existing = await prisma.contentTemplate.findUnique({ where: { id } });
    if (!existing) return notFound("Template not found");
    if (existing.userId && existing.userId !== user.id) {
      return unauthorized("Cannot modify another user's template");
    }

    const body = await req.json();
    const parsed = templateInputSchema.parse(body);

    const template = await prisma.contentTemplate.update({
      where: { id },
      data: parsed,
    });

    return ok({ template });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const { id } = await context.params;
    const existing = await prisma.contentTemplate.findUnique({ where: { id } });
    if (!existing) return notFound("Template not found");
    if (existing.isSystem) {
      return badRequest("System templates cannot be deleted; duplicate instead");
    }
    if (existing.userId !== user.id) {
      return unauthorized();
    }

    await prisma.contentTemplate.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
