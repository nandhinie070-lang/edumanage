import React from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  Lock,
  Search,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

const FEATURE_MODULES = [
  {
    icon: Users,
    title: "Student Information System",
    points: [
      "Add, edit, search, filter, and archive student profiles",
      "Unique roll numbers, admission IDs, and guardian details",
      "Class & section assignment with confirmation-protected deletion",
    ],
  },
  {
    icon: GraduationCap,
    title: "Faculty & Teacher Management",
    points: [
      "Manage teacher credentials, qualifications & specializations",
      "Assign multiple subjects and homeroom classes",
      "Dedicated Teacher Portal scoped to assigned classes only",
    ],
  },
  {
    icon: Layers,
    title: "Classes, Sections & Subjects",
    points: [
      "Academic year organization with room numbers & capacities",
      "Subject codes, maximum marks, pass marks & teacher mapping",
      "Cascading relational integrity across attendance and exams",
    ],
  },
  {
    icon: CalendarCheck,
    title: "Attendance Management",
    points: [
      "Daily and subject-wise attendance marking (Present, Absent, Late)",
      "Server-side duplicate entry prevention per student & date",
      "Monthly attendance reports and automated percentage calculation",
    ],
  },
  {
    icon: FileSpreadsheet,
    title: "Examinations & Results",
    points: [
      "Create Unit Tests, Midterms, Finals, Quizzes & Practicals",
      "Server-validated marks entry against maximum permitted marks",
      "Configurable grading rules, GPA points & student result cards",
    ],
  },
  {
    icon: CreditCard,
    title: "Fee & Payment Ledger",
    points: [
      "Configurable fee categories and per-student fee invoices",
      "Atomic Prisma database transactions for payment updates",
      "Accurate pending balance tracking & payment history receipts",
    ],
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    points: [
      "Real-time KPIs computed directly from PostgreSQL records",
      "Interactive Recharts bar, area, and distribution charts",
      "Attendance, academic performance, and fee collection summaries",
    ],
  },
  {
    icon: Search,
    title: "Search & Filtering",
    points: [
      "Live database search across students, teachers, and fees",
      "Filter by class, status, exam type, date, and payment status",
      "Fast indexed PostgreSQL queries",
    ],
  },
  {
    icon: Lock,
    title: "Security & Authorization",
    points: [
      "Bcrypt password hashing (12 rounds) and signed JWT cookies",
      "Middleware + server-side RBAC on every API endpoint",
      "Zero plaintext secrets or frontend-only security checks",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#09111F]">
      <PublicNavbar />

      <main className="flex-1">
        <section className="bg-gradient-to-b from-[#0A192F] to-[#1E3A8A] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Platform <span className="text-sky-300">Features</span>
            </h1>
            <p className="mt-4 text-base text-blue-100 sm:text-lg">
              Every module in EduManage is built end-to-end with real PostgreSQL persistence and
              role-based server validation.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {FEATURE_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#1E3A8A] dark:bg-sky-950 dark:text-sky-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{mod.title}</h2>
                    <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                      {mod.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/login"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E3A8A] px-7 text-sm font-semibold text-white hover:bg-[#0F294A]"
              >
                <BookOpen className="h-4 w-4" />
                Sign In to Explore Dashboards
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
