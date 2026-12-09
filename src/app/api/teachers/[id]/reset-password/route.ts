import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { teacherPasswordResetSchema } from "@/lib/validations";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = teacherPasswordResetSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, role: true },
        },
      },
    });

    if (!teacher || !teacher.user) {
      return apiError("Teacher account or linked user record not found", 404);
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);

    await prisma.user.update({
      where: { id: teacher.user.id },
      data: { passwordHash },
    });

    return apiSuccess({ message: "Teacher password reset successfully" });
  } catch (err) {
    console.error("POST /api/teachers/[id]/reset-password error:", err);
    return apiError("Failed to reset teacher password", 500);
  }
}
