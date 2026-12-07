import { clearSessionCookie } from "@/lib/auth";
import { apiSuccess } from "@/lib/rbac";

export async function POST() {
  await clearSessionCookie();
  return apiSuccess({ message: "Signed out successfully" });
}
