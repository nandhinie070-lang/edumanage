import React from "react";
import Link from "next/link";
import { Award, Building2, CheckCircle, Globe, Shield, Users } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#09111F]">
      <PublicNavbar />

      <main className="flex-1">
        <section className="bg-gradient-to-b from-[#0A192F] to-[#1E3A8A] py-16 text-white sm:py-24">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              About <span className="text-sky-300">EduManage</span>
            </h1>
            <p className="mt-4 text-base text-blue-100 sm:text-lg">
              Built to bring enterprise-grade clarity, security, and operational speed to modern
              schools, colleges, and training institutions.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                  Our Mission: Zero Friction in Academic Administration
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  Educational institutions often juggle disconnected spreadsheets for attendance,
                  paper registers for marks, and manual ledgers for tuition fees. EduManage unifies
                  every academic workflow into a single PostgreSQL-powered platform with strict
                  role-based access control.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {[
                    "Real-time relational data integrity powered by PostgreSQL & Prisma ORM",
                    "Dedicated portals for Administrators, Teachers, and Students",
                    "Mobile-first responsive design for campus and remote access",
                    "Configurable grading scales, fee categories, and academic reports",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { icon: Building2, title: "Multi-Class", desc: "Manage sections, rooms & capacity" },
                  { icon: Users, title: "Role-Based", desc: "Admin, Teacher & Student isolation" },
                  { icon: Shield, title: "Secure Auth", desc: "Bcrypt + HTTP-only JWT cookies" },
                  { icon: Award, title: "Smart Grading", desc: "Configurable GPA & grade rules" },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <Icon className="mb-3 h-6 w-6 text-[#1E3A8A] dark:text-sky-400" />
                      <h3 className="font-semibold text-slate-900 dark:text-white">{card.title}</h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{card.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-16 rounded-2xl border border-blue-100 bg-[#EFF6FF] p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <Globe className="mx-auto mb-3 h-8 w-8 text-[#1E3A8A] dark:text-sky-400" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Designed for Cloud Deployment
              </h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                Engineered with Next.js App Router, TypeScript, and hosted PostgreSQL compatibility
                for seamless production deployment on Vercel.
              </p>
              <div className="mt-6">
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-xl bg-[#1E3A8A] px-6 text-sm font-semibold text-white hover:bg-[#0F294A]"
                >
                  Access Portal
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
