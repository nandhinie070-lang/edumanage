import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { teacherCreateSchema } from "@/lib/validations";
import type { Prisma, TeacherStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";

    const where: Prisma.TeacherWhereInput = {};
    if (user.role === "TEACHER") {
      where.userId = user.id;
    }

    if (status && ["ACTIVE", "ON_LEAVE", "INACTIVE"].includes(status)) {
      where.status = status as TeacherStatus;
    }

    if (search) {
      where.OR = [
        { employeeId: { contains: search, mode: "insensitive" } },
        { specialization: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const teachers = await prisma.teacher.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, isActive: true } },
        subjects: {
          include: { class: { select: { id: true, name: true, section: true } } },
        },
        homeroomClasses: {
          select: { id: true, name: true, section: true, academicYear: true },
        },
      },
      orderBy: [{ employeeId: "asc" }],
    });

    return apiSuccess({ teachers });
  } catch (err) {
    console.error("GET /api/teachers error:", err);
    return apiError("Failed to fetch teachers", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = teacherCreateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const email = data.email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return apiError("A user with this email already exists", 409);
    }

    const existingEmp = await prisma.teacher.findUnique({
      where: { employeeId: data.employeeId.trim() },
    });
    if (existingEmp) {
      return apiError("Employee ID already exists", 409);
    }

    const passwordHash = await hashPassword(data.password);

    const teacher = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email,
          name: data.name.trim(),
          passwordHash,
          role: "TEACHER",
          isActive: true,
        },
      });

      const createdTeacher = await tx.teacher.create({
        data: {
          userId: createdUser.id,
          employeeId: data.employeeId.trim(),
          qualification: data.qualification ?? null,
          specialization: data.specialization ?? null,
          phone: data.phone ?? null,
          address: data.address ?? null,
          status: data.status ?? "ACTIVE",
        },
      });

      if (data.subjectIds && data.subjectIds.length > 0) {
        await tx.subject.updateMany({
          where: { id: { in: data.subjectIds } },
          data: { teacherId: createdTeacher.id },
        });
      }

      if (data.classIds && data.classIds.length > 0) {
        await tx.class.updateMany({
          where: { id: { in: data.classIds } },
          data: { classTeacherId: createdTeacher.id },
        });
      }

      return tx.teacher.findUnique({
        where: { id: createdTeacher.id },
        include: {
          user: { select: { id: true, name: true, email: true, isActive: true } },
          subjects: { include: { class: true } },
          homeroomClasses: true,
        },
      });
    }, { timeout: 15000 });

    return apiSuccess({ teacher }, 201);
  } catch (err) {
    console.error("POST /api/teachers error:", err);
    return apiError("Failed to create teacher", 500);
  }
}
