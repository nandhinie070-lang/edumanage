"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

interface AttendanceItem {
  id: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE";
  subject: { name: string; code: string } | null;
}

export default function StudentAttendancePage() {
  const [records, setRecords] = useState<AttendanceItem[]>([]);

  useEffect(() => {
    fetch("/api/attendance")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setRecords(json.data.records);
      });
  }, []);

  const total = records.length;
  const present = records.filter((r) => r.status === "PRESENT").length;
  const late = records.filter((r) => r.status === "LATE").length;
  const absent = records.filter((r) => r.status === "ABSENT").length;
  const pct = total > 0 ? Math.round(((present + late) / total) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">My Attendance</h2>
        <p className="text-sm text-slate-500">Attendance percentage and subject-wise history.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <Card>
          <p className="text-xs text-slate-500">Overall %</p>
          <p className="mt-1 text-2xl font-bold text-[#1E3A8A] dark:text-sky-400">{pct}%</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Present</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{present}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Late</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{late}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Absent</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{absent}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance History</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Subject</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4">{formatDate(r.date)}</td>
                  <td className="py-2.5 pr-4">
                    {r.subject ? `${r.subject.code} - ${r.subject.name}` : "Daily Homeroom"}
                  </td>
                  <td className="py-2.5">
                    <Badge
                      variant={
                        r.status === "PRESENT"
                          ? "success"
                          : r.status === "LATE"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-slate-500">
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
