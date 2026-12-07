import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { gradingRuleSchema } from "@/lib/validations";

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  try {
    const rules = await prisma.gradingRule.findMany({
      orderBy: { minPercentage: "desc" },
    });
    return apiSuccess({ rules });
  } catch (err) {
    console.error("GET /api/grading-rules error:", err);
    return apiError("Failed to fetch grading rules", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = gradingRuleSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    if (data.minPercentage > data.maxPercentage) {
      return apiError("Minimum percentage cannot exceed maximum percentage", 400);
    }

    const rule = await prisma.gradingRule.upsert({
      where: { grade: data.grade.trim().toUpperCase() },
      update: {
        minPercentage: data.minPercentage,
        maxPercentage: data.maxPercentage,
        gradePoint: data.gradePoint,
        description: data.description ?? null,
      },
      create: {
        grade: data.grade.trim().toUpperCase(),
        minPercentage: data.minPercentage,
        maxPercentage: data.maxPercentage,
        gradePoint: data.gradePoint,
        description: data.description ?? null,
      },
    });

    return apiSuccess({ rule }, 201);
  } catch (err) {
    console.error("POST /api/grading-rules error:", err);
    return apiError("Failed to save grading rule", 500);
  }
}
