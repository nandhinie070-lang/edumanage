# EduManage — Project Plan

## 1. Architecture Overview
EduManage is a full-stack Student Management System built with:
- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React, Recharts, React Hook Form + Zod.
- **Backend**: Next.js App Router API Routes (`/api/*`) + Server Components with strict server-side authentication and role-based access control (RBAC).
- **Database**: PostgreSQL with Prisma ORM (`User`, `Student`, `Teacher`, `Class`, `Subject`, `Attendance`, `Examination`, `GradingRule`, `Result`, `FeeCategory`, `Fee`, `FeePayment`, `ContactInquiry`).
- **Authentication**: `bcryptjs` password hashing + `jose` signed HTTP-only JWT session cookies with server-side session verification, role-based route protection, and configurable session expiration.

## 2. Implementation Phases
1. **Phase 1: Environment & Project Setup**
   - Verify Node.js, npm/pnpm, PostgreSQL availability.
   - Initialize Next.js + TypeScript + Tailwind CSS project in `D:\EduManage`.
   - Install dependencies (`prisma`, `@prisma/client`, `bcryptjs`, `jose`, `zod`, `react-hook-form`, `@hookform/resolvers`, `recharts`, `lucide-react`).
   - Configure `.env.example`, `.gitignore`, `next.config`, security headers.
2. **Phase 2: Database Schema & Seed**
   - Author complete `prisma/schema.prisma` with all models, relations, indexes, unique constraints, and cascade rules.
   - Run Prisma generate & migrations (if PostgreSQL is running locally; otherwise document and verify once DB URL is configured).
   - Build idempotent `prisma/seed.ts` with clearly identified sample data (Admin, Teachers, Students, Classes, Subjects, Attendance, Examinations, GradingRules, Results, FeeCategories, Fees, FeePayments).
3. **Phase 3: Authentication & Backend APIs**
   - Auth utilities (`src/lib/auth.ts`, `src/lib/rbac.ts`, `src/middleware.ts`).
   - API routes for `/api/auth/*`, `/api/dashboard/*`, `/api/students/*`, `/api/teachers/*`, `/api/classes/*`, `/api/subjects/*`, `/api/attendance/*`, `/api/exams/*`, `/api/results/*`, `/api/grading-rules/*`, `/api/fees/*`, `/api/contact`.
4. **Phase 4: Design System & Public Website**
   - Navy blue, white, and light blue SaaS design system with light theme default + optional dark mode toggle.
   - Custom EduManage SVG logo & branding.
   - Public pages: Home (`/`), About (`/about`), Features (`/features`), Contact (`/contact` with real DB persistence), Login (`/login`).
5. **Phase 5: Role-Based Dashboards**
   - Responsive collapsible sidebar + mobile hamburger drawer + top bar.
   - **Admin Dashboard** (`/admin/*`): Overview KPIs & Recharts analytics, Students CRUD, Teachers CRUD, Classes & Sections, Subjects, Attendance monitoring, Examinations & Grading Rules, Results, Fee Categories & Fee Management + Payments, Reports.
   - **Teacher Dashboard** (`/teacher/*`): Profile, Assigned Classes & Subjects, Student lists, Daily & Subject-wise Attendance marking/editing, Examinations & Marks entry/editing, Student performance analytics.
   - **Student Dashboard** (`/student/*`): Personal profile, Class & section details, Attendance % & history & subject-wise breakdown, Examination results & subject-wise marks & grades, Fee details & payment history, Academic performance overview.
6. **Phase 6: QA, Testing, GitHub & Vercel Readiness**
   - TypeScript (`tsc --noEmit`), ESLint, unit/integration verification, production `next build`.
   - Mobile, tablet, and desktop responsiveness verification.
   - Complete `README.md`, `vercel.json` / deployment guide, Git initialization.
