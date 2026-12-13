import type { Prisma } from "@prisma/client";
import type {
  DocumentType,
  GeneratedPost as ClientGeneratedPost,
  ImageFormat,
} from "@/types/content";
import { buildMockGraphicUrl } from "@/lib/mock-data";

export type PostWithAssets = Prisma.GeneratedPostGetPayload<{
  include: { images: true; pdfs: true };
}>;

/** Maps a PostgreSQL Prisma GeneratedPost record into the UI's typed shape. */
export function mapPrismaPostToClient(post: PostWithAssets): ClientGeneratedPost {
  const img = post.images.find((i) => i.isSelected) ?? post.images[0];
  const pdf = post.pdfs.find((p) => p.isSelected) ?? post.pdfs[0];
  const pdfMeta = (pdf?.metadataJson ?? {}) as {
    ctaLabel?: string;
    ctaUrl?: string;
    sections?: string[];
  };

  const format = (
    img?.format === "1200x1200" || img?.format === "1080x1350"
      ? img.format
      : "1200x627"
  ) as ImageFormat;

  return {
    id: post.id,
    briefId: post.briefId,
    templateId: post.templateId,
    topic: post.topic,
    keywords: Array.isArray(post.keywords)
      ? (post.keywords as string[])
      : [],
    hook: post.hook,
    body: post.body,
    cta: post.cta,
    hashtags: Array.isArray(post.hashtags)
      ? (post.hashtags as string[])
      : [],
    readabilityScore: post.readabilityScore,
    keywordMatchScore: post.keywordMatchScore,
    approvalStatus: post.approvalStatus,
    publishingStatus: post.publishingStatus,
    scheduledAt: post.scheduledAt ? post.scheduledAt.toISOString() : null,
    linkedinPostId: post.linkedinPostId,
    image: img
      ? {
          id: img.id,
          prompt: img.prompt,
          style: img.style,
          format,
          previewUrl: img.publicUrl,
        }
      : {
          id: `img-${post.id}`,
          prompt: `Visual for ${post.topic}`,
          style: "Branded Card",
          format: "1200x627",
          previewUrl: buildMockGraphicUrl(
            post.topic,
            "LinkedIn Content Studio",
            "#1d4ed8",
            "1200x627"
          ),
        },
    pdf: pdf
      ? {
          id: pdf.id,
          documentType: pdf.documentType as DocumentType,
          title: pdf.title,
          pageCount: pdf.pageCount,
          ctaLabel: pdfMeta.ctaLabel ?? "Open Resource",
          ctaUrl: pdfMeta.ctaUrl ?? "https://example.com",
          sections: Array.isArray(pdfMeta.sections)
            ? pdfMeta.sections
            : ["Cover", "Overview", "Next Steps"],
        }
      : {
          id: `pdf-${post.id}`,
          documentType: "Educational guide",
          title: `${post.topic} Guide`,
          pageCount: 4,
          ctaLabel: "Open Resource",
          ctaUrl: "https://example.com",
          sections: ["Cover", "Overview", "Next Steps"],
        },
    createdAt: post.createdAt.toISOString(),
  };
}
