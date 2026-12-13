import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { updatePostSchema } from "@/lib/validation";
import {
  handleApiError,
  notFound,
  ok,
  unauthorized,
} from "@/lib/api-response";
import { mapPrismaPostToClient } from "@/lib/post-mapper";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const { id } = await context.params;
    const post = await prisma.generatedPost.findFirst({
      where: { id, userId: user.id },
      include: { images: true, pdfs: true },
    });
    if (!post) return notFound("Post not found");

    return ok({ post: mapPrismaPostToClient(post) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const { id } = await context.params;
    const existing = await prisma.generatedPost.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return notFound("Post not found");

    const body = await req.json();
    const parsed = updatePostSchema.parse(body);

    const nextHook = parsed.hook ?? existing.hook;
    const nextBody = parsed.body ?? existing.body;
    const nextCta = parsed.cta ?? existing.cta;
    const nextHashtags =
      parsed.hashtags ??
      (Array.isArray(existing.hashtags) ? (existing.hashtags as string[]) : []);

    const updated = await prisma.generatedPost.update({
      where: { id },
      data: {
        hook: nextHook,
        body: nextBody,
        cta: nextCta,
        hashtags: nextHashtags,
        fullContent: `${nextHook}\n\n${nextBody}\n\n${nextCta}\n\n${nextHashtags.join(" ")}`,
        ...(parsed.scheduledAt !== undefined
          ? {
              scheduledAt: parsed.scheduledAt
                ? new Date(parsed.scheduledAt)
                : null,
            }
          : {}),
      },
      include: { images: true, pdfs: true },
    });

    return ok({ post: mapPrismaPostToClient(updated) });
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
    const existing = await prisma.generatedPost.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return notFound("Post not found");

    await prisma.generatedPost.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
