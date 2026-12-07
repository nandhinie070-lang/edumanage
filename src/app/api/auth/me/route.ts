import { getSession } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/rbac";

export async function GET() {
  const user = await getSession();
  if (!user) {
    return apiError("Not authenticated", 401);
  }
  return apiSuccess({ user });
}
