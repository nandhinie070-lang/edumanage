import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { DashboardShell } from "@/components/DashboardShell";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "TEACHER") redirect(`/${user.role.toLowerCase()}`);

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
