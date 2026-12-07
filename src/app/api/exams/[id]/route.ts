import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { examinationSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const { id } = await context.params;

  try {
    const existing = await prisma.examination.findUnique({ where: { id } });
    if (!existing) return apiError("Examination not found", 404);

    if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      const hasAccess = await prisma.class.findFirst({
        where: {
          id: existing.classId,
          OR: [
            { classTeacherId: user.teacherId },
            { subjects: { some: { teacherId: user.teacherId } } },
          ],
        },
      });
      if (!hasAccess) return apiError("Forbidden", 403);
    }

    const body = await req.json();
    const parsed = examinationSchema.partial().safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const updated = await prisma.examination.update({
      where: { id },
      data: {
        ...(data.title ? { title: data.title.trim() } : {}),
        ...(data.examType ? { examType: data.examType } : {}),
        ...(data.startDate ? { startDate: new Date(data.startDate) } : {}),
        ...(data.endDate ? { endDate: new Date(data.endDate) } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.isPublished !== undefined ? { isPublished: data.isPublished } : {}),
      },
      include: { class: { select: { id: true, name: true, section: true } } },
    });

    return apiSuccess({ examination: updated });
  } catch (err) {
    console.error("PATCH /api/exams/[id] error:", err);
    return apiError("Failed to update examination", 500);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    await prisma.examination.delete({ where: { id } });
    return apiSuccess({ message: "Examination deleted successfully" });
  } catch (err) {
    console.error("DELETE /api/exams/[id] error:", err);
    return apiError("Failed to delete examination", 500);
  }
}
