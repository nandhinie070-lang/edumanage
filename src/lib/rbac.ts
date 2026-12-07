import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { getSession, type AuthenticatedUser } from "./auth";

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status }
  );
}

export async function requireApiAuth(
  allowedRoles?: Role[]
): Promise<{ user: AuthenticatedUser } | { error: NextResponse }> {
  const user = await getSession();
  if (!user) {
    return { error: apiError("Authentication required. Please sign in.", 401) };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      error: apiError("Forbidden. You do not have permission to access this resource.", 403),
    };
  }
  return { user };
}
