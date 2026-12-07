import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { feeCategorySchema } from "@/lib/validations";

export async function GET() {
  const auth = await requireApiAuth(["ADMIN", "STUDENT"]);
  if ("error" in auth) return auth.error;

  try {
    const categories = await prisma.feeCategory.findMany({
      orderBy: { name: "asc" },
    });
    return apiSuccess({ categories });
  } catch (err) {
    console.error("GET /api/fees/categories error:", err);
    return apiError("Failed to fetch fee categories", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = feeCategorySchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const category = await prisma.feeCategory.create({
      data: {
        name: data.name.trim(),
        description: data.description ?? null,
        defaultAmount: data.defaultAmount,
      },
    });

    return apiSuccess({ category }, 201);
  } catch (err) {
    console.error("POST /api/fees/categories error:", err);
    return apiError("Failed to create fee category", 500);
  }
}
