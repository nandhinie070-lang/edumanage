import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { DashboardShell } from "@/components/DashboardShell";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect(`/${user.role.toLowerCase()}`);

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
