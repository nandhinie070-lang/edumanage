"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, AlertCircle, ShieldCheck, ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { loginSchema } from "@/lib/validations";
import type { z } from "zod";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (!res.ok) {
        setServerError(json.error || "Authentication failed. Please check your credentials.");
        return;
      }

      const role = json.data?.user?.role;
      if (role === "ADMIN") router.push("/admin");
      else if (role === "TEACHER") router.push("/teacher");
      else router.push("/student");
      router.refresh();
    } catch {
      setServerError("Unable to connect to authentication server.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-[#0A192F] via-[#0F294A] to-[#1E3A8A] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-200 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="rounded-3xl border border-white/15 bg-white p-5 shadow-2xl sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 text-center">
            <div className="mb-4 flex justify-center">
              <Logo />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Sign in to EduManage
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Access your Admin, Teacher, or Student academic portal
            </p>
          </div>

          {serverError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="relative">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@edumanage.edu"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
            </div>
            <div className="relative">
              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register("password")}
              />
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              <Lock className="h-4 w-4" />
              Sign In
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
            New student?{" "}
            <Link
              href="/signup"
              className="font-semibold text-[#1E3A8A] hover:underline dark:text-sky-400"
            >
              Create an account
            </Link>
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
              <ShieldCheck className="h-4 w-4 text-sky-600" />
              Protected by Server-Side RBAC
            </div>
            <p className="leading-relaxed">
              Your session is secured with HTTP-only JWT cookies and verified against PostgreSQL.
              Contact your institution administrator if you need account access or a password reset.
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <Mail className="h-3.5 w-3.5" />
              <span>Initial Admin &amp; sample accounts are configured via seed script.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
