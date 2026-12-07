import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, requireApiAuth } from "@/lib/rbac";
import { feePaymentSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = feePaymentSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Validation failed", 400);
    }

    const { feeId, amount, paymentMethod, transactionRef, notes } = parsed.data;

    // Atomic database transaction for fee payment update
    const result = await prisma.$transaction(async (tx) => {
      const fee = await tx.fee.findUnique({ where: { id: feeId } });
      if (!fee) {
        throw new Error("FEE_NOT_FOUND");
      }
      if (amount > fee.pendingAmount) {
        throw new Error(`EXCEEDS_PENDING:${fee.pendingAmount}`);
      }

      const newPaid = Math.round((fee.paidAmount + amount) * 100) / 100;
      const newPending = Math.max(0, Math.round((fee.totalAmount - newPaid) * 100) / 100);
      const newStatus = newPending === 0 ? "PAID" : "PARTIAL";

      const payment = await tx.feePayment.create({
        data: {
          feeId,
          amount,
          paymentMethod,
          transactionRef: transactionRef?.trim() || `REF-${Date.now()}`,
          notes: notes?.trim() || null,
          recordedById: user.id,
          isSampleData: paymentMethod === "ONLINE_DEMO",
        },
      });

      const updatedFee = await tx.fee.update({
        where: { id: feeId },
        data: {
          paidAmount: newPaid,
          pendingAmount: newPending,
          status: newStatus,
        },
        include: {
          category: true,
          payments: { orderBy: { paymentDate: "desc" } },
        },
      });

      return { payment, fee: updatedFee };
    });

    return apiSuccess(result, 201);
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "FEE_NOT_FOUND") {
        return apiError("Fee record not found", 404);
      }
      if (err.message.startsWith("EXCEEDS_PENDING:")) {
        const pending = err.message.split(":")[1];
        return apiError(`Payment amount cannot exceed pending balance ($${pending})`, 400);
      }
    }
    console.error("POST /api/fees/payments error:", err);
    return apiError("Failed to record fee payment", 500);
  }
}
