import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { feeCreateSchema } from "@/lib/validations";
import type { FeeStatus, Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN", "STUDENT"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status")?.trim() || "";
    const studentId = searchParams.get("studentId")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";

    const where: Prisma.FeeWhereInput = {};
    if (user.role === "STUDENT") {
      if (!user.studentId) return apiError("Student profile not found", 404);
      where.studentId = user.studentId;
    } else if (studentId) {
      where.studentId = studentId;
    }

    if (status && ["PENDING", "PARTIAL", "PAID", "OVERDUE"].includes(status)) {
      where.status = status as FeeStatus;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { student: { rollNumber: { contains: search, mode: "insensitive" } } },
        { student: { user: { name: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const fees = await prisma.fee.findMany({
      where,
      include: {
        category: true,
        student: {
          include: {
            user: { select: { name: true, email: true } },
            class: { select: { name: true, section: true } },
          },
        },
        payments: { orderBy: { paymentDate: "desc" } },
      },
      orderBy: [{ dueDate: "asc" }],
    });

    return apiSuccess({ fees });
  } catch (err) {
    console.error("GET /api/fees error:", err);
    return apiError("Failed to fetch fee records", 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = feeCreateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const fee = await prisma.fee.create({
      data: {
        studentId: data.studentId,
        categoryId: data.categoryId,
        title: data.title.trim(),
        totalAmount: data.totalAmount,
        paidAmount: 0,
        pendingAmount: data.totalAmount,
        dueDate: new Date(data.dueDate),
        status: "PENDING",
        academicYear: data.academicYear,
        isSampleData: false,
      },
      include: {
        category: true,
        student: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
    });

    return apiSuccess({ fee }, 201);
  } catch (err) {
    console.error("POST /api/fees error:", err);
    return apiError("Failed to create fee record", 500);
  }
}
