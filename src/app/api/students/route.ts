import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { studentCreateSchema } from "@/lib/validations";
import type { Prisma, StudentStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "TEACHER"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const classId = searchParams.get("classId")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";

    const where: Prisma.StudentWhereInput = {};

    if (user.role === "TEACHER") {
      if (!user.teacherId) return apiError("Teacher profile not found", 404);
      const [subjects, homerooms] = await Promise.all([
        prisma.subject.findMany({
          where: { teacherId: user.teacherId },
          select: { classId: true },
        }),
        prisma.class.findMany({
          where: { classTeacherId: user.teacherId },
          select: { id: true },
        }),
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

    if (status && ["ACTIVE", "INACTIVE", "GRADUATED", "SUSPENDED"].includes(status)) {
      where.status = status as StudentStatus;
    }

    if (search) {
      where.OR = [
        { rollNumber: { contains: search, mode: "insensitive" } },
        { admissionNo: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, isActive: true } },
        class: { select: { id: true, name: true, section: true, academicYear: true } },
      },
      orderBy: [{ rollNumber: "asc" }],
    });

    return apiSuccess({ students });
  } catch (err) {
    console.error("GET /api/students error:", err);
    return apiError("Failed to fetch students", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = studentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const email = data.email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return apiError("A user with this email already exists", 409);
    }

    const existingRoll = await prisma.student.findFirst({
      where: { OR: [{ rollNumber: data.rollNumber }, { admissionNo: data.admissionNo }] },
    });
    if (existingRoll) {
      return apiError("Roll number or Admission number already exists", 409);
    }

    const passwordHash = await hashPassword(data.password || "Student@123");

    const student = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email,
          name: data.name.trim(),
          passwordHash,
          role: "STUDENT",
          isActive: true,
        },
      });

      return tx.student.create({
        data: {
          userId: createdUser.id,
          rollNumber: data.rollNumber.trim(),
          admissionNo: data.admissionNo.trim(),
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
          gender: data.gender ?? null,
          phone: data.phone ?? null,
          address: data.address ?? null,
          guardianName: data.guardianName ?? null,
          guardianPhone: data.guardianPhone ?? null,
          classId: data.classId || null,
          status: data.status ?? "ACTIVE",
        },
        include: {
          user: { select: { id: true, name: true, email: true, isActive: true } },
          class: { select: { id: true, name: true, section: true } },
        },
      });
    }, { timeout: 15000 });

    return apiSuccess({ student }, 201);
  } catch (err) {
    console.error("POST /api/students error:", err);
    return apiError("Failed to create student", 500);
  }
}
