import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { attendanceBulkSchema } from "@/lib/validations";
import type { AttendanceStatus, Prisma } from "@prisma/client";

function parseUtcDate(dateStr: string): Date {
  const d = new Date(dateStr);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const classId = searchParams.get("classId")?.trim() || "";
    const subjectId = searchParams.get("subjectId")?.trim() || "";
    const studentId = searchParams.get("studentId")?.trim() || "";
    const date = searchParams.get("date")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";

    const where: Prisma.AttendanceWhereInput = {};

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
      if (classId && !allowedClassIds.includes(classId)) {
        return apiError("Forbidden: You are not assigned to this class", 403);
      }
      where.classId = classId || { in: allowedClassIds };
    } else if (classId) {
      where.classId = classId;
    }

    if (subjectId) where.subjectId = subjectId;
    if (studentId && user.role !== "STUDENT") where.studentId = studentId;
    if (date) where.date = parseUtcDate(date);
    if (status && ["PRESENT", "ABSENT", "LATE"].includes(status)) {
      where.status = status as AttendanceStatus;
    }

    const records = await prisma.attendance.findMany({
      where,
      include: {
        student: {
          include: { user: { select: { name: true, email: true } } },
        },
        class: { select: { id: true, name: true, section: true } },
        subject: { select: { id: true, name: true, code: true } },
        markedBy: { select: { name: true } },
      },
      orderBy: [{ date: "desc" }, { student: { rollNumber: "asc" } }],
      take: 250,
    });

    return apiSuccess({ records });
  } catch (err) {
    console.error("GET /api/attendance error:", err);
    return apiError("Failed to fetch attendance records", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = attendanceBulkSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const { classId, subjectId, date, entries } = parsed.data;
    const dateOnly = parseUtcDate(date);

    // Server-side RBAC check for Teacher
    if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      const hasClassAccess = await prisma.class.findFirst({
        where: {
          id: classId,
          OR: [
            { classTeacherId: user.teacherId },
            { subjects: { some: { teacherId: user.teacherId } } },
          ],
        },
      });
      if (!hasClassAccess) {
        return apiError("Forbidden: You are not assigned to mark attendance for this class", 403);
      }
    }

    const normalizedSubjectId = subjectId || null;

    // Prevent duplicates and allow clean upsert inside a transaction
    const results = await prisma.$transaction(async (tx) => {
      const saved = [];
      for (const entry of entries) {
        if (normalizedSubjectId) {
          const rec = await tx.attendance.upsert({
            where: {
              studentId_date_subjectId: {
                studentId: entry.studentId,
                date: dateOnly,
                subjectId: normalizedSubjectId,
              },
            },
            update: {
              status: entry.status,
              remarks: entry.remarks ?? null,
              markedById: user.id,
            },
            create: {
              studentId: entry.studentId,
              classId,
              subjectId: normalizedSubjectId,
              date: dateOnly,
              status: entry.status,
              remarks: entry.remarks ?? null,
              markedById: user.id,
            },
          });
          saved.push(rec);
        } else {
          // Daily homeroom attendance where subjectId is null
          const existing = await tx.attendance.findFirst({
            where: {
              studentId: entry.studentId,
              date: dateOnly,
              subjectId: null,
            },
          });
          if (existing) {
            const rec = await tx.attendance.update({
              where: { id: existing.id },
              data: {
                status: entry.status,
                remarks: entry.remarks ?? null,
                markedById: user.id,
              },
            });
            saved.push(rec);
          } else {
            const rec = await tx.attendance.create({
              data: {
                studentId: entry.studentId,
                classId,
                subjectId: null,
                date: dateOnly,
                status: entry.status,
                remarks: entry.remarks ?? null,
                markedById: user.id,
              },
            });
            saved.push(rec);
          }
        }
      }
      return saved;
    });

    return apiSuccess({ count: results.length, message: "Attendance saved successfully" }, 201);
  } catch (err) {
    console.error("POST /api/attendance error:", err);
    return apiError("Failed to save attendance", 500);
  }
}
