"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, CalendarCheck, FileSpreadsheet, Users, School } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface TeacherStats {
  kpis: {
    assignedClasses: number;
    assignedSubjects: number;
    totalStudents: number;
    totalExams: number;
    attendanceRate: number;
  };
  assignedSubjects: {
    id: string;
    code: string;
    name: string;
    maxMarks: number;
    class: { id: string; name: string; section: string };
  }[];
  homeroomClasses: { id: string; name: string; section: string; academicYear: string }[];
}

export default function TeacherOverviewPage() {
  const [data, setData] = useState<TeacherStats | null>(null);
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

  const cards = [
    { label: "Assigned Classes", value: data.kpis.assignedClasses, icon: School },
    { label: "Assigned Subjects", value: data.kpis.assignedSubjects, icon: BookOpen },
    { label: "My Students", value: data.kpis.totalStudents, icon: Users },
    { label: "Class Attendance Rate", value: `${data.kpis.attendanceRate}%`, icon: CalendarCheck },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Teacher Dashboard</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your assigned classes, subjects, daily attendance, and student marks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">{c.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{c.value}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#1E3A8A] dark:bg-slate-800 dark:text-sky-400">
                <Icon className="h-5 w-5" />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Assigned Subjects</CardTitle>
          </CardHeader>
          <div className="space-y-2.5">
            {data.assignedSubjects.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {sub.code} — {sub.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {sub.class.name} - {sub.class.section}
                  </p>
                </div>
                <Badge variant="info">Max: {sub.maxMarks}</Badge>
              </div>
            ))}
            {data.assignedSubjects.length === 0 && (
              <p className="text-sm text-slate-500">No subjects assigned yet.</p>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#1E3A8A] dark:text-sky-400" />
              Homeroom Classes
            </CardTitle>
          </CardHeader>
          <div className="space-y-2.5">
            {data.homeroomClasses.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <span className="font-semibold">
                  {cls.name} - Section {cls.section}
                </span>
                <Badge variant="success">{cls.academicYear}</Badge>
              </div>
            ))}
            {data.homeroomClasses.length === 0 && (
              <p className="text-sm text-slate-500">No homeroom classes assigned.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
