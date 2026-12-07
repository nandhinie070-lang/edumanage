"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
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
  category: { name: string };
  payments: {
    id: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    transactionRef: string | null;
    isSampleData: boolean;
  }[];
}

export default function StudentFeesPage() {
  const [fees, setFees] = useState<FeeItem[]>([]);

  useEffect(() => {
    fetch("/api/fees")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setFees(json.data.fees);
      });
  }, []);

  const total = fees.reduce((a, b) => a + b.totalAmount, 0);
  const paid = fees.reduce((a, b) => a + b.paidAmount, 0);
  const pending = fees.reduce((a, b) => a + b.pendingAmount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Fees &amp; Payments</h2>
        <p className="text-sm text-slate-500">
          View your fee invoices, pending dues, and payment history.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-slate-500">Total Billed</p>
          <p className="mt-1 text-2xl font-bold">{formatCurrency(total)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Total Paid</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{formatCurrency(paid)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Pending Balance</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{formatCurrency(pending)}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fee Invoices</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Title</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5 pr-4">Paid</th>
                <th className="py-2.5 pr-4">Pending</th>
                <th className="py-2.5 pr-4">Due Date</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {fees.map((f) => (
                <tr key={f.id}>
                  <td className="py-2.5 pr-4">
                    <p className="font-medium">{f.title}</p>
                    <p className="text-xs text-slate-500">
                      {f.category.name}
                      {f.isSampleData ? " • Sample Data" : ""}
                    </p>
                  </td>
                  <td className="py-2.5 pr-4">{formatCurrency(f.totalAmount)}</td>
                  <td className="py-2.5 pr-4 text-emerald-600">{formatCurrency(f.paidAmount)}</td>
                  <td className="py-2.5 pr-4 text-rose-600 font-semibold">
                    {formatCurrency(f.pendingAmount)}
                  </td>
                  <td className="py-2.5 pr-4 text-xs">{formatDate(f.dueDate)}</td>
                  <td className="py-2.5">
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
