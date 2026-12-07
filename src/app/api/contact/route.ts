import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validations";
import { apiError, apiSuccess } from "@/lib/rbac";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid inquiry data", 400);
    }

    const inquiry = await prisma.contactInquiry.create({
      data: parsed.data,
    });

    return apiSuccess({ id: inquiry.id, message: "Thank you for contacting EduManage. Your inquiry has been recorded." }, 201);
  } catch (err) {
    console.error("Contact inquiry error:", err);
    return apiError("Failed to submit inquiry", 500);
  }
}
