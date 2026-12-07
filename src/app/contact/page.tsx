"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MapPin, Phone, CheckCircle2, Send } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { contactSchema } from "@/lib/validations";
import type { z } from "zod";

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setErrorMsg(null);
    setSubmittedMsg(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Unable to send message.");
        return;
      }
      setSubmittedMsg(json.data?.message || "Inquiry submitted successfully.");
      reset();
    } catch {
      setErrorMsg("Network error. Please try again.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#09111F]">
      <PublicNavbar />

      <main className="flex-1">
        <section className="bg-gradient-to-b from-[#0A192F] to-[#1E3A8A] py-14 text-white sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Contact <span className="text-sky-300">EduManage</span>
            </h1>
            <p className="mt-4 text-base text-blue-100">
              Have questions about institutional onboarding, deployment, or support? Send us a
              message directly.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
            <div className="space-y-6 lg:col-span-2">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Get in Touch</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                All inquiries submitted here are persisted directly to our PostgreSQL database for
                administrative follow-up.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Mail, label: "Email", value: "support@edumanage.edu" },
                  { icon: Phone, label: "Phone", value: "+1 (555) 234-5678" },
                  { icon: MapPin, label: "Campus HQ", value: "123 Academic Way, Springfield" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <Icon className="mt-0.5 h-5 w-5 text-[#1E3A8A] dark:text-sky-400" />
                      <div>
                        <p className="text-xs font-medium text-slate-500">{item.label}</p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
              {submittedMsg && (
                <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>{submittedMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    placeholder="Jane Doe"
                    error={errors.name?.message}
                    {...register("name")}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="jane@school.edu"
                    error={errors.email?.message}
                    {...register("email")}
                  />
                </div>
                <Input
                  label="Subject"
                  placeholder="Institutional Onboarding Inquiry"
                  error={errors.subject?.message}
                  {...register("subject")}
                />
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Tell us about your school or college requirements..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    {...register("message")}
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-600">{errors.message.message}</p>
                  )}
                </div>
                <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
