import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { classSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = classSchema.partial().safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const data = parsed.data;
    const updated = await prisma.class.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.section ? { section: data.section.trim() } : {}),
        ...(data.academicYear ? { academicYear: data.academicYear.trim() } : {}),
        ...(data.roomNumber !== undefined ? { roomNumber: data.roomNumber } : {}),
        ...(data.capacity !== undefined ? { capacity: data.capacity } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.classTeacherId !== undefined ? { classTeacherId: data.classTeacherId || null } : {}),
      },
      include: {
        classTeacher: { include: { user: { select: { name: true, email: true } } } },
        _count: { select: { students: true, subjects: true } },
      },
    });

    return apiSuccess({ class: updated });
  } catch (err) {
    console.error("PATCH /api/classes/[id] error:", err);
    return apiError("Failed to update class", 500);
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
    await prisma.class.delete({ where: { id } });
    return apiSuccess({ message: "Class deleted successfully" });
  } catch (err) {
    console.error("DELETE /api/classes/[id] error:", err);
    return apiError("Failed to delete class", 500);
  }
}
