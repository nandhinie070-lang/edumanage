"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, CheckCircle2, Trash2, AlertCircle } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatDate } from "@/lib/utils";

interface ExamItem {
  id: string;
  title: string;
  examType: string;
  startDate: string;
  endDate: string;
  isPublished: boolean;
  class: {
    id: string;
    name: string;
    section: string;
    subjects: { id: string; code: string; name: string; maxMarks: number }[];
  };
  _count: { results: number };
}

interface ResultRow {
  id: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  gradePoint: number;
  student: { id: string; rollNumber: string; user: { name: string } };
  subject: { id: string; code: string; name: string };
  examination: { id: string; title: string };
}

interface GradingRuleItem {
  id: string;
  grade: string;
  minPercentage: number;
  maxPercentage: number;
  gradePoint: number;
}

interface ExamsWorkspaceProps {
  canDelete?: boolean;
}

export function ExamsWorkspace({ canDelete = false }: ExamsWorkspaceProps) {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [classes, setClasses] = useState<{ id: string; name: string; section: string }[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [rules, setRules] = useState<GradingRuleItem[]>([]);

  const [examModal, setExamModal] = useState(false);
  const [marksModal, setMarksModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [classStudents, setClassStudents] = useState<{ id: string; rollNumber: string; user: { name: string } }[]>([]);
  const [marksInput, setMarksInput] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [examForm, setExamForm] = useState({
    title: "",
    examType: "MIDTERM",
    classId: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    isPublished: true,
  });

  const loadAll = useCallback(async () => {
    setPageError(null);
    try {
      const [eRes, cRes, rRes, gRes] = await Promise.all([
        fetch("/api/exams"),
        fetch("/api/classes"),
        fetch("/api/results"),
        fetch("/api/grading-rules"),
      ]);
      const [eJson, cJson, rJson, gJson] = await Promise.all([
        eRes.json(),
        cRes.json(),
        rRes.json(),
        gRes.json(),
      ]);
      if (eJson.success) setExams(eJson.data.examinations);
      else setPageError(eJson.error || "Failed to load examinations.");

      if (cJson.success) {
        setClasses(cJson.data.classes);
        if (cJson.data.classes[0] && !examForm.classId) {
          setExamForm((f) => ({ ...f, classId: cJson.data.classes[0].id }));
        }
      }
      if (rJson.success) setResults(rJson.data.results);
      if (gJson.success) setRules(gJson.data.rules);
    } catch {
      setPageError("Unable to load examinations and results.");
    }
  }, [examForm.classId]);

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
  }, [loadAll]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(examForm),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to create exam");
      return;
    }
    setExamModal(false);
    setMsg("Examination created successfully.");
    loadAll();
  };

  const openMarksEntry = async (exam: ExamItem) => {
    setSelectedExam(exam);
    setSelectedSubjectId(exam.class.subjects[0]?.id || "");
    setError(null);
    setMsg(null);
    setPageError(null);
    const stRes = await fetch(`/api/students?classId=${exam.class.id}`);
    const stJson = await stRes.json();
    if (!stRes.ok || !stJson.success) {
      setPageError(stJson.error || "Failed to load students for this class.");
      return;
    }
    setClassStudents(stJson.data.students);
    const initial: Record<string, number> = {};
    for (const s of stJson.data.students) initial[s.id] = 0;
    setMarksInput(initial);
    setMarksModal(true);
  };

  const handleSaveMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExam || !selectedSubjectId) return;
    const sub = selectedExam.class.subjects.find((s) => s.id === selectedSubjectId);
    const maxMarks = sub?.maxMarks ?? 100;
    setError(null);
    const res = await fetch("/api/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examinationId: selectedExam.id,
        subjectId: selectedSubjectId,
        entries: classStudents.map((s) => ({
          studentId: s.id,
          marksObtained: marksInput[s.id] ?? 0,
          maxMarks,
        })),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to save marks");
      return;
    }
    setMsg("Marks saved and grades calculated.");
    setMarksModal(false);
    loadAll();
  };

  const togglePublish = async (exam: ExamItem) => {
    setPageError(null);
    setMsg(null);
    try {
      const res = await fetch(`/api/exams/${exam.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !exam.isPublished }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPageError(json.error || "Failed to update examination status.");
        return;
      }
      setMsg(`Examination ${!exam.isPublished ? "published" : "moved to draft"}.`);
      loadAll();
    } catch {
      setPageError("Unable to update examination status.");
    }
  };

  const deleteExam = async (id: string) => {
    if (!canDelete) return;
    if (!confirm("Delete this examination and its results?")) return;
    setPageError(null);
    setMsg(null);
    try {
      const res = await fetch(`/api/exams/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        setPageError(json.error || "Failed to delete examination.");
        return;
      }
      setMsg("Examination deleted successfully.");
      loadAll();
    } catch {
      setPageError("Unable to delete examination.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Examinations &amp; Results
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Schedule exams, enter validated marks, publish results, and view grading rules.
          </p>
        </div>
        <Button onClick={() => setExamModal(true)}>
          <Plus className="h-4 w-4" />
          Create Examination
        </Button>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {pageError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{pageError}</span>
        </div>
      )}

      {/* Exams Table */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Examinations</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Type</th>
                <th className="py-3 pr-4">Class</th>
                <th className="py-3 pr-4">Dates</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {exams.map((ex) => (
                <tr key={ex.id}>
                  <td className="py-3 pr-4 font-semibold">{ex.title}</td>
                  <td className="py-3 pr-4">
                    <Badge variant="info">{ex.examType}</Badge>
                  </td>
                  <td className="py-3 pr-4">
                    {ex.class.name} - {ex.class.section}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap text-xs">
                    {formatDate(ex.startDate)} – {formatDate(ex.endDate)}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => togglePublish(ex)}
                      className="cursor-pointer"
                    >
                      <Badge variant={ex.isPublished ? "success" : "warning"}>
                        {ex.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </button>
                  </td>
                  <td className="py-3 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button size="sm" variant="secondary" onClick={() => openMarksEntry(ex)}>
                        Enter Marks
                      </Button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => deleteExam(ex.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete Examination"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Results & Grading Scale */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Published &amp; Recorded Results</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 pr-3">Student</th>
                  <th className="py-2.5 pr-3">Exam</th>
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 pr-3">Marks</th>
                  <th className="py-2.5 pr-3">%</th>
                  <th className="py-2.5">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.slice(0, 30).map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-medium">
                      {r.student.user.name} ({r.student.rollNumber})
                    </td>
                    <td className="py-2.5 pr-3 text-xs">{r.examination.title}</td>
                    <td className="py-2.5 pr-3">{r.subject.name}</td>
                    <td className="py-2.5 pr-3">
                      {r.marksObtained} / {r.maxMarks}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold">{r.percentage}%</td>
                    <td className="py-2.5">
                      <Badge variant={r.percentage >= 50 ? "success" : "danger"}>{r.grade}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Configurable Grading Rules</CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950"
              >
                <span className="font-bold text-[#1E3A8A] dark:text-sky-400">{rule.grade}</span>
                <span>
                  {rule.minPercentage}% – {rule.maxPercentage}%
                </span>
                <span className="font-medium">GPA {rule.gradePoint.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Create Exam Modal */}
      <Modal open={examModal} onClose={() => setExamModal(false)} title="Create Examination">
        {error && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        <form onSubmit={handleCreateExam} className="space-y-4">
          <Input
            label="Examination Title"
            required
            placeholder="Final Term Examination 2026"
            value={examForm.title}
            onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Exam Type"
              value={examForm.examType}
              onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })}
            >
              <option value="UNIT_TEST">Unit Test</option>
              <option value="MIDTERM">Midterm</option>
              <option value="FINAL">Final</option>
              <option value="QUIZ">Quiz</option>
              <option value="PRACTICAL">Practical</option>
            </Select>
            <Select
              label="Class"
              value={examForm.classId}
              onChange={(e) => setExamForm({ ...examForm, classId: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.section}
                </option>
              ))}
            </Select>
            <Input
              label="Start Date"
              type="date"
              required
              value={examForm.startDate}
              onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
            />
            <Input
              label="End Date"
              type="date"
              required
              value={examForm.endDate}
              onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={examForm.isPublished}
              onChange={(e) => setExamForm({ ...examForm, isPublished: e.target.checked })}
            />
            Publish results immediately to students
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setExamModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Exam</Button>
          </div>
        </form>
      </Modal>

      {/* Enter Marks Modal */}
      <Modal
        open={marksModal}
        onClose={() => setMarksModal(false)}
        title={`Enter Marks: ${selectedExam?.title || ""}`}
        maxWidth="max-w-2xl"
      >
        {error && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        <form onSubmit={handleSaveMarks} className="space-y-4">
          <Select
            label="Subject"
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
          >
            {selectedExam?.class.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} - {s.name} (Max: {s.maxMarks})
              </option>
            ))}
          </Select>
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {classStudents.map((st) => {
              const sub = selectedExam?.class.subjects.find((s) => s.id === selectedSubjectId);
              const max = sub?.maxMarks ?? 100;
              return (
                <div
                  key={st.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                >
                  <div>
                    <p className="text-sm font-medium">{st.user.name}</p>
                    <p className="text-xs text-slate-500">{st.rollNumber}</p>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={max}
                    step="0.5"
                    value={marksInput[st.id] ?? 0}
                    onChange={(e) =>
                      setMarksInput((m) => ({ ...m, [st.id]: Number(e.target.value) }))
                    }
                    className="h-9 w-28 rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setMarksModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Marks</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
