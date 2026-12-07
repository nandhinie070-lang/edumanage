"use client";

import React, { useEffect, useState } from "react";
import { CalendarCheck, CreditCard, FileSpreadsheet, GraduationCap } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

interface StudentStats {
  student: {
    rollNumber: string;
    admissionNo: string;
    user: { name: string; email: string };
    class: {
      name: string;
      section: string;
      academicYear: string;
      classTeacher: { user: { name: string } } | null;
      subjects: { id: string; code: string; name: string }[];
    } | null;
  };
  kpis: {
    attendanceRate: number;
    present: number;
    late: number;
    absent: number;
    averagePercentage: number;
    totalExamsTaken: number;
    totalFee: number;
    paidFee: number;
    pendingFee: number;
  };
  recentResults: {
    id: string;
    marksObtained: number;
    maxMarks: number;
    subject: { name: string; code: string };
    examination: { title: string };
  }[];
}

export default function StudentOverviewPage() {
  const [data, setData] = useState<StudentStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
        ))}
      </div>
    );
  }

  const { student, kpis, recentResults } = data;
  const chartData = recentResults.map((r) => ({
    subject: r.subject.code,
    percentage: r.maxMarks > 0 ? Math.round((r.marksObtained / r.maxMarks) * 100) : 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome, {student.user.name}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Roll No: {student.rollNumber} •{" "}
            {student.class ? `${student.class.name} - Section ${student.class.section}` : "Unassigned"}
          </p>
        </div>
        {student.class && (
          <Badge variant="info">Academic Year {student.class.academicYear}</Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Attendance Rate</p>
            <p className="mt-1 text-2xl font-bold">{kpis.attendanceRate}%</p>
          </div>
          <CalendarCheck className="h-7 w-7 text-emerald-600" />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Academic Average</p>
            <p className="mt-1 text-2xl font-bold">{kpis.averagePercentage}%</p>
          </div>
          <FileSpreadsheet className="h-7 w-7 text-[#1E3A8A] dark:text-sky-400" />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Pending Fees</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">
              {formatCurrency(kpis.pendingFee)}
            </p>
          </div>
          <CreditCard className="h-7 w-7 text-amber-600" />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Enrolled Subjects</p>
            <p className="mt-1 text-2xl font-bold">{student.class?.subjects.length ?? 0}</p>
          </div>
          <GraduationCap className="h-7 w-7 text-sky-600" />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Subject-wise Performance (%)</CardTitle>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="percentage" fill="#0EA5E9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Class &amp; Subject Details</CardTitle>
          </CardHeader>
          <div className="space-y-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <p className="text-xs text-slate-500">Homeroom Teacher</p>
              <p className="font-semibold">
                {student.class?.classTeacher?.user.name || "Not assigned"}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">Enrolled Subjects</p>
              <div className="flex flex-wrap gap-2">
                {student.class?.subjects.map((sub) => (
                  <Badge key={sub.id} variant="info">
                    {sub.code}: {sub.name}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
