import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess } from "@/lib/rbac";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return apiSuccess({ status: "ok", database: "connected" });
  } catch (err) {
    console.error("Healthcheck DB error:", err);
    return apiError("Database connection unavailable", 503);
  }
}
