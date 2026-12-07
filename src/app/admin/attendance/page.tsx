"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

interface ClassOpt {
  id: string;
  name: string;
  section: string;
}

interface SubjectOpt {
  id: string;
  code: string;
  name: string;
  class: { id: string };
}

interface StudentRow {
  id: string;
  rollNumber: string;
  user: { name: string };
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE";
  remarks: string | null;
  student: { rollNumber: string; user: { name: string } };
  class: { name: string; section: string };
  subject: { name: string; code: string } | null;
}

interface ReportRow {
  studentId: string;
  name: string;
  rollNumber: string;
  present: number;
  absent: number;
  late: number;
  total: number;
  percentage: number;
}

export default function AdminAttendancePage() {
  const [classes, setClasses] = useState<ClassOpt[]>([]);
  const [subjects, setSubjects] = useState<SubjectOpt[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [report, setReport] = useState<ReportRow[]>([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [monthFilter, setMonthFilter] = useState(() => new Date().toISOString().slice(0, 7));

  const [marks, setMarks] = useState<Record<string, "PRESENT" | "ABSENT" | "LATE">>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMeta = useCallback(async () => {
    const [cRes, sRes] = await Promise.all([fetch("/api/classes"), fetch("/api/subjects")]);
    const [cJson, sJson] = await Promise.all([cRes.json(), sRes.json()]);
    if (cJson.success) {
      setClasses(cJson.data.classes);
      if (cJson.data.classes[0] && !selectedClass) {
        setSelectedClass(cJson.data.classes[0].id);
      }
    }
    if (sJson.success) setSubjects(sJson.data.subjects);
  }, [selectedClass]);

  const loadClassData = useCallback(async () => {
    if (!selectedClass) return;
    const [stRes, attRes, repRes] = await Promise.all([
      fetch(`/api/students?classId=${selectedClass}`),
      fetch(`/api/attendance?classId=${selectedClass}`),
      fetch(`/api/attendance/report?classId=${selectedClass}&month=${monthFilter}`),
    ]);
    const [stJson, attJson, repJson] = await Promise.all([
      stRes.json(),
      attRes.json(),
      repRes.json(),
    ]);
    if (stJson.success) {
      setStudents(stJson.data.students);
      const initial: Record<string, "PRESENT" | "ABSENT" | "LATE"> = {};
      for (const s of stJson.data.students) initial[s.id] = "PRESENT";
      setMarks(initial);
    }
    if (attJson.success) setRecords(attJson.data.records);
    if (repJson.success) setReport(repJson.data.summary);
  }, [selectedClass, monthFilter]);

  useEffect(() => {
    void Promise.resolve().then(() => loadMeta());
  }, [loadMeta]);

  useEffect(() => {
    void Promise.resolve().then(() => loadClassData());
  }, [loadClassData]);

  const handleSaveAttendance = async () => {
    if (!selectedClass || students.length === 0) return;
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId: selectedClass,
          subjectId: selectedSubject || null,
          date: selectedDate,
          entries: students.map((s) => ({
            studentId: s.id,
            status: marks[s.id] || "PRESENT",
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save attendance");
      } else {
        setMsg(`Saved attendance for ${json.data.count} students on ${selectedDate}.`);
        loadClassData();
      }
    } finally {
      setSaving(false);
    }
  };

  const classSubjects = subjects.filter((s) => s.class.id === selectedClass);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Attendance Management
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Mark daily or subject-wise attendance with duplicate prevention and monthly reports.
        </p>
      </div>

      {/* Mark Attendance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-[#1E3A8A] dark:text-sky-400" />
            Mark / Update Attendance
          </CardTitle>
        </CardHeader>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            label="Class"
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setSelectedSubject("");
            }}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} - {c.section}
              </option>
            ))}
          </Select>
          <Select
            label="Subject (Optional for Daily)"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Daily Homeroom Attendance</option>
            {classSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} - {s.name}
              </option>
            ))}
          </Select>
          <Input
            label="Date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        {msg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {msg}
          </div>
        )}
        {error && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Roll No</th>
                <th className="py-2.5 pr-4">Student Name</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((st) => (
                <tr key={st.id}>
                  <td className="py-2.5 pr-4 font-medium">{st.rollNumber}</td>
                  <td className="py-2.5 pr-4">{st.user.name}</td>
                  <td className="py-2.5">
                    <div className="flex flex-wrap gap-2">
                      {(["PRESENT", "ABSENT", "LATE"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setMarks((m) => ({ ...m, [st.id]: status }))}
                          className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                            marks[st.id] === status
                              ? status === "PRESENT"
                                ? "bg-emerald-600 text-white"
                                : status === "LATE"
                                ? "bg-amber-500 text-white"
                                : "bg-rose-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-slate-500">
                    No students enrolled in this class.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex justify-end">
          <Button onClick={handleSaveAttendance} loading={saving} disabled={students.length === 0}>
            Save Attendance
          </Button>
        </div>
      </Card>

      {/* Monthly Report */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Attendance Report</CardTitle>
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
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
                <th className="py-2.5">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {report.map((r) => (
                <tr key={r.studentId}>
                  <td className="py-2.5 pr-4 font-medium">{r.rollNumber}</td>
                  <td className="py-2.5 pr-4">{r.name}</td>
                  <td className="py-2.5 pr-4 text-emerald-600 font-semibold">{r.present}</td>
                  <td className="py-2.5 pr-4 text-amber-600 font-semibold">{r.late}</td>
                  <td className="py-2.5 pr-4 text-rose-600 font-semibold">{r.absent}</td>
                  <td className="py-2.5">
                    <Badge variant={r.percentage >= 75 ? "success" : "danger"}>
                      {r.percentage}%
                    </Badge>
                  </td>
                </tr>
              ))}
              {report.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No attendance records for the selected month.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance History</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 pr-4">Subject</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {records.slice(0, 20).map((rec) => (
                <tr key={rec.id}>
                  <td className="py-2.5 pr-4">{formatDate(rec.date)}</td>
                  <td className="py-2.5 pr-4">
                    {rec.student.user.name} ({rec.student.rollNumber})
                  </td>
                  <td className="py-2.5 pr-4">{rec.subject ? rec.subject.name : "Daily"}</td>
                  <td className="py-2.5">
                    <Badge
                      variant={
                        rec.status === "PRESENT"
                          ? "success"
                          : rec.status === "LATE"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {rec.status}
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
