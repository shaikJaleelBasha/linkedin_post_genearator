import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { handleApiError, ok, unauthorized } from "@/lib/api-response";
import { mapPrismaPostToClient } from "@/lib/post-mapper";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const posts = await prisma.generatedPost.findMany({
      where: { userId: user.id },
      include: { images: true, pdfs: true },
      orderBy: { createdAt: "desc" },
    });

    return ok({ posts: posts.map(mapPrismaPostToClient) });
  } catch (err) {
    return handleApiError(err);
  }
}
