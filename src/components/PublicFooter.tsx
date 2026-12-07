import React from "react";
import Link from "next/link";
import { Logo } from "./Logo";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-[#0A192F] text-slate-300 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <Logo lightText />
            <p className="text-sm leading-relaxed text-slate-400">
              A centralized, PostgreSQL-backed Student &amp; Academic Management Platform built for
              modern schools, colleges, and educational institutions.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/features" className="hover:text-sky-400 transition-colors">
                  All Features
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-sky-400 transition-colors">
                  About EduManage
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-sky-400 transition-colors">
                  Role-Based Portals
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-sky-400 transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Portals</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/login" className="hover:text-sky-400 transition-colors">
                  Administrator Console
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-sky-400 transition-colors">
                  Faculty &amp; Teacher Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-sky-400 transition-colors">
                  Student Academic Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Security &amp; Stack</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Next.js App Router + TypeScript</li>
              <li>PostgreSQL &amp; Prisma ORM</li>
              <li>Server-Side RBAC &amp; JWT Sessions</li>
              <li>Mobile-First Responsive UI</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} EduManage Academic OS. All rights reserved.</p>
          <p>Built with Next.js, PostgreSQL, Prisma &amp; Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
