import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { examinationSchema } from "@/lib/validations";
import type { ExamType, Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const classId = searchParams.get("classId")?.trim() || "";
    const examType = searchParams.get("examType")?.trim() || "";

    const where: Prisma.ExaminationWhereInput = {};

    if (user.role === "STUDENT") {
      if (!user.studentId) return apiError("Student profile not found", 404);
      const student = await prisma.student.findUnique({
        where: { id: user.studentId },
        select: { classId: true },
      });
      if (!student?.classId) return apiSuccess({ examinations: [] });
      where.classId = student.classId;
      where.isPublished = true;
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

    if (examType && ["UNIT_TEST", "MIDTERM", "FINAL", "QUIZ", "PRACTICAL"].includes(examType)) {
      where.examType = examType as ExamType;
    }

    const examinations = await prisma.examination.findMany({
      where,
      include: {
        class: {
          include: { subjects: { select: { id: true, code: true, name: true, maxMarks: true } } },
        },
        _count: { select: { results: true } },
      },
      orderBy: [{ startDate: "desc" }],
    });

    return apiSuccess({ examinations });
  } catch (err) {
    console.error("GET /api/exams error:", err);
    return apiError("Failed to fetch examinations", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = examinationSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    if (new Date(data.endDate) < new Date(data.startDate)) {
      return apiError("End date cannot be earlier than start date", 400);
    }

    if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      const hasAccess = await prisma.class.findFirst({
        where: {
          id: data.classId,
          OR: [
            { classTeacherId: user.teacherId },
            { subjects: { some: { teacherId: user.teacherId } } },
          ],
        },
      });
      if (!hasAccess) {
        return apiError("Forbidden: You are not assigned to this class", 403);
      }
    }

    const examination = await prisma.examination.create({
      data: {
        title: data.title.trim(),
        examType: data.examType,
        classId: data.classId,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        description: data.description ?? null,
        isPublished: data.isPublished,
        createdById: user.id,
      },
      include: {
        class: { select: { id: true, name: true, section: true } },
      },
    });

    return apiSuccess({ examination }, 201);
  } catch (err) {
    console.error("POST /api/exams error:", err);
    return apiError("Failed to create examination", 500);
  }
}
