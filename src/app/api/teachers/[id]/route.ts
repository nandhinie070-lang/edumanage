import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { teacherUpdateSchema } from "@/lib/validations";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const { id } = await context.params;

  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, isActive: true } },
        subjects: { include: { class: true } },
        homeroomClasses: true,
      },
    });
    if (!teacher) return apiError("Teacher not found", 404);

    if (user.role === "TEACHER" && user.teacherId !== teacher.id) {
      return apiError("Forbidden", 403);
    }

    return apiSuccess({ teacher });
  } catch (err) {
    console.error("GET /api/teachers/[id] error:", err);
    return apiError("Failed to fetch teacher", 500);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = teacherUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const existing = await prisma.teacher.findUnique({ where: { id } });
    if (!existing) return apiError("Teacher not found", 404);

    const data = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (data.name || data.email) {
        await tx.user.update({
          where: { id: existing.userId },
          data: {
            ...(data.name ? { name: data.name.trim() } : {}),
            ...(data.email ? { email: data.email.toLowerCase().trim() } : {}),
          },
        });
      }

      await tx.teacher.update({
        where: { id },
        data: {
          ...(data.employeeId ? { employeeId: data.employeeId.trim() } : {}),
          ...(data.qualification !== undefined ? { qualification: data.qualification } : {}),
          ...(data.specialization !== undefined ? { specialization: data.specialization } : {}),
          ...(data.phone !== undefined ? { phone: data.phone } : {}),
          ...(data.address !== undefined ? { address: data.address } : {}),
          ...(data.status ? { status: data.status } : {}),
        },
      });

      if (data.subjectIds !== undefined) {
        await tx.subject.updateMany({
          where: { teacherId: id },
          data: { teacherId: null },
        });
        if (data.subjectIds.length > 0) {
          await tx.subject.updateMany({
            where: { id: { in: data.subjectIds } },
            data: { teacherId: id },
          });
        }
      }

      if (data.classIds !== undefined) {
        await tx.class.updateMany({
          where: { classTeacherId: id },
          data: { classTeacherId: null },
        });
        if (data.classIds.length > 0) {
          await tx.class.updateMany({
            where: { id: { in: data.classIds } },
            data: { classTeacherId: id },
          });
        }
      }

      return tx.teacher.findUnique({
        where: { id },
        include: {
          user: { select: { id: true, name: true, email: true, isActive: true } },
          subjects: { include: { class: true } },
          homeroomClasses: true,
        },
      });
    });

    return apiSuccess({ teacher: updated });
  } catch (err) {
    console.error("PATCH /api/teachers/[id] error:", err);
    return apiError("Failed to update teacher", 500);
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
    const existing = await prisma.teacher.findUnique({ where: { id } });
    if (!existing) return apiError("Teacher not found", 404);

    await prisma.user.delete({ where: { id: existing.userId } });
    return apiSuccess({ message: "Teacher deleted successfully" });
  } catch (err) {
    console.error("DELETE /api/teachers/[id] error:", err);
    return apiError("Failed to delete teacher", 500);
  }
}
