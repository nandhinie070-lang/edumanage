import { NextRequest } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword, signSessionToken, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { apiError, apiSuccess } from "@/lib/rbac";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid registration details", 400);
    }

    const email = parsed.data.email.toLowerCase().trim();
    const name = parsed.data.name.trim();

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return apiError("An account with this email already exists. Please sign in instead.", 409);
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const suffix = `${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;

    // Public registration is strictly limited to STUDENT accounts.
    const created = await prisma.$transaction(
      async (tx) => {
        const user = await tx.user.create({
          data: {
            email,
            name,
            passwordHash,
            role: "STUDENT",
            isActive: true,
            isSampleData: false,
          },
        });

        const student = await tx.student.create({
          data: {
            userId: user.id,
            rollNumber: `REG-${suffix}`,
            admissionNo: `ADM-${suffix}`,
            status: "ACTIVE",
            isSampleData: false,
          },
        });

        return { user, student };
      },
      { timeout: 15000 }
    );

    const token = await signSessionToken({
      sub: created.user.id,
      email: created.user.email,
      name: created.user.name,
      role: "STUDENT",
    });

    await setSessionCookie(token);

    return apiSuccess(
      {
        user: {
          id: created.user.id,
          email: created.user.email,
          name: created.user.name,
          role: created.user.role,
          studentId: created.student.id,
          teacherId: null,
        },
      },
      201
    );
  } catch (err) {
    console.error("Registration error:", err);
    return apiError("Unable to complete registration. Please try again.", 500);
  }
}
