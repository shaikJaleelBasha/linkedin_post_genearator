import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  handleApiError,
  notFound,
  ok,
  unauthorized,
} from "@/lib/api-response";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const { id } = await context.params;
    const source = await prisma.contentTemplate.findUnique({ where: { id } });
    if (!source) return notFound("Template not found");

    const template = await prisma.contentTemplate.create({
      data: {
        userId: user.id,
        name: `${source.name} (Copy)`,
        category: source.category,
        isSystem: false,
        contentStructure: source.contentStructure,
        writingInstructions: source.writingInstructions,
        keywordPlacementRules: source.keywordPlacementRules,
        hookStructure: source.hookStructure,
        ctaInstructions: source.ctaInstructions,
        imageRequirements: source.imageRequirements,
        hashtagRequirements: source.hashtagRequirements,
      },
    });

    return ok({ template }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
