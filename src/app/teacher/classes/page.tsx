"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

interface ClassOpt {
  id: string;
  name: string;
  section: string;
}

interface StudentItem {
  id: string;
  rollNumber: string;
  admissionNo: string;
  status: string;
  user: { name: string; email: string };
  class: ClassOpt | null;
}

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<ClassOpt[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setClasses(json.data.classes);
      });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedClass) params.set("classId", selectedClass);
    if (search) params.set("search", search);
    fetch(`/api/students?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setStudents(json.data.students);
      });
  }, [selectedClass, search]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Assigned Classes &amp; Students
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          View students enrolled in your assigned classes.
        </p>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Search student by name or roll number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <Select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
            <option value="">All My Assigned Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} - {c.section}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <CardHeader className="p-5 pb-0">
          <CardTitle>Student Roster ({students.length})</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto p-5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Roll No</th>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Class</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-4 font-medium">{s.rollNumber}</td>
                  <td className="py-2.5 pr-4 font-semibold">{s.user.name}</td>
                  <td className="py-2.5 pr-4 text-slate-500">{s.user.email}</td>
                  <td className="py-2.5 pr-4">
                    {s.class ? `${s.class.name} - ${s.class.section}` : "—"}
                  </td>
                  <td className="py-2.5">
                    <Badge variant="success">{s.status}</Badge>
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
