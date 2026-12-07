"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

interface ClassItem {
  id: string;
  name: string;
  section: string;
  academicYear: string;
  roomNumber: string | null;
  capacity: number;
  classTeacher: { user: { name: string } } | null;
  _count: { students: number; subjects: number };
}

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  maxMarks: number;
  passMarks: number;
  class: { id: string; name: string; section: string };
  teacher: { id: string; user: { name: string } } | null;
}

interface TeacherOption {
  id: string;
  user: { name: string };
}

export default function AdminAcademicsPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);

  const [classModal, setClassModal] = useState(false);
  const [subjectModal, setSubjectModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [classForm, setClassForm] = useState({
    name: "",
    section: "",
    academicYear: "2026-2027",
    roomNumber: "",
    capacity: 40,
    classTeacherId: "",
  });

  const [subjectForm, setSubjectForm] = useState({
    code: "",
    name: "",
    maxMarks: 100,
    passMarks: 40,
    classId: "",
    teacherId: "",
  });

  const loadAll = useCallback(async () => {
    const [cRes, sRes, tRes] = await Promise.all([
      fetch("/api/classes"),
      fetch("/api/subjects"),
      fetch("/api/teachers"),
    ]);
    const [cJson, sJson, tJson] = await Promise.all([cRes.json(), sRes.json(), tRes.json()]);
    if (cJson.success) setClasses(cJson.data.classes);
    if (sJson.success) setSubjects(sJson.data.subjects);
    if (tJson.success) setTeachers(tJson.data.teachers);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
  }, [loadAll]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...classForm,
        classTeacherId: classForm.classTeacherId || null,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to create class");
      return;
    }
    setClassModal(false);
    loadAll();
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...subjectForm,
        teacherId: subjectForm.teacherId || null,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to create subject");
      return;
    }
    setSubjectModal(false);
    loadAll();
  };

  const deleteClass = async (id: string) => {
    if (!confirm("Delete this class and its subjects?")) return;
    await fetch(`/api/classes/${id}`, { method: "DELETE" });
    loadAll();
  };

  const deleteSubject = async (id: string) => {
    if (!confirm("Delete this subject?")) return;
    await fetch(`/api/subjects/${id}`, { method: "DELETE" });
    loadAll();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Classes, Sections &amp; Subjects
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Organize classes, sections, homeroom teachers, and curriculum subjects.
        </p>
      </div>

      {/* Classes */}
      <Card>
        <CardHeader>
          <CardTitle>Classes &amp; Sections ({classes.length})</CardTitle>
          <Button
            size="sm"
            onClick={() => {
              setError(null);
              setClassModal(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Class
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Class &amp; Section</th>
                <th className="py-3 pr-4">Year</th>
                <th className="py-3 pr-4">Room</th>
                <th className="py-3 pr-4">Class Teacher</th>
                <th className="py-3 pr-4">Students / Subjects</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {classes.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-semibold">
                    {c.name} - {c.section}
                  </td>
                  <td className="py-3 pr-4">{c.academicYear}</td>
                  <td className="py-3 pr-4">{c.roomNumber || "—"}</td>
                  <td className="py-3 pr-4">{c.classTeacher?.user.name || "Unassigned"}</td>
                  <td className="py-3 pr-4">
                    <Badge variant="info">
                      {c._count.students} students • {c._count.subjects} subjects
                    </Badge>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteClass(c.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Subjects */}
      <Card>
        <CardHeader>
          <CardTitle>Subjects ({subjects.length})</CardTitle>
          <Button
            size="sm"
            onClick={() => {
              setError(null);
              setSubjectForm((f) => ({ ...f, classId: classes[0]?.id || "" }));
              setSubjectModal(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Code</th>
                <th className="py-3 pr-4">Subject Name</th>
                <th className="py-3 pr-4">Class</th>
                <th className="py-3 pr-4">Assigned Teacher</th>
                <th className="py-3 pr-4">Max / Pass</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {subjects.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {s.code}
                  </td>
                  <td className="py-3 pr-4 font-medium">{s.name}</td>
                  <td className="py-3 pr-4">
                    {s.class.name} - {s.class.section}
                  </td>
                  <td className="py-3 pr-4">{s.teacher?.user.name || "Unassigned"}</td>
                  <td className="py-3 pr-4">
                    {s.maxMarks} / {s.passMarks}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteSubject(s.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={classModal} onClose={() => setClassModal(false)} title="Create Class & Section">
        {error && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        <form onSubmit={handleCreateClass} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Class Name (e.g. Grade 12)"
              required
              value={classForm.name}
              onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
            />
            <Input
              label="Section (e.g. A)"
              required
              value={classForm.section}
              onChange={(e) => setClassForm({ ...classForm, section: e.target.value })}
            />
            <Input
              label="Academic Year"
              required
              value={classForm.academicYear}
              onChange={(e) => setClassForm({ ...classForm, academicYear: e.target.value })}
            />
            <Input
              label="Room Number"
              value={classForm.roomNumber}
              onChange={(e) => setClassForm({ ...classForm, roomNumber: e.target.value })}
            />
            <Select
              label="Class Teacher"
              value={classForm.classTeacherId}
              onChange={(e) => setClassForm({ ...classForm, classTeacherId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.user.name}
                </option>
              ))}
            </Select>
            <Input
              label="Capacity"
              type="number"
              value={classForm.capacity}
              onChange={(e) => setClassForm({ ...classForm, capacity: Number(e.target.value) })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setClassModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Class</Button>
          </div>
        </form>
      </Modal>

      <Modal open={subjectModal} onClose={() => setSubjectModal(false)} title="Create Subject">
        {error && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        <form onSubmit={handleCreateSubject} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Subject Code (e.g. CHEM101)"
              required
              value={subjectForm.code}
              onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
            />
            <Input
              label="Subject Name"
              required
              value={subjectForm.name}
              onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
            />
            <Select
              label="Class"
              required
              value={subjectForm.classId}
              onChange={(e) => setSubjectForm({ ...subjectForm, classId: e.target.value })}
            >
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.section}
                </option>
              ))}
            </Select>
            <Select
              label="Assigned Teacher"
              value={subjectForm.teacherId}
              onChange={(e) => setSubjectForm({ ...subjectForm, teacherId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.user.name}
                </option>
              ))}
            </Select>
            <Input
              label="Max Marks"
              type="number"
              value={subjectForm.maxMarks}
              onChange={(e) => setSubjectForm({ ...subjectForm, maxMarks: Number(e.target.value) })}
            />
            <Input
              label="Pass Marks"
              type="number"
              value={subjectForm.passMarks}
              onChange={(e) => setSubjectForm({ ...subjectForm, passMarks: Number(e.target.value) })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setSubjectModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Subject</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
