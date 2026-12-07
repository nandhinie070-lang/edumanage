import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export interface GradingRuleInput {
  grade: string;
  minPercentage: number;
  maxPercentage: number;
  gradePoint: number;
}

export function calculateGrade(
  percentage: number,
  rules: GradingRuleInput[]
): { grade: string; gradePoint: number } {
  const sorted = [...rules].sort((a, b) => b.minPercentage - a.minPercentage);
  for (const rule of sorted) {
    if (percentage >= rule.minPercentage && percentage <= rule.maxPercentage) {
      return { grade: rule.grade, gradePoint: rule.gradePoint };
    }
  }
  if (percentage >= 90) return { grade: "A+", gradePoint: 4.0 };
  if (percentage >= 80) return { grade: "A", gradePoint: 3.7 };
  if (percentage >= 70) return { grade: "B", gradePoint: 3.0 };
  if (percentage >= 60) return { grade: "C", gradePoint: 2.0 };
  if (percentage >= 50) return { grade: "D", gradePoint: 1.0 };
  return { grade: "F", gradePoint: 0.0 };
}
