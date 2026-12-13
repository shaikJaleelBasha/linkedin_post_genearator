import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { handleApiError, ok, unauthorized } from "@/lib/api-response";
import { mapPrismaPostToClient } from "@/lib/post-mapper";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const [posts, logs] = await Promise.all([
      prisma.generatedPost.findMany({
        where: { userId: user.id },
        include: { images: true, pdfs: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.automationLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
    ]);

    const mappedPosts = posts.map(mapPrismaPostToClient);

    return ok({
      counts: {
        totalGenerated: mappedPosts.length,
        awaitingApproval: mappedPosts.filter(
          (p) => p.approvalStatus === "pending_review"
        ).length,
        scheduled: mappedPosts.filter(
          (p) => p.publishingStatus === "scheduled"
        ).length,
        published: mappedPosts.filter(
          (p) => p.publishingStatus === "published"
        ).length,
        failed: mappedPosts.filter((p) => p.publishingStatus === "failed")
          .length,
      },
      posts: mappedPosts,
      activity: logs.map((l) => ({
        id: l.id,
        title: l.workflowName,
        detail: l.message,
        timestamp: l.createdAt.toISOString(),
        status: l.level,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
