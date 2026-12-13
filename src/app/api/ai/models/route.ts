import { NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { handleApiError, ok, unauthorized } from "@/lib/api-response";
import { getSubagentCatalogOverview } from "@/services/ai/router";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return unauthorized();

    const forceRefresh = req.nextUrl.searchParams.get("refresh") === "true";
    const overview = await getSubagentCatalogOverview(forceRefresh);

    return ok(overview);
  } catch (err) {
    return handleApiError(err);
  }
}
