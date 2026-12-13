import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  badRequest,
  handleApiError,
  notFound,
  ok,
  unauthorized,
} from "@/lib/api-response";
import { buildMockGraphicUrl } from "@/lib/mock-data";
import { mapPrismaPostToClient } from "@/lib/post-mapper";
import { runSubagentJSON } from "@/services/ai/router";
import { recordAiPromptUsage } from "@/lib/ai-usage";
import type { EditorPromptMode } from "@/types/content";

const regenerateSchema = z.object({
  mode: z
    .enum(["rewrite", "shorten", "expand", "custom", "image"])
    .default("rewrite"),
  modelOverride: z.string().trim().max(200).optional(),
  prompt: z.string().trim().max(2000).optional(),
});

const aiCopyOutputSchema = z.object({
  hook: z.string().min(1),
  body: z.string().min(1),
  cta: z.string().min(1).optional(),
  hashtags: z.array(z.string()).optional(),
  readabilityScore: z.number().min(0).max(100).optional(),
  keywordMatchScore: z.number().min(0).max(100).optional(),
});

const aiImageOutputSchema = z.object({
  prompt: z.string().min(1),
  style: z.string().min(1).optional(),
  subtitle: z.string().min(1).optional(),
});

const MODE_INSTRUCTIONS: Record<Exclude<EditorPromptMode, "image">, string> = {
  rewrite:
    "Rewrite this LinkedIn post with a sharper opening hook, cleaner scannable paragraphs, and stronger thought-leadership tone while keeping the core message and keywords.",
  shorten:
    "Condense this LinkedIn post so it is crisp, high-impact, and under 130 words while preserving the opening hook, key takeaway, and call to action.",
  expand:
    "Expand this LinkedIn post with concrete, actionable depth (numbered steps or tactical insights) for practitioners while keeping it easy to skim on LinkedIn.",
  custom:
    "Update this LinkedIn post strictly following the user's custom instruction below.",
};

