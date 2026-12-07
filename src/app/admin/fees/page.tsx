"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, CreditCard } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency, formatDate } from "@/lib/utils";

interface FeeItem {
  id: string;
  title: string;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  dueDate: string;
  status: string;
  isSampleData: boolean;
  category: { id: string; name: string };
  student: { id: string; rollNumber: string; user: { name: string } };
  payments: { id: string; amount: number; paymentDate: string; paymentMethod: string; transactionRef: string | null }[];
}

export default function AdminFeesPage() {
  const [fees, setFees] = useState<FeeItem[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; defaultAmount: number }[]>([]);
  const [students, setStudents] = useState<{ id: string; rollNumber: string; user: { name: string } }[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const [feeModal, setFeeModal] = useState(false);
  const [payModal, setPayModal] = useState<FeeItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [feeForm, setFeeForm] = useState({
    studentId: "",
    categoryId: "",
    title: "",
    totalAmount: 2500,
    dueDate: new Date().toISOString().slice(0, 10),
  });

  const [payForm, setPayForm] = useState({
    amount: 0,
    paymentMethod: "BANK_TRANSFER",
    transactionRef: "",
    notes: "",
  });

  const loadAll = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (search) params.set("search", search);

    const [fRes, cRes, sRes] = await Promise.all([
      fetch(`/api/fees?${params.toString()}`),
      fetch("/api/fees/categories"),
      fetch("/api/students"),
    ]);
    const [fJson, cJson, sJson] = await Promise.all([fRes.json(), cRes.json(), sRes.json()]);
    if (fJson.success) setFees(fJson.data.fees);
    if (cJson.success) setCategories(cJson.data.categories);
    if (sJson.success) setStudents(sJson.data.students);
  }, [statusFilter, search]);

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
  }, [loadAll]);

  const handleCreateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feeForm),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to create fee invoice");
      return;
    }
    setFeeModal(false);
    loadAll();
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModal) return;
    setError(null);
    const res = await fetch("/api/fees/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        feeId: payModal.id,
        ...payForm,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to record payment");
      return;
    }
    setPayModal(null);
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Fee &amp; Payment Management
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Transactional fee billing, payment recording, and pending balance tracking.
          </p>
        </div>
        <Button
          onClick={() => {
            setError(null);
            setFeeForm((f) => ({
              ...f,
              studentId: students[0]?.id || "",
              categoryId: categories[0]?.id || "",
            }));
            setFeeModal(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Assign Fee
        </Button>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Search student or fee title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950"
          />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIAL">Partial</option>
            <option value="PAID">Paid</option>
            <option value="OVERDUE">Overdue</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3.5">Student</th>
                <th className="px-4 py-3.5">Fee Title / Category</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Paid</th>
                <th className="px-4 py-3.5">Pending</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {fees.map((f) => (
                <tr key={f.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold">{f.student.user.name}</p>
                    <p className="text-xs text-slate-500">{f.student.rollNumber}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium">{f.title}</p>
                    <p className="text-xs text-slate-500">
                      {f.category.name}
                      {f.isSampleData ? " • Sample Data" : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">{formatCurrency(f.totalAmount)}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-emerald-600 font-medium">
                    {formatCurrency(f.paidAmount)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-rose-600 font-semibold">
                    {formatCurrency(f.pendingAmount)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs">{formatDate(f.dueDate)}</td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        f.status === "PAID"
                          ? "success"
                          : f.status === "PARTIAL"
                          ? "info"
                          : "warning"
                      }
                    >
                      {f.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    {f.pendingAmount > 0 && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setError(null);
                          setPayForm({
                            amount: f.pendingAmount,
                            paymentMethod: "BANK_TRANSFER",
                            transactionRef: "",
                            notes: "",
                          });
                          setPayModal(f);
                        }}
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Record Payment
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={feeModal} onClose={() => setFeeModal(false)} title="Assign New Fee">
        {error && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        <form onSubmit={handleCreateFee} className="space-y-4">
          <Select
            label="Student"
            required
            value={feeForm.studentId}
            onChange={(e) => setFeeForm({ ...feeForm, studentId: e.target.value })}
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.user.name} ({s.rollNumber})
              </option>
            ))}
          </Select>
          <Select
            label="Fee Category"
            required
            value={feeForm.categoryId}
            onChange={(e) => setFeeForm({ ...feeForm, categoryId: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input
            label="Fee Title"
            required
            placeholder="Spring 2027 Tuition Fee"
            value={feeForm.title}
            onChange={(e) => setFeeForm({ ...feeForm, title: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Total Amount ($)"
              type="number"
              step="0.01"
              required
              value={feeForm.totalAmount}
              onChange={(e) => setFeeForm({ ...feeForm, totalAmount: Number(e.target.value) })}
            />
            <Input
              label="Due Date"
              type="date"
              required
              value={feeForm.dueDate}
              onChange={(e) => setFeeForm({ ...feeForm, dueDate: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setFeeModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Fee</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(payModal)}
        onClose={() => setPayModal(null)}
        title={`Record Payment: ${payModal?.student.user.name || ""}`}
        description={`Pending balance: ${formatCurrency(payModal?.pendingAmount ?? 0)}`}
      >
        {error && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <Input
            label="Payment Amount ($)"
            type="number"
            step="0.01"
            max={payModal?.pendingAmount}
            required
            value={payForm.amount}
            onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })}
          />
          <Select
            label="Payment Method"
            value={payForm.paymentMethod}
            onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
          >
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
            <option value="ONLINE_DEMO">Online Demo (Sample)</option>
          </Select>
          <Input
            label="Transaction Reference"
            placeholder="TXN-2026-001"
            value={payForm.transactionRef}
            onChange={(e) => setPayForm({ ...payForm, transactionRef: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPayModal(null)}>
              Cancel
            </Button>
            <Button type="submit">Confirm Payment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
