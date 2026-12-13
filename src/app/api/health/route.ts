import { prisma } from "@/lib/prisma";
import { ok } from "@/lib/api-response";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return ok({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        database: "disconnected",
        error: err instanceof Error ? err.message : "Database unavailable",
      },
      { status: 503 }
    );
  }
}