function normalizeHashtags(raw: string[] | undefined, fallback: string[]): string[] {
  if (!raw || raw.length === 0) return fallback;
  const cleaned = raw
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag.replace(/\s+/g, "")}`));
  return cleaned.length > 0 ? cleaned : fallback;
}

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
      include: { images: true, pdfs: true },
    });
    if (!existing) return notFound("Post not found");

    const parsed = regenerateSchema.parse(await req.json());
    const mode = parsed.mode;
    const modelOverride = parsed.modelOverride || undefined;
    const customInstruction = parsed.prompt?.trim();

    if (mode === "custom" && !customInstruction) {
      return badRequest("Please enter a prompt instruction.");
    }

    const existingKeywords = Array.isArray(existing.keywords)
      ? (existing.keywords as string[])
      : [];
    const existingHashtags = Array.isArray(existing.hashtags)
      ? (existing.hashtags as string[])
      : [];

    if (mode === "image") {
      const currentImg = existing.images[0];
      const format =
        currentImg?.format === "1200x1200" || currentImg?.format === "1080x1350"
          ? currentImg.format
          : "1200x627";

      let aiImage: z.infer<typeof aiImageOutputSchema>;
      let meta: Awaited<ReturnType<typeof runSubagentJSON>>["meta"];
      try {
        const res = await runSubagentJSON<z.infer<typeof aiImageOutputSchema>>(
          [
            {
              role: "system",
              content:
                'You are a LinkedIn visual designer. Return ONLY valid JSON with keys: "prompt" (string), "style" (string, 2-4 words), and "subtitle" (string, max 60 chars).',
            },
            {
              role: "user",
              content: [
                `Topic: ${existing.topic}`,
                `Hook: ${existing.hook}`,
                `Body summary: ${existing.body.slice(0, 500)}`,
                `Current style: ${currentImg?.style ?? "Branded Infographic"}`,
                customInstruction
                  ? `Custom visual instruction: ${customInstruction}`
                  : "Generate a fresh, high-contrast LinkedIn visual prompt and short card subtitle.",
              ].join("\n"),
            },
          ],
          {
            subagentRole: "visual_designer",
            modelOverride,
            temperature: 0.7,
            maxTokens: 1200,
          }
        );
        aiImage = res.data;
        meta = res.meta;
      } catch (aiErr) {
        return badRequest(
          aiErr instanceof Error ? aiErr.message : "AI image prompt failed"
        );
      }

      const safeImg = aiImageOutputSchema.parse(aiImage);
      const palette = ["#0f766e", "#1d4ed8", "#4338ca", "#0369a1"];
      const color = palette[Math.floor(Math.random() * palette.length)];
      const nextStyle = safeImg.style || currentImg?.style || "Branded Infographic";

      if (currentImg) {
        await prisma.generatedImage.update({
          where: { id: currentImg.id },
          data: {
            prompt: safeImg.prompt,
            style: nextStyle,
            publicUrl: buildMockGraphicUrl(
              existing.topic,
              safeImg.subtitle || `${nextStyle} (${format})`,
              color,
              format
            ),
          },
        });
      }

      const refreshed = await prisma.generatedPost.findUniqueOrThrow({
        where: { id },
        include: { images: true, pdfs: true },
      });

      const aiUsage = await recordAiPromptUsage(prisma, {
        userId: user.id,
        postId: id,
        postTopic: refreshed.topic,
        mode,
        promptSummary: customInstruction || "Regenerate visual concept & prompt",
        meta,
      });

      return ok({ post: mapPrismaPostToClient(refreshed), aiUsage });
    }

    const instruction =
      mode === "custom"
        ? customInstruction!
        : customInstruction
          ? `${MODE_INSTRUCTIONS[mode]} Extra instruction: ${customInstruction}`
          : MODE_INSTRUCTIONS[mode];

    let aiCopy: z.infer<typeof aiCopyOutputSchema>;
    let meta: Awaited<ReturnType<typeof runSubagentJSON>>["meta"];
    try {
      const res = await runSubagentJSON<z.infer<typeof aiCopyOutputSchema>>(
        [
          {
            role: "system",
            content: [
              "You are an expert LinkedIn B2B content strategist.",
              "Return ONLY valid JSON with keys:",
              '"hook" (string, 1-2 punchy opening lines),',
              '"body" (string, formatted with line breaks for LinkedIn readability),',
              '"cta" (string, engaging call to action),',
              '"hashtags" (array of 3-5 hashtag strings starting with #),',
              '"readabilityScore" (integer 70-99),',
              '"keywordMatchScore" (integer 70-99).',
            ].join(" "),
          },
          {
            role: "user",
            content: [
              `Instruction: ${instruction}`,
              `Topic: ${existing.topic}`,
              `Target Keywords: ${existingKeywords.join(", ") || existing.topic}`,
              "",
              `Current Hook:\n${existing.hook}`,
              `Current Body:\n${existing.body}`,
              `Current CTA:\n${existing.cta}`,
              `Current Hashtags: ${existingHashtags.join(" ")}`,
            ].join("\n"),
          },
        ],
        {
          subagentRole: "content_writer",
          modelOverride,
          temperature: 0.7,
          maxTokens: 1400,
        }
      );
      aiCopy = res.data;
      meta = res.meta;
    } catch (aiErr) {
      return badRequest(
        aiErr instanceof Error ? aiErr.message : "AI generation failed"
      );
    }

    const safeCopy = aiCopyOutputSchema.parse(aiCopy);
    const nextHook = safeCopy.hook.trim();
    const nextBody = safeCopy.body.trim();
    const nextCta = safeCopy.cta?.trim() || existing.cta;
    const nextHashtags = normalizeHashtags(safeCopy.hashtags, existingHashtags);
    const nextReadability = Math.round(
      Math.min(100, Math.max(0, safeCopy.readabilityScore ?? existing.readabilityScore))
    );
    const nextKeywordScore = Math.round(
      Math.min(
        100,
        Math.max(0, safeCopy.keywordMatchScore ?? existing.keywordMatchScore)
      )
    );

    await prisma.generatedPost.update({
      where: { id },
      data: {
        hook: nextHook,
        body: nextBody,
        cta: nextCta,
        hashtags: nextHashtags,
        fullContent: `${nextHook}\n\n${nextBody}\n\n${nextCta}\n\n${nextHashtags.join(" ")}`,
        readabilityScore: nextReadability,
        keywordMatchScore: nextKeywordScore,
      },
    });

    const refreshed = await prisma.generatedPost.findUniqueOrThrow({
      where: { id },
      include: { images: true, pdfs: true },
    });

    const aiUsage = await recordAiPromptUsage(prisma, {
      userId: user.id,
      postId: id,
      postTopic: refreshed.topic,
      mode,
      promptSummary:
        customInstruction ||
        `${mode[0].toUpperCase()}${mode.slice(1)} LinkedIn post copy`,
      meta,
    });

    return ok({ post: mapPrismaPostToClient(refreshed), aiUsage });
  } catch (err) {
    return handleApiError(err);
  }
}
