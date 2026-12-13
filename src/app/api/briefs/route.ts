import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { createBriefSchema } from "@/lib/validation";
import {
  badRequest,
  handleApiError,
  ok,
  unauthorized,
} from "@/lib/api-response";
import { buildMockGraphicUrl } from "@/lib/mock-data";
import { mapPrismaPostToClient } from "@/lib/post-mapper";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const briefs = await prisma.contentBrief.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return ok({ briefs });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const body = await req.json();
    const parsed = createBriefSchema.parse(body);

    const template = await prisma.contentTemplate.findUnique({
      where: { id: parsed.templateId },
    });
    if (!template) {
      return badRequest("Selected template does not exist");
    }

    const brand = await prisma.brandSettings.findUnique({
      where: { userId: user.id },
    });

    const brief = await prisma.contentBrief.create({
      data: {
        userId: user.id,
        templateId: template.id,
        topic: parsed.topic,
        primaryKeywords: parsed.primaryKeywords,
        secondaryKeywords: parsed.secondaryKeywords,
        targetAudience: parsed.targetAudience,
        industry: parsed.industry,
        objective: parsed.objective,
        tone: parsed.tone,
        cta: parsed.cta,
        postCount: parsed.postCount,
        status: "generated",
      },
    });

    const combinedKeywords = [
      ...parsed.primaryKeywords,
      ...parsed.secondaryKeywords,
    ].slice(0, 5);
    const hashtags = parsed.primaryKeywords
      .slice(0, 3)
      .map((k) => `#${k.replace(/[^a-zA-Z0-9]/g, "")}`)
      .filter((t) => t.length > 1);

    const createdPosts = [];
    for (let idx = 0; idx < parsed.postCount; idx++) {
      const variationLabel =
        parsed.postCount > 1 ? ` (Angle ${idx + 1})` : "";
      const kwText =
        parsed.primaryKeywords.join(", ") || parsed.topic.toLowerCase();
      const hook = `Why ${parsed.targetAudience.toLowerCase()} are rethinking ${parsed.topic} right now${idx > 0 ? ` — Part ${idx + 1}` : ""}:`;
      const postBody = `Template: ${template.name} (${template.contentStructure})\n\nMost teams in ${parsed.industry} approach ${parsed.topic} manually and stall before seeing results.\n\nInstead, focus on ${kwText} with a ${parsed.tone.toLowerCase()} lens:\n\n1. Start with one measurable bottleneck tied to ${parsed.objective.toLowerCase()}.\n2. Build a repeatable weekly cadence rather than one-off bursts.\n3. Pair your post with a visual summary and an interactive PDF resource.\n\n[Saved to PostgreSQL in Goal 2 — Goal 3 plugs in OpenAI / Ollama AI generation.]`;
      const format = idx % 2 === 0 ? "1200x627" : "1200x1200";
      const previewUrl = buildMockGraphicUrl(
        parsed.topic,
        `${template.name} • ${parsed.industry}`,
        brand?.primaryColor ?? "#1d4ed8",
        format
      );

      const post = await prisma.generatedPost.create({
        data: {
          userId: user.id,
          briefId: brief.id,
          templateId: template.id,
          topic: `${parsed.topic}${variationLabel}`,
          keywords: combinedKeywords,
          hook,
          body: postBody,
          cta: parsed.cta,
          hashtags,
          fullContent: `${hook}\n\n${postBody}\n\n${parsed.cta}\n\n${hashtags.join(" ")}`,
          readabilityScore: 88 + (idx % 6),
          keywordMatchScore: 90 + ((idx + 1) % 7),
          approvalStatus: "pending_review",
          publishingStatus: "draft",
          images: {
            create: {
              userId: user.id,
              prompt: `${template.imageRequirements} Topic: ${parsed.topic}`,
              style: "Branded Infographic",
              format,
              publicUrl: previewUrl,
              isSelected: true,
            },
          },
          pdfs: {
            create: {
              userId: user.id,
              documentType: "Educational guide",
              title: `${parsed.topic}: Practical Playbook`,
              pageCount: 5,
              metadataJson: {
                ctaLabel: "Open Interactive Resource",
                ctaUrl: "https://example.com/resource",
                sections: [
                  "Cover Page",
                  "Executive Overview",
                  `Framework for ${parsed.targetAudience}`,
                  "Action Checklist & Next Steps",
                ],
              },
              isSelected: true,
            },
          },
        },
        include: { images: true, pdfs: true },
      });

      createdPosts.push(mapPrismaPostToClient(post));
    }

    await prisma.automationLog.create({
      data: {
        workflowName: "brief_draft_creation",
        entityType: "content_brief",
        entityId: brief.id,
        level: "info",
        message: `Created brief "${parsed.topic}" with ${createdPosts.length} draft post(s)`,
      },
    });

    return ok({ brief, posts: createdPosts }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
