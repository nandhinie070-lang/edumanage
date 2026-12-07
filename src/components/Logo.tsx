import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  lightText?: boolean;
  compact?: boolean;
}

export function Logo({ className, lightText = false, compact = false }: LogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F294A] via-[#1E3A8A] to-[#0EA5E9] shadow-md shadow-blue-900/20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 3L2 8.5L12 14L22 8.5L12 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 11V16.5C6 18.433 8.686 20 12 20C15.314 20 18 18.433 18 16.5V11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 8.5V14.5"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "text-lg font-bold tracking-tight",
              lightText ? "text-white" : "text-[#0A192F] dark:text-white"
            )}
          >
            Edu<span className="text-sky-500">Manage</span>
          </span>
          <span
            className={cn(
              "text-[10px] font-medium uppercase tracking-widest",
              lightText ? "text-blue-200/80" : "text-slate-500 dark:text-slate-400"
            )}
          >
            Academic OS
          </span>
        </div>
      )}
    </div>
  );
}
