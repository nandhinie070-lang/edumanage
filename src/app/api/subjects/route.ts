import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { subjectSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const classId = searchParams.get("classId")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";

    const where: Record<string, unknown> = {};
    if (classId) where.classId = classId;

    if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      where.teacherId = user.teacherId;
    } else if (user.role === "STUDENT") {
      if (!user.studentId) return apiError("Student profile not found", 404);
      const student = await prisma.student.findUnique({
        where: { id: user.studentId },
        select: { classId: true },
      });
      if (!student?.classId) return apiSuccess({ subjects: [] });
      where.classId = student.classId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { code: { contains: search, mode: "insensitive" } },
      ];
    }

    const subjects = await prisma.subject.findMany({
      where,
      include: {
        class: { select: { id: true, name: true, section: true } },
        teacher: { include: { user: { select: { name: true, email: true } } } },
      },
      orderBy: [{ code: "asc" }],
    });

    return apiSuccess({ subjects });
  } catch (err) {
    console.error("GET /api/subjects error:", err);
    return apiError("Failed to fetch subjects", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = subjectSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const existing = await prisma.subject.findUnique({
      where: { code_classId: { code: data.code.trim().toUpperCase(), classId: data.classId } },
    });
    if (existing) {
      return apiError("Subject code already exists for this class", 409);
    }

    const subject = await prisma.subject.create({
      data: {
        code: data.code.trim().toUpperCase(),
        name: data.name.trim(),
        description: data.description ?? null,
        maxMarks: data.maxMarks,
        passMarks: data.passMarks,
        classId: data.classId,
        teacherId: data.teacherId || null,
      },
      include: {
        class: { select: { id: true, name: true, section: true } },
        teacher: { include: { user: { select: { name: true, email: true } } } },
      },
    });

    return apiSuccess({ subject }, 201);
  } catch (err) {
    console.error("POST /api/subjects error:", err);
    return apiError("Failed to create subject", 500);
  }
}
