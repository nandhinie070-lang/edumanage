import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { subjectSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = subjectSchema.partial().safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const updated = await prisma.subject.update({
      where: { id },
      data: {
        ...(data.code ? { code: data.code.trim().toUpperCase() } : {}),
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.maxMarks !== undefined ? { maxMarks: data.maxMarks } : {}),
        ...(data.passMarks !== undefined ? { passMarks: data.passMarks } : {}),
        ...(data.classId ? { classId: data.classId } : {}),
        ...(data.teacherId !== undefined ? { teacherId: data.teacherId || null } : {}),
      },
      include: {
        class: { select: { id: true, name: true, section: true } },
        teacher: { include: { user: { select: { name: true, email: true } } } },
      },
    });

    return apiSuccess({ subject: updated });
  } catch (err) {
    console.error("PATCH /api/subjects/[id] error:", err);
    return apiError("Failed to update subject", 500);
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
    await prisma.subject.delete({ where: { id } });
    return apiSuccess({ message: "Subject deleted successfully" });
  } catch (err) {
    console.error("DELETE /api/subjects/[id] error:", err);
    return apiError("Failed to delete subject", 500);
  }
}
