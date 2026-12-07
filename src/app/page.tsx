import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

const MAIN_FEATURES = [
  {
    icon: Users,
    title: "Student & Faculty Directory",
    desc: "Complete lifecycle profiles, roll numbers, guardian contacts, class assignments, and instant database search.",
  },
  {
    icon: CalendarCheck,
    title: "Smart Attendance Tracking",
    desc: "Daily and subject-wise attendance with Present, Absent, and Late statuses, duplicate prevention, and monthly reports.",
  },
  {
    icon: FileSpreadsheet,
    title: "Examinations & Grading",
    desc: "Create exams, enter validated marks, auto-calculate totals, percentages, and configurable GPA/grade scales.",
  },
  {
    icon: CreditCard,
    title: "Transactional Fee Management",
    desc: "Fee categories, student invoices, atomic payment recording, real-time pending balances, and payment history.",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    desc: "Live database-computed KPIs and interactive Recharts visualizations for attendance trends and fee collection.",
  },
  {
    icon: ShieldCheck,
    title: "Server-Side RBAC Security",
    desc: "Strict Admin, Teacher, and Student authorization enforced on every API route and server session.",
  },
];

const WHY_CHOOSE = [
  {
    icon: Zap,
    title: "Zero Mock Data — 100% PostgreSQL",
    desc: "Every statistic, table, and report is backed by real relational queries and ACID transactions via Prisma ORM.",
  },
  {
    icon: Lock,
    title: "Enterprise-Grade Auth",
    desc: "Bcrypt password hashing, HTTP-only signed JWT cookies, session expiration, and server-side role verification.",
  },
  {
    icon: Sparkles,
    title: "Responsive on Every Screen",
    desc: "Designed mobile-first so administrators, teachers, and students work effortlessly on phones, tablets, and desktops.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#09111F]">
      <PublicNavbar />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#0A192F] via-[#0F294A] to-[#1E3A8A] py-20 text-white sm:py-28">
          <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:24px_24px]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-4 py-1.5 text-xs font-medium text-sky-200">
                <GraduationCap className="h-4 w-4 text-sky-300" />
                Unified Academic Operations Platform
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Modern Student Management,{" "}
                <span className="text-sky-300">Built for Real Institutions</span>
              </h1>
              <p className="mt-6 text-base leading-relaxed text-blue-100/90 sm:text-lg">
                EduManage centralizes students, teachers, classes, attendance, examinations,
                results, and fee billing in one secure, fast, and mobile-ready platform powered by
                Next.js and PostgreSQL.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-7 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:bg-sky-400 sm:w-auto"
                >
                  Launch Portal Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/features"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 sm:w-auto"
                >
                  Explore All Modules
                </Link>
              </div>
            </div>

            {/* 2. Dashboard Preview */}
            <div className="mt-16 rounded-2xl border border-white/15 bg-slate-950/50 p-3 shadow-2xl backdrop-blur-md sm:p-5">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-rose-500" />
                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                    <span className="h-3 w-3 rounded-full bg-emerald-500" />
                    <span className="ml-2 text-xs font-medium text-slate-400">
                      EduManage Admin Console — Live PostgreSQL Telemetry
                    </span>
                  </div>
                  <span className="rounded-full bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-300">
                    Role: ADMIN • TEAL RBAC Protected
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
                  {[
                    { label: "Enrolled Students", val: "1,248", sub: "+4.2% this term" },
                    { label: "Active Faculty", val: "64", sub: "Across 18 classes" },
                    { label: "Overall Attendance", val: "94.6%", sub: "Daily & subject-wise" },
                    { label: "Fee Collection", val: "91.2%", sub: "Transactional ledger" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                    >
                      <p className="text-xs text-slate-400">{item.label}</p>
                      <p className="mt-1 text-xl font-bold text-white sm:text-2xl">{item.val}</p>
                      <p className="mt-1 text-[11px] text-sky-400">{item.sub}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Platform Introduction */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Platform Introduction
              </h2>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                One Unified System for Every Academic Stakeholder
              </p>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
                Replace fragmented spreadsheets and manual registers with a single source of truth.
                EduManage connects institutional administration, classroom instruction, and student
                self-service in real time.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Main Features */}
        <section className="bg-slate-50 py-16 sm:py-20 dark:bg-slate-950/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Comprehensive Academic Modules
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-400">
                Every workflow is backed by server-side validation and PostgreSQL persistence.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {MAIN_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#1E3A8A] dark:bg-sky-950 dark:text-sky-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5, 6, 7. Admin, Teacher & Student Benefits */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Dedicated Dashboards for Every Role
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-400">
                Tailored permissions and workflows for Administrators, Teachers, and Students.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Admin Benefits */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F294A] text-white">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Admin Benefits</h3>
                    <p className="text-xs text-slate-500">Full Institutional Control</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {[
                    "Manage students, teachers, classes & subjects",
                    "Monitor institution-wide attendance & exams",
                    "Configure grading rules & fee categories",
                    "Record payments & track pending fee balances",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Teacher Benefits */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3A8A] text-white">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Teacher Benefits</h3>
                    <p className="text-xs text-slate-500">Classroom &amp; Grading Efficiency</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {[
                    "View assigned classes, subjects & student rosters",
                    "Mark & edit daily or subject-wise attendance",
                    "Create exams and enter validated student marks",
                    "Track student academic performance trends",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Student Benefits */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Student Benefits</h3>
                    <p className="text-xs text-slate-500">Transparent Academic Progress</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {[
                    "Access personal profile, class & subject details",
                    "Check real-time attendance percentage & history",
                    "View published exam marks, percentages & grades",
                    "Track fee invoices, receipts & pending dues",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Why Choose EduManage */}
        <section className="bg-[#EFF6FF] py-16 sm:py-20 dark:bg-slate-900/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Why Choose EduManage
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {WHY_CHOOSE.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <Icon className="mb-4 h-7 w-7 text-[#1E3A8A] dark:text-sky-400" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Call-to-Action Section */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-r from-[#0A192F] via-[#0F294A] to-[#1E3A8A] px-6 py-12 text-center text-white shadow-xl sm:px-12">
              <h2 className="text-2xl font-bold sm:text-3xl">
                Ready to Transform Your Academic Operations?
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-blue-100 sm:text-base">
                Sign in to the Admin, Teacher, or Student portal, or reach out to our team for
                institutional onboarding.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-500 px-6 text-sm font-semibold text-white hover:bg-sky-400"
                >
                  Sign In to EduManage
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 px-6 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
