import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { resultEntrySchema } from "@/lib/validations";
import { calculateGrade } from "@/lib/utils";
import type { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const examinationId = searchParams.get("examinationId")?.trim() || "";
    const subjectId = searchParams.get("subjectId")?.trim() || "";
    const studentId = searchParams.get("studentId")?.trim() || "";

    const where: Prisma.ResultWhereInput = {};
    if (examinationId) where.examinationId = examinationId;
    if (subjectId) where.subjectId = subjectId;

    if (user.role === "STUDENT") {
      if (!user.studentId) return apiError("Student profile not found", 404);
      where.studentId = user.studentId;
      where.examination = { isPublished: true };
    } else if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      where.subject = { teacherId: user.teacherId };
    } else if (studentId) {
      where.studentId = studentId;
    }

    const [results, gradingRules] = await Promise.all([
      prisma.result.findMany({
        where,
        include: {
          examination: {
            select: { id: true, title: true, examType: true, isPublished: true, classId: true },
          },
          student: {
            include: { user: { select: { name: true, email: true } } },
          },
          subject: { select: { id: true, code: true, name: true, maxMarks: true, passMarks: true } },
        },
        orderBy: [{ examination: { startDate: "desc" } }, { student: { rollNumber: "asc" } }],
      }),
      prisma.gradingRule.findMany({ orderBy: { minPercentage: "desc" } }),
    ]);

    const enriched = results.map((r) => {
      const percentage = r.maxMarks > 0 ? Math.round((r.marksObtained / r.maxMarks) * 1000) / 10 : 0;
      const { grade, gradePoint } = calculateGrade(percentage, gradingRules);
      return {
        ...r,
        percentage,
        grade,
        gradePoint,
      };
    });

    return apiSuccess({ results: enriched, gradingRules });
  } catch (err) {
    console.error("GET /api/results error:", err);
    return apiError("Failed to fetch results", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = resultEntrySchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const { examinationId, subjectId, entries } = parsed.data;

    const [exam, subject] = await Promise.all([
      prisma.examination.findUnique({ where: { id: examinationId } }),
      prisma.subject.findUnique({ where: { id: subjectId } }),
    ]);

    if (!exam) return apiError("Examination not found", 404);
    if (!subject) return apiError("Subject not found", 404);
    if (subject.classId !== exam.classId) {
      return apiError("Subject does not belong to the examination's class", 400);
    }

    if (user.role === "TEACHER") {
      if (!user.teacherId || subject.teacherId !== user.teacherId) {
        return apiError("Forbidden: You are not assigned to teach this subject", 403);
      }
    }

    // Server-side validation: marksObtained <= maxMarks and <= subject.maxMarks
    for (const entry of entries) {
      if (entry.marksObtained > entry.maxMarks) {
        return apiError(
          `Marks obtained (${entry.marksObtained}) cannot exceed max marks (${entry.maxMarks})`,
          400
        );
      }
      if (entry.maxMarks > subject.maxMarks) {
        return apiError(
          `Max marks (${entry.maxMarks}) cannot exceed subject maximum (${subject.maxMarks})`,
          400
        );
      }
    }

    const saved = await prisma.$transaction(async (tx) => {
      const out = [];
      for (const entry of entries) {
        const res = await tx.result.upsert({
          where: {
            examinationId_studentId_subjectId: {
              examinationId,
              studentId: entry.studentId,
              subjectId,
            },
          },
          update: {
            marksObtained: entry.marksObtained,
            maxMarks: entry.maxMarks,
            remarks: entry.remarks ?? null,
            enteredById: user.id,
          },
          create: {
            examinationId,
            studentId: entry.studentId,
            subjectId,
            marksObtained: entry.marksObtained,
            maxMarks: entry.maxMarks,
            remarks: entry.remarks ?? null,
            enteredById: user.id,
          },
        });
        out.push(res);
      }
      return out;
    });

    return apiSuccess({ count: saved.length, message: "Marks saved successfully" }, 201);
  } catch (err) {
    console.error("POST /api/results error:", err);
    return apiError("Failed to save examination marks", 500);
  }
}
