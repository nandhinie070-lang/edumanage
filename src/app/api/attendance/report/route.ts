import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const classId = searchParams.get("classId")?.trim() || "";
    const monthParam = searchParams.get("month")?.trim() || ""; // YYYY-MM

    let startDate: Date | undefined;
    let endDate: Date | undefined;
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const [y, m] = monthParam.split("-").map(Number);
      startDate = new Date(Date.UTC(y, m - 1, 1));
      endDate = new Date(Date.UTC(y, m, 0));
    }

    const where: Record<string, unknown> = {};
    if (startDate && endDate) {
      where.date = { gte: startDate, lte: endDate };
    }

    if (user.role === "STUDENT") {
      if (!user.studentId) return apiError("Student profile not found", 404);
      where.studentId = user.studentId;
    } else if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      const [subjects, homerooms] = await Promise.all([
        prisma.subject.findMany({ where: { teacherId: user.teacherId }, select: { classId: true } }),
        prisma.class.findMany({ where: { classTeacherId: user.teacherId }, select: { id: true } }),
      ]);
      const allowedClassIds = Array.from(
        new Set([...subjects.map((s) => s.classId), ...homerooms.map((c) => c.id)])
      );
      where.classId = classId && allowedClassIds.includes(classId)
        ? classId
        : { in: allowedClassIds };
    } else if (classId) {
      where.classId = classId;
    }

    const rows = await prisma.attendance.findMany({
      where,
      include: {
        student: { include: { user: { select: { name: true } } } },
        subject: { select: { id: true, name: true, code: true } },
      },
    });

    // Aggregate per student
    const byStudent = new Map<
      string,
      {
        studentId: string;
        name: string;
        rollNumber: string;
        present: number;
        absent: number;
        late: number;
        total: number;
        percentage: number;
      }
    >();

    for (const r of rows) {
      const entry = byStudent.get(r.studentId) || {
        studentId: r.studentId,
        name: r.student.user.name,
        rollNumber: r.student.rollNumber,
        present: 0,
        absent: 0,
        late: 0,
        total: 0,
        percentage: 0,
      };
      if (r.status === "PRESENT") entry.present += 1;
      if (r.status === "ABSENT") entry.absent += 1;
      if (r.status === "LATE") entry.late += 1;
      entry.total += 1;
      entry.percentage = Math.round(((entry.present + entry.late) / entry.total) * 1000) / 10;
      byStudent.set(r.studentId, entry);
    }

    return apiSuccess({
      summary: Array.from(byStudent.values()).sort((a, b) =>
        a.rollNumber.localeCompare(b.rollNumber)
      ),
    });
  } catch (err) {
    console.error("GET /api/attendance/report error:", err);
    return apiError("Failed to generate attendance report", 500);
  }
}
