"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  CreditCard,
  AlertCircle,
  FileSpreadsheet,
  School,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

interface AdminStats {
  kpis: {
    totalStudents: number;
    totalTeachers: number;
    totalClasses: number;
    totalSubjects: number;
    overallAttendanceRate: number;
    totalFeeBilled: number;
    totalFeeCollected: number;
    totalFeePending: number;
    overdueFees: number;
    totalExams: number;
    publishedExams: number;
  };
  charts: {
    classDistribution: { name: string; students: number }[];
    attendanceTrend: { date: string; present: number; absent: number; late: number }[];
    feeBreakdown: { status: string; count: number; amount: number }[];
  };
}

const FEE_COLORS = ["#10B981", "#0EA5E9", "#F59E0B", "#EF4444"];

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) {
          setError(json.error || "Failed to load dashboard data");
        } else {
          setStats(json.data);
        }
      })
      .catch(() => setError("Unable to connect to database API"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Card className="border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40">
        <div className="flex items-center gap-3 text-rose-700 dark:text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Unable to load live statistics</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      </Card>
    );
  }

  const { kpis, charts } = stats;

  const kpiCards = [
    { label: "Total Students", value: kpis.totalStudents, icon: Users, color: "text-[#1E3A8A] bg-sky-50" },
    { label: "Total Teachers", value: kpis.totalTeachers, icon: GraduationCap, color: "text-indigo-700 bg-indigo-50" },
    { label: "Classes & Sections", value: kpis.totalClasses, icon: School, color: "text-sky-700 bg-sky-50" },
    { label: "Total Subjects", value: kpis.totalSubjects, icon: BookOpen, color: "text-cyan-700 bg-cyan-50" },
    { label: "Overall Attendance", value: `${kpis.overallAttendanceRate}%`, icon: CalendarCheck, color: "text-emerald-700 bg-emerald-50" },
    { label: "Fees Collected", value: formatCurrency(kpis.totalFeeCollected), icon: CreditCard, color: "text-emerald-700 bg-emerald-50" },
    { label: "Pending Fees", value: formatCurrency(kpis.totalFeePending), icon: AlertCircle, color: "text-amber-700 bg-amber-50" },
    { label: "Exams (Published)", value: `${kpis.totalExams} (${kpis.publishedExams})`, icon: FileSpreadsheet, color: "text-blue-700 bg-blue-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Institution Overview
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Real-time academic, attendance, examination, and financial metrics from PostgreSQL.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color} dark:bg-slate-800 dark:text-sky-400`}>
                <Icon className="h-5 w-5" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Students per Class</CardTitle>
          </CardHeader>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.classDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="students" fill="#1E3A8A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Attendance Trend</CardTitle>
          </CardHeader>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="present" stackId="a" fill="#10B981" name="Present" />
                <Bar dataKey="late" stackId="a" fill="#F59E0B" name="Late" />
                <Bar dataKey="absent" stackId="a" fill="#EF4444" name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Fee Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Fee Collection Status Breakdown</CardTitle>
          <span className="text-xs text-slate-500">
            Total Billed: {formatCurrency(kpis.totalFeeBilled)}
          </span>
        </CardHeader>
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.feeBreakdown}
                  dataKey="amount"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {charts.feeBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={FEE_COLORS[idx % FEE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatCurrency(Number(val))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {charts.feeBreakdown.map((item, idx) => (
              <div
                key={item.status}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: FEE_COLORS[idx % FEE_COLORS.length] }}
                  />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {item.status} ({item.count} invoices)
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
