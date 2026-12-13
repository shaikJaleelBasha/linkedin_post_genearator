import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { handleApiError, ok, unauthorized } from "@/lib/api-response";
import { parseAiUsageFromLog, summarizeAiUsage } from "@/lib/ai-usage";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const postId = req.nextUrl.searchParams.get("postId");

    const userPosts = await prisma.generatedPost.findMany({
      where: { userId: user.id },
      select: { id: true },
    });
    const ownedPostIds = new Set(userPosts.map((p) => p.id));

    const logs = await prisma.automationLog.findMany({
      where: {
        entityType: "generated_post",
        ...(postId ? { entityId: postId } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const runs = logs
      .map(parseAiUsageFromLog)
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .filter((r) => ownedPostIds.has(r.postId));

    return ok({
      runs,
      totals: summarizeAiUsage(runs),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
