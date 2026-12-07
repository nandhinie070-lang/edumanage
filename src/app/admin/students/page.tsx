"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatDate } from "@/lib/utils";

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

interface StudentItem {
  id: string;
  rollNumber: string;
  admissionNo: string;
  gender: string | null;
  phone: string | null;
  address: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  status: string;
  enrollmentDate: string;
  classId: string | null;
  user: { id: string; name: string; email: string; isActive: boolean };
  class: ClassOption | null;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudentItem | null>(null);
  const [viewing, setViewing] = useState<StudentItem | null>(null);
  const [deleting, setDeleting] = useState<StudentItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    rollNumber: "",
    admissionNo: "",
    gender: "MALE",
    phone: "",
    address: "",
    guardianName: "",
    guardianPhone: "",
    classId: "",
    status: "ACTIVE",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (classFilter) params.set("classId", classFilter);
      if (statusFilter) params.set("status", statusFilter);

      const [stRes, clRes] = await Promise.all([
        fetch(`/api/students?${params.toString()}`),
        fetch("/api/classes"),
      ]);
      const stJson = await stRes.json();
      const clJson = await clRes.json();
      if (stJson.success) setStudents(stJson.data.students);
      if (clJson.success) setClasses(clJson.data.classes);
    } finally {
      setLoading(false);
    }
  }, [search, classFilter, statusFilter]);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setError(null);
    setForm({
      name: "",
      email: "",
      password: "",
      rollNumber: "",
      admissionNo: "",
      gender: "MALE",
      phone: "",
      address: "",
      guardianName: "",
      guardianPhone: "",
      classId: classes[0]?.id || "",
      status: "ACTIVE",
    });
    setModalOpen(true);
  };

  const openEdit = (st: StudentItem) => {
    setEditing(st);
    setError(null);
    setForm({
      name: st.user.name,
      email: st.user.email,
      password: "",
      rollNumber: st.rollNumber,
      admissionNo: st.admissionNo,
      gender: st.gender || "MALE",
      phone: st.phone || "",
      address: st.address || "",
      guardianName: st.guardianName || "",
      guardianPhone: st.guardianPhone || "",
      classId: st.classId || "",
      status: st.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...form,
        classId: form.classId || null,
        ...(editing ? {} : { password: form.password || "Student@123" }),
      };
      if (editing && !form.password) {
        delete (payload as Record<string, unknown>).password;
      }

      const res = await fetch(editing ? `/api/students/${editing.id}` : "/api/students", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save student");
        return;
      }
      setModalOpen(false);
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/students/${deleting.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleting(null);
        loadData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Student Management</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Add, search, filter, update, and manage enrolled students.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Student
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, roll no, or admission no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-sm focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} - {c.section}
              </option>
            ))}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="GRADUATED">Graduated</option>
            <option value="SUSPENDED">Suspended</option>
          </Select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3.5">Student</th>
                <th className="px-4 py-3.5">Roll / Admission</th>
                <th className="px-4 py-3.5">Class</th>
                <th className="px-4 py-3.5">Guardian</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No students match the current filters.
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{st.user.name}</p>
                      <p className="text-xs text-slate-500">{st.user.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{st.rollNumber}</p>
                      <p className="text-xs text-slate-500">{st.admissionNo}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      {st.class ? `${st.class.name} - ${st.class.section}` : "Unassigned"}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-800 dark:text-slate-200">{st.guardianName || "—"}</p>
                      <p className="text-xs text-slate-500">{st.guardianPhone || ""}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={st.status === "ACTIVE" ? "success" : "warning"}>
                        {st.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(st)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-sky-600 cursor-pointer"
                          title="View Profile"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(st)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#1E3A8A] cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(st)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Student" : "Add New Student"}
        maxWidth="max-w-2xl"
      >
        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>
        )}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Roll Number"
              required
              value={form.rollNumber}
              onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
            />
            <Input
              label="Admission Number"
              required
              value={form.admissionNo}
              onChange={(e) => setForm({ ...form, admissionNo: e.target.value })}
            />
            <Select
              label="Assigned Class"
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.section}
                </option>
              ))}
            </Select>
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="GRADUATED">Graduated</option>
              <option value="SUSPENDED">Suspended</option>
            </Select>
            <Input
              label="Guardian Name"
              value={form.guardianName}
              onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
            />
            <Input
              label="Guardian Phone"
              value={form.guardianPhone}
              onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
            />
            {!editing && (
              <Input
                label="Initial Password (default: Student@123)"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {editing ? "Save Changes" : "Create Student"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.user.name || "Student Profile"}
      >
        {viewing && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 dark:bg-slate-950">
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium break-all">{viewing.user.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Roll Number</p>
                <p className="font-medium">{viewing.rollNumber}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Admission No</p>
                <p className="font-medium">{viewing.admissionNo}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Class</p>
                <p className="font-medium">
                  {viewing.class ? `${viewing.class.name} - ${viewing.class.section}` : "Unassigned"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Guardian</p>
                <p className="font-medium">{viewing.guardianName || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Enrolled</p>
                <p className="font-medium">{formatDate(viewing.enrollmentDate)}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Confirm Student Deletion"
        description="This permanently removes the student account and all associated academic records."
      >
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button variant="danger" loading={submitting} onClick={handleDelete}>
            Delete Student
          </Button>
        </div>
      </Modal>
    </div>
  );
}
