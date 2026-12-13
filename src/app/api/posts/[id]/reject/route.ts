import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  handleApiError,
  notFound,
  ok,
  unauthorized,
} from "@/lib/api-response";
import { mapPrismaPostToClient } from "@/lib/post-mapper";

export async function POST(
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

    const updated = await prisma.generatedPost.update({
      where: { id },
      data: {
        approvalStatus: "rejected",
        publishingStatus: "draft",
      },
      include: { images: true, pdfs: true },
    });

    await prisma.automationLog.create({
      data: {
        workflowName: "post_rejection",
        entityType: "generated_post",
        entityId: id,
        level: "warning",
        message: `Post "${updated.topic}" rejected for edits`,
      },
    });

    return ok({ post: mapPrismaPostToClient(updated) });
  } catch (err) {
    return handleApiError(err);
  }
}
