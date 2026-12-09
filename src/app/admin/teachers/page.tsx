"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, KeyRound, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

interface TeacherItem {
  id: string;
  employeeId: string;
  qualification: string | null;
  specialization: string | null;
  phone: string | null;
  status: string;
  user: { id: string; name: string; email: string };
  subjects: { id: string; code: string; name: string; class: { name: string; section: string } }[];
  homeroomClasses: { id: string; name: string; section: string }[];
}

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TeacherItem | null>(null);
  const [deleting, setDeleting] = useState<TeacherItem | null>(null);
  const [resetting, setResetting] = useState<TeacherItem | null>(null);
  const [resetForm, setResetForm] = useState({ newPassword: "", confirmPassword: "" });
  const [resetError, setResetError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    employeeId: "",
    qualification: "",
    specialization: "",
    phone: "",
    status: "ACTIVE",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      const res = await fetch(`/api/teachers?${params.toString()}`);
      const json = await res.json();
      if (json.success) setTeachers(json.data.teachers);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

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
      employeeId: "",
      qualification: "",
      specialization: "",
      phone: "",
      status: "ACTIVE",
    });
    setModalOpen(true);
  };

  const openEdit = (t: TeacherItem) => {
    setEditing(t);
    setError(null);
    setForm({
      name: t.user.name,
      email: t.user.email,
      password: "",
      employeeId: t.employeeId,
      qualification: t.qualification || "",
      specialization: t.specialization || "",
      phone: t.phone || "",
      status: t.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const payload = { ...form };
      if (editing && !form.password) delete (payload as Record<string, unknown>).password;

      const res = await fetch(editing ? `/api/teachers/${editing.id}` : "/api/teachers", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save teacher");
        return;
      }
      setModalOpen(false);
      setSuccessMsg(editing ? "Teacher updated successfully." : "Teacher created successfully.");
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetting) return;
    setResetError(null);
    setSuccessMsg(null);
    if (resetForm.newPassword.length < 8) {
      setResetError("New password must be at least 8 characters.");
      return;
    }
    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/teachers/${resetting.id}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resetForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setResetError(json.error || "Failed to reset teacher password.");
        return;
      }
      setResetting(null);
      setResetForm({ newPassword: "", confirmPassword: "" });
      setSuccessMsg(`Password reset successfully for ${resetting.user.name}.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/teachers/${deleting.id}`, { method: "DELETE" });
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
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Teacher Management</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage faculty profiles, specializations, and class/subject assignments.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Teacher
        </Button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, employee ID, or specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-sm focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="INACTIVE">Inactive</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3.5">Teacher</th>
                <th className="px-4 py-3.5">Employee ID</th>
                <th className="px-4 py-3.5">Specialization</th>
                <th className="px-4 py-3.5">Assigned Subjects</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading teachers...
                  </td>
                </tr>
              ) : teachers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No teachers found.
                  </td>
                </tr>
              ) : (
                teachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{t.user.name}</p>
                      <p className="text-xs text-slate-500">{t.user.email}</p>
                    </td>
                    <td className="px-4 py-3.5 font-medium">{t.employeeId}</td>
                    <td className="px-4 py-3.5">
                      <p>{t.specialization || "—"}</p>
                      <p className="text-xs text-slate-500">{t.qualification || ""}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {t.subjects.length === 0 ? (
                          <span className="text-xs text-slate-400">None</span>
                        ) : (
                          t.subjects.map((s) => (
                            <Badge key={s.id} variant="info">
                              {s.code} ({s.class.name}-{s.class.section})
                            </Badge>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={t.status === "ACTIVE" ? "success" : "warning"}>
                        {t.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#1E3A8A] cursor-pointer"
                          title="Edit Teacher"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetError(null);
                            setResetForm({ newPassword: "", confirmPassword: "" });
                            setResetting(t);
                          }}
                          className="rounded-lg p-2 text-slate-500 hover:bg-sky-50 hover:text-sky-700 cursor-pointer"
                          title="Reset Password"
                        >
                          <KeyRound className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(t)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete Teacher"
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Teacher" : "Add New Teacher"}
      >
        {error && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Employee ID"
              required
              value={form.employeeId}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="ACTIVE">Active</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="INACTIVE">Inactive</option>
            </Select>
            <Input
              label="Qualification"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            />
            <Input
              label="Specialization"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {!editing && (
              <Input
                label="Initial Password (min 8 characters)"
                type="password"
                required
                minLength={8}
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
              {editing ? "Save Changes" : "Create Teacher"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(resetting)}
        onClose={() => setResetting(null)}
        title={`Reset Password: ${resetting?.user.name || ""}`}
        description="Set a new password for this teacher account without affecting their profile or assignments."
      >
        {resetError && (
          <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{resetError}</div>
        )}
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Input
            label="New Password (min 8 characters)"
            type="password"
            required
            minLength={8}
            value={resetForm.newPassword}
            onChange={(e) => setResetForm({ ...resetForm, newPassword: e.target.value })}
          />
          <Input
            label="Confirm New Password"
            type="password"
            required
            minLength={8}
            value={resetForm.confirmPassword}
            onChange={(e) => setResetForm({ ...resetForm, confirmPassword: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setResetting(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Reset Password
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Confirm Teacher Deletion"
        description="This permanently removes the teacher account."
      >
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button variant="danger" loading={submitting} onClick={handleDelete}>
            Delete Teacher
          </Button>
        </div>
      </Modal>
    </div>
  );
}
