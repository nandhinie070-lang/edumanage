import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { studentUpdateSchema } from "@/lib/validations";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const { id } = await context.params;

  try {
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, isActive: true } },
        class: { include: { subjects: true } },
        attendances: { orderBy: { date: "desc" }, take: 30 },
        results: {
          include: { examination: true, subject: true },
          orderBy: { createdAt: "desc" },
        },
        fees: { include: { category: true, payments: true } },
      },
    });

    if (!student) {
      return apiError("Student not found", 404);
    }

    if (user.role === "STUDENT" && user.studentId !== student.id) {
      return apiError("Forbidden: You can only view your own profile", 403);
    }

    if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      const hasAccess = await prisma.class.findFirst({
        where: {
          id: student.classId ?? "",
          OR: [
            { classTeacherId: user.teacherId },
            { subjects: { some: { teacherId: user.teacherId } } },
          ],
        },
      });
      if (!hasAccess) {
        return apiError("Forbidden: Student is not in your assigned classes", 403);
      }
    }

    return apiSuccess({ student });
  } catch (err) {
    console.error("GET /api/students/[id] error:", err);
    return apiError("Failed to fetch student details", 500);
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
    const parsed = studentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const existing = await prisma.student.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!existing) {
      return apiError("Student not found", 404);
    }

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

      return tx.student.update({
        where: { id },
        data: {
          ...(data.rollNumber ? { rollNumber: data.rollNumber.trim() } : {}),
          ...(data.admissionNo ? { admissionNo: data.admissionNo.trim() } : {}),
          ...(data.dateOfBirth !== undefined
            ? { dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null }
            : {}),
          ...(data.gender !== undefined ? { gender: data.gender } : {}),
          ...(data.phone !== undefined ? { phone: data.phone } : {}),
          ...(data.address !== undefined ? { address: data.address } : {}),
          ...(data.guardianName !== undefined ? { guardianName: data.guardianName } : {}),
          ...(data.guardianPhone !== undefined ? { guardianPhone: data.guardianPhone } : {}),
          ...(data.classId !== undefined ? { classId: data.classId || null } : {}),
          ...(data.status ? { status: data.status } : {}),
        },
        include: {
          user: { select: { id: true, name: true, email: true, isActive: true } },
          class: { select: { id: true, name: true, section: true } },
        },
      });
    });

    return apiSuccess({ student: updated });
  } catch (err) {
    console.error("PATCH /api/students/[id] error:", err);
    return apiError("Failed to update student", 500);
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
    const existing = await prisma.student.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Student not found", 404);
    }

    // Deleting User cascades to Student, Attendance, Result, Fee
    await prisma.user.delete({ where: { id: existing.userId } });

    return apiSuccess({ message: "Student deleted successfully" });
  } catch (err) {
    console.error("DELETE /api/students/[id] error:", err);
    return apiError("Failed to delete student", 500);
  }
}
