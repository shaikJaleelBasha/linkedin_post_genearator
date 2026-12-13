import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2).max(120),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const templateInputSchema = z.object({
  name: z.string().min(2).max(140),
  category: z.string().min(2).max(100),
  contentStructure: z.string().min(2),
  writingInstructions: z.string().default(""),
  keywordPlacementRules: z.string().default(""),
  hookStructure: z.string().default(""),
  ctaInstructions: z.string().default(""),
  imageRequirements: z.string().default(""),
  hashtagRequirements: z.string().default(""),
});

export const createBriefSchema = z.object({
  topic: z.string().min(3).max(240),
  primaryKeywords: z.array(z.string().min(1)).default([]),
  secondaryKeywords: z.array(z.string().min(1)).default([]),
  targetAudience: z.string().min(2).max(240),
  industry: z.string().min(2).max(160),
  objective: z.string().min(2).max(300),
  tone: z.string().min(2).max(160),
  cta: z.string().min(1).max(400),
  postCount: z.number().int().min(1).max(10).default(3),
  templateId: z.string().min(1),
});

export const updatePostSchema = z.object({
  hook: z.string().min(1).optional(),
  body: z.string().min(1).optional(),
  cta: z.string().optional(),
  hashtags: z.array(z.string()).optional(),
  scheduledAt: z.string().datetime({ offset: true }).nullable().optional(),
});

export const schedulePostSchema = z.object({
  scheduledAt: z.string().min(1),
});

export const brandSettingsSchema = z.object({
  brandName: z.string().min(1).max(120),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  defaultTone: z.string().min(1).max(200),
  defaultCta: z.string().min(1).max(400),
  safeTestMode: z.boolean(),
  autoPublishEnabled: z.boolean(),
});
