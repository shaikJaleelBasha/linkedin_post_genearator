import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { schedulePostSchema } from "@/lib/validation";
import {
  badRequest,
  handleApiError,
  notFound,
  ok,
  unauthorized,
} from "@/lib/api-response";
import { mapPrismaPostToClient } from "@/lib/post-mapper";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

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
    });
    if (!existing) return notFound("Post not found");

    const body = await req.json();
    const parsed = schedulePostSchema.parse(body);
    const scheduledDate = new Date(parsed.scheduledAt);
    if (Number.isNaN(scheduledDate.getTime())) {
      return badRequest("Invalid scheduledAt datetime");
    }

    const updated = await prisma.generatedPost.update({
      where: { id },
      data: {
        approvalStatus: "approved",
        publishingStatus: "scheduled",
        scheduledAt: scheduledDate,
        schedule: {
          upsert: {
            create: {
              userId: user.id,
              dayOfWeek: DAYS[scheduledDate.getDay()],
              scheduledFor: scheduledDate,
              status: "queued",
            },
            update: {
              dayOfWeek: DAYS[scheduledDate.getDay()],
              scheduledFor: scheduledDate,
              status: "queued",
              isPaused: false,
            },
          },
        },
      },
      include: { images: true, pdfs: true },
    });

    await prisma.automationLog.create({
      data: {
        workflowName: "post_schedule",
        entityType: "generated_post",
        entityId: id,
        level: "info",
        message: `Scheduled "${updated.topic}" for ${scheduledDate.toISOString()}`,
      },
    });

    return ok({ post: mapPrismaPostToClient(updated) });
  } catch (err) {
    return handleApiError(err);
  }
}
