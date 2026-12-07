"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

export default function AdminReportsPage() {
  const [stats, setStats] = useState<{
    kpis: Record<string, number>;
  } | null>(null);
  const [attendanceReport, setAttendanceReport] = useState<
    { studentId: string; name: string; rollNumber: string; present: number; absent: number; late: number; percentage: number }[]
  >([]);

  useEffect(() => {
    Promise.all([fetch("/api/dashboard/stats"), fetch("/api/attendance/report")]).then(
      async ([sRes, aRes]) => {
        const [sJson, aJson] = await Promise.all([sRes.json(), aRes.json()]);
        if (sJson.success) setStats(sJson.data);
        if (aJson.success) setAttendanceReport(aJson.data.summary);
      }
    );
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Institutional Reports &amp; Analytics
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Consolidated academic, attendance, and financial summaries from PostgreSQL.
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <p className="text-xs text-slate-500">Overall Attendance Rate</p>
            <p className="mt-1 text-2xl font-bold">{stats.kpis.overallAttendanceRate}%</p>
          </Card>
          <Card>
            <p className="text-xs text-slate-500">Total Fee Collection</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">
              {formatCurrency(stats.kpis.totalFeeCollected)}
            </p>
          </Card>
          <Card>
            <p className="text-xs text-slate-500">Outstanding Receivables</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">
              {formatCurrency(stats.kpis.totalFeePending)}
            </p>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Student Attendance Standing</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Roll No</th>
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 pr-4">Present</th>
                <th className="py-2.5 pr-4">Late</th>
                <th className="py-2.5 pr-4">Absent</th>
                <th className="py-2.5">Standing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {attendanceReport.map((r) => (
                <tr key={r.studentId}>
                  <td className="py-2.5 pr-4 font-medium">{r.rollNumber}</td>
                  <td className="py-2.5 pr-4">{r.name}</td>
                  <td className="py-2.5 pr-4">{r.present}</td>
                  <td className="py-2.5 pr-4">{r.late}</td>
                  <td className="py-2.5 pr-4">{r.absent}</td>
                  <td className="py-2.5">
                    <Badge variant={r.percentage >= 75 ? "success" : "danger"}>
                      {r.percentage}%
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
