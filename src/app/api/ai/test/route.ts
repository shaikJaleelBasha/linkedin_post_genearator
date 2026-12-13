import { NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  badRequest,
  handleApiError,
  ok,
  unauthorized,
} from "@/lib/api-response";
import { runSubagentText } from "@/services/ai/router";

const testSchema = z.object({
  subagentRole: z
    .enum([
      "content_writer",
      "visual_designer",
      "pdf_architect",
      "quality_guard",
    ])
    .default("content_writer"),
  modelOverride: z.string().optional(),
  prompt: z
    .string()
    .min(3)
    .max(500)
    .default(
      "Reply with a 1-sentence LinkedIn hook about AI workflow automation."
    ),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const parsed = testSchema.parse(await req.json());

    try {
      const response = await runSubagentText(
        [
          {
            role: "system",
            content:
              "You are a concise LinkedIn studio subagent. Follow instructions cleanly.",
          },
          { role: "user", content: parsed.prompt },
        ],
        {
          subagentRole: parsed.subagentRole,
          modelOverride: parsed.modelOverride || undefined,
          maxTokens: 1200,
          temperature: 0.6,
        }
      );

      return ok({ result: response });
    } catch (aiErr) {
      return badRequest(
        aiErr instanceof Error ? aiErr.message : "AI test request failed"
      );
    }
  } catch (err) {
    return handleApiError(err);
  }
}
