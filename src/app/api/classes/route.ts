import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { classSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";

    const where: Record<string, unknown> = {};
    if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      where.OR = [
        { classTeacherId: user.teacherId },
        { subjects: { some: { teacherId: user.teacherId } } },
      ];
    } else if (user.role === "STUDENT") {
      if (!user.studentId) return apiError("Student profile not found", 404);
      where.students = { some: { id: user.studentId } };
    }

    if (search) {
      where.AND = [
        {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { section: { contains: search, mode: "insensitive" } },
          ],
        },
      ];
    }

    const classes = await prisma.class.findMany({
      where,
      include: {
        classTeacher: {
          include: { user: { select: { name: true, email: true } } },
        },
        _count: { select: { students: true, subjects: true } },
      },
      orderBy: [{ name: "asc" }, { section: "asc" }],
    });

    return apiSuccess({ classes });
  } catch (err) {
    console.error("GET /api/classes error:", err);
    return apiError("Failed to fetch classes", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = classSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const existing = await prisma.class.findUnique({
      where: {
        name_section_academicYear: {
          name: data.name.trim(),
          section: data.section.trim(),
          academicYear: data.academicYear.trim(),
        },
      },
    });
    if (existing) {
      return apiError("A class with this name, section, and academic year already exists", 409);
    }

    const created = await prisma.class.create({
      data: {
        name: data.name.trim(),
        section: data.section.trim(),
        academicYear: data.academicYear.trim(),
        roomNumber: data.roomNumber ?? null,
        capacity: data.capacity,
        description: data.description ?? null,
        classTeacherId: data.classTeacherId || null,
      },
      include: {
        classTeacher: { include: { user: { select: { name: true, email: true } } } },
        _count: { select: { students: true, subjects: true } },
      },
    });

    return apiSuccess({ class: created }, 201);
  } catch (err) {
    console.error("POST /api/classes error:", err);
    return apiError("Failed to create class", 500);
  }
}
