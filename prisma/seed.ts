import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import {
  INITIAL_POSTS,
  INITIAL_TEMPLATES,
} from "../src/lib/mock-data";

const prisma = new PrismaClient();

async function main() {
  const demoEmail = "demo@linkedinstudio.local";
  const hashedPassword = await bcrypt.hash("DemoPass123!", 10);

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      email: demoEmail,
      hashedPassword,
      fullName: "Demo Creator",
    },
  });

  await prisma.brandSettings.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      brandName: "GrowthOps Studio",
      primaryColor: "#1d4ed8",
      secondaryColor: "#0f172a",
      defaultTone: "Professional, educational, engaging",
      defaultCta: "What resonated most with your team this week?",
      safeTestMode: true,
      autoPublishEnabled: false,
    },
  });

  for (const tpl of INITIAL_TEMPLATES) {
    await prisma.contentTemplate.upsert({
      where: { id: tpl.id },
      update: {
        name: tpl.name,
        category: tpl.category,
        contentStructure: tpl.contentStructure,
        writingInstructions: tpl.writingInstructions,
        keywordPlacementRules: tpl.keywordPlacementRules,
        hookStructure: tpl.hookStructure,
        ctaInstructions: tpl.ctaInstructions,
        imageRequirements: tpl.imageRequirements,
        hashtagRequirements: tpl.hashtagRequirements,
      },
      create: {
        id: tpl.id,
        userId: null,
        name: tpl.name,
        category: tpl.category,
        isSystem: true,
        contentStructure: tpl.contentStructure,
        writingInstructions: tpl.writingInstructions,
        keywordPlacementRules: tpl.keywordPlacementRules,
        hookStructure: tpl.hookStructure,
        ctaInstructions: tpl.ctaInstructions,
        imageRequirements: tpl.imageRequirements,
        hashtagRequirements: tpl.hashtagRequirements,
      },
    });
  }

  const brief = await prisma.contentBrief.upsert({
    where: { id: "brief-seed-1" },
    update: {},
    create: {
      id: "brief-seed-1",
      userId: user.id,
      templateId: "tpl-educational",
      topic: "Artificial Intelligence in Digital Marketing",
      primaryKeywords: ["AI automation", "digital marketing", "marketing strategy"],
      secondaryKeywords: ["Lead generation", "workflow automation", "productivity"],
      targetAudience: "Marketing professionals and business owners",
      industry: "B2B SaaS & Digital Marketing",
      objective: "Generate engagement and establish thought leadership",
      tone: "Professional, educational, engaging",
      cta: "Download our 2027 AI Marketing Workflow Guide or comment your favorite workflow.",
      postCount: 3,
      status: "generated",
    },
  });

  for (const post of INITIAL_POSTS) {
    const exists = await prisma.generatedPost.findUnique({
      where: { id: post.id },
    });
    if (exists) continue;

    await prisma.generatedPost.create({
      data: {
        id: post.id,
        userId: user.id,
        briefId: brief.id,
        templateId: post.templateId,
        topic: post.topic,
        keywords: post.keywords,
        hook: post.hook,
        body: post.body,
        cta: post.cta,
        hashtags: post.hashtags,
        fullContent: `${post.hook}\n\n${post.body}\n\n${post.cta}\n\n${post.hashtags.join(" ")}`,
        readabilityScore: post.readabilityScore,
        keywordMatchScore: post.keywordMatchScore,
        approvalStatus: post.approvalStatus,
        publishingStatus: post.publishingStatus,
        scheduledAt: post.scheduledAt ? new Date(post.scheduledAt) : null,
        linkedinPostId: post.linkedinPostId,
        images: {
          create: {
            id: post.image.id,
            userId: user.id,
            prompt: post.image.prompt,
            style: post.image.style,
            format: post.image.format,
            publicUrl: post.image.previewUrl,
            isSelected: true,
          },
        },
        pdfs: {
          create: {
            id: post.pdf.id,
            userId: user.id,
            documentType: post.pdf.documentType,
            title: post.pdf.title,
            pageCount: post.pdf.pageCount,
            metadataJson: {
              ctaLabel: post.pdf.ctaLabel,
              ctaUrl: post.pdf.ctaUrl,
              sections: post.pdf.sections,
            },
            isSelected: true,
          },
        },
      },
    });
  }

  await prisma.automationLog.create({
    data: {
      workflowName: "system_seed",
      entityType: "database",
      entityId: user.id,
      level: "info",
      message: "Seeded demo user, 12 system templates, and initial posts",
    },
  });

  console.log("Seed completed successfully for:", demoEmail);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
