import { NextResponse } from "next/server";

const OPENAPI_SPEC = {
  openapi: "3.0.3",
  info: {
    title: "LinkedIn Content Studio API",
    version: "0.2.0",
    description:
      "REST API for AI-powered LinkedIn content generation, template management, review/approval, scheduling, and n8n automation.",
  },
  servers: [{ url: "http://localhost:3000" }],
  paths: {
    "/api/health": {
      get: { summary: "Health & PostgreSQL connectivity check", responses: { "200": { description: "Healthy" } } },
    },
    "/api/auth/register": {
      post: { summary: "Register a new user", responses: { "201": { description: "User created + JWT cookie" } } },
    },
    "/api/auth/login": {
      post: { summary: "Authenticate with email & password", responses: { "200": { description: "Authenticated + JWT cookie" } } },
    },
    "/api/auth/me": {
      get: { summary: "Get current authenticated user", responses: { "200": { description: "Current user profile" } } },
    },
    "/api/dashboard": {
      get: { summary: "Fetch KPI counts, posts, and automation logs", responses: { "200": { description: "Dashboard summary" } } },
    },
    "/api/templates": {
      get: { summary: "List system & user content templates", responses: { "200": { description: "Template list" } } },
      post: { summary: "Create custom content template", responses: { "201": { description: "Template created" } } },
    },
    "/api/templates/{id}": {
      put: { summary: "Update content template", responses: { "200": { description: "Template updated" } } },
      delete: { summary: "Delete custom template", responses: { "200": { description: "Template deleted" } } },
    },
    "/api/templates/{id}/duplicate": {
      post: { summary: "Duplicate a template", responses: { "201": { description: "Template duplicated" } } },
    },
    "/api/briefs": {
      get: { summary: "List user content briefs", responses: { "200": { description: "Briefs list" } } },
      post: { summary: "Create brief & generate draft posts", responses: { "201": { description: "Brief + drafts created" } } },
    },
    "/api/posts": {
      get: { summary: "List generated posts", responses: { "200": { description: "Posts list" } } },
    },
    "/api/posts/{id}": {
      get: { summary: "Get single post", responses: { "200": { description: "Post details" } } },
      patch: { summary: "Edit post hook, body, CTA, or hashtags", responses: { "200": { description: "Post updated" } } },
      delete: { summary: "Delete post", responses: { "200": { description: "Post deleted" } } },
    },
    "/api/posts/{id}/approve": {
      post: { summary: "Explicitly approve post", responses: { "200": { description: "Post approved" } } },
    },
    "/api/posts/{id}/reject": {
      post: { summary: "Reject post back to draft", responses: { "200": { description: "Post rejected" } } },
    },
    "/api/posts/{id}/schedule": {
      post: { summary: "Approve and schedule post for a timestamp", responses: { "200": { description: "Post scheduled" } } },
    },
    "/api/posts/{id}/regenerate": {
      post: { summary: "Rewrite, shorten, expand, or refresh image", responses: { "200": { description: "Post updated" } } },
    },
    "/api/settings/brand": {
      get: { summary: "Get user brand & safety settings", responses: { "200": { description: "Brand settings" } } },
      put: { summary: "Update brand & safety settings", responses: { "200": { description: "Updated settings" } } },
    },
    "/api/ai/models": {
      get: { summary: "List live OpenRouter :free models & subagent assignments", responses: { "200": { description: "Subagents and free models" } } },
    },
    "/api/ai/test": {
      post: { summary: "Run a test prompt against a subagent role", responses: { "200": { description: "Subagent test response" } } },
    },
  },
};

export async function GET() {
  return NextResponse.json(OPENAPI_SPEC);
}
