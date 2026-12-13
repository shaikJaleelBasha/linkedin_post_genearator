export type ApprovalStatus = "pending_review" | "approved" | "rejected";

export type PublishingStatus =
  | "draft"
  | "scheduled"
  | "publishing"
  | "published"
  | "failed";

export type ImageFormat = "1200x627" | "1200x1200" | "1080x1350";

export type DocumentType =
  | "Educational guide"
  | "Industry report"
  | "Checklist"
  | "Whitepaper"
  | "Step-by-step tutorial"
  | "Case study"
  | "Lead magnet"
  | "LinkedIn carousel document";

export interface ContentTemplate {
  id: string;
  name: string;
  category: string;
  isSystem: boolean;
  contentStructure: string;
  writingInstructions: string;
  keywordPlacementRules: string;
  hookStructure: string;
  ctaInstructions: string;
  imageRequirements: string;
  hashtagRequirements: string;
  updatedAt: string;
}

export interface ContentBrief {
  id: string;
  topic: string;
  primaryKeywords: string[];
  secondaryKeywords: string[];
  targetAudience: string;
  industry: string;
  objective: string;
  tone: string;
  cta: string;
  postCount: number;
  templateId: string;
  createdAt: string;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  style: string;
  format: ImageFormat;
  previewUrl: string;
}

export interface GeneratedPdf {
  id: string;
  documentType: DocumentType;
  title: string;
  pageCount: number;
  ctaLabel: string;
  ctaUrl: string;
  sections: string[];
}

export interface GeneratedPost {
  id: string;
  briefId: string;
  templateId: string;
  topic: string;
  keywords: string[];
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
  readabilityScore: number;
  keywordMatchScore: number;
  approvalStatus: ApprovalStatus;
  publishingStatus: PublishingStatus;
  scheduledAt: string | null;
  linkedinPostId: string | null;
  image: GeneratedImage;
  pdf: GeneratedPdf;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  status: "info" | "success" | "warning" | "error";
}

export interface BrandSettings {
  brandName: string;
  primaryColor: string;
  secondaryColor: string;
  defaultTone: string;
  defaultCta: string;
  safeTestMode: boolean;
  autoPublishEnabled: boolean;
}

export type EditorPromptMode =
  | "rewrite"
  | "shorten"
  | "expand"
  | "custom"
  | "image";

export interface AiPromptUsageRecord {
  id: string;
  postId: string;
  postTopic: string;
  mode: EditorPromptMode;
  promptSummary: string;
  provider: "openrouter" | "ollama";
  requestedModel: string;
  actualModel: string;
  attempts: string[];
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  isEstimated: boolean;
  latencyMs: number;
  createdAt: string;
}

export interface AiUsageTotals {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  promptCount: number;
}
