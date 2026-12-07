# EduManage — Full-Stack Student Management System

**EduManage** is a centralized, full-stack Student & Academic Management Platform designed for schools, colleges, and educational institutions. Built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **Neon PostgreSQL**, it unifies student records, faculty assignments, classes, subjects, attendance, examinations, results, and fee billing into a secure, responsive web application.

- **GitHub Repository**: [https://github.com/nandhinie070-lang/edumanage](https://github.com/nandhinie070-lang/edumanage)

---

## 1. Problem Statement & Solution

### Problem
Educational institutions often rely on fragmented spreadsheets, manual attendance registers, and disconnected fee ledgers. This leads to inconsistent academic records, delayed reporting, lack of role-based data isolation, and poor accessibility on mobile devices.

### Solution
EduManage replaces disconnected tools with a single **PostgreSQL-backed** platform featuring:
- Dedicated, role-isolated portals for **Administrators**, **Teachers**, and **Students**.
- Real-time database persistence and server-side validation across every workflow.
- Transactional fee and payment tracking with accurate pending balance calculations.
- A mobile-first responsive UI that works across smartphones, tablets, laptops, and desktops.

---

## 2. Key Features

- **Public Website**: Landing page (`/`), About (`/about`), Features (`/features`), Contact (`/contact` with database-persisted inquiries), Login (`/login`), and Student Sign Up (`/signup`).
- **Role-Based Portals**:
  - **Admin Dashboard** (`/admin/*`): Institution-wide KPIs and Recharts analytics, full CRUD for Students and Teachers, Class/Section/Subject management (Create, Read, Edit, Delete), Attendance marking & monthly reports, Examination scheduling & marks entry, Configurable Grading Rules, Fee invoices & transactional payment recording, and Institutional Reports.
  - **Teacher Dashboard** (`/teacher/*`): Faculty profile, assigned classes & subjects, scoped student rosters, daily/subject-wise attendance marking, and examination/marks entry for assigned classes.
  - **Student Dashboard** (`/student/*`): Personal academic profile, class/section & homeroom details, attendance percentage & history, published examination results with calculated percentages & grades, and fee invoices & pending balances.
- **Responsive Design & Theme Support**: Collapsible mobile hamburger navigation, slide-over dashboard drawer below `1024px`, horizontally scrollable data tables, mobile-friendly modals, and Light (default) / Dark mode toggle.

---

## 3. Roles & Permissions

| Role | Access & Capabilities | Provisioning Method |
| :--- | :--- | :--- |
| **ADMIN** | Full institutional access: manage students, teachers, classes, sections, subjects, attendance, exams, results, fee categories, fee invoices, payments, and reports. | Created via the initial database seed/setup script (`prisma/seed.ts`). |
| **TEACHER** | Scoped to assigned homeroom classes and subjects: view student rosters, mark/edit attendance, create exams, and enter/edit marks for assigned subjects. | Created and assigned by an **Admin** via `/admin/teachers`. |
| **STUDENT** | Scoped to own records only: view personal profile, class & subject details, attendance history, published exam results, and fee status. | Created by an **Admin** or via public registration (`/signup`), which strictly assigns `STUDENT` role only. |

---

## 4. Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, Recharts, React Hook Form
- **Backend**: Next.js App Router API Routes & Server Components, Zod schema validation
- **Database**: PostgreSQL (Neon) + Prisma ORM (`@prisma/client` v6)
- **Authentication**: `bcryptjs` password hashing + `jose` (HS256) signed JWTs in HTTP-only cookies

---

## 5. System Architecture

```text
Browser (Mobile / Tablet / Desktop)
  │
  ▼
Next.js Edge Middleware (src/middleware.ts)
  ├── Verifies JWT signature on /admin/*, /teacher/*, /student/*
  ├── Enforces role-to-portal routing & redirects /login, /signup if signed in
  │
  ▼
Next.js App Router (Server Layouts + API Routes)
  ├── Server Layouts (admin/teacher/student) verify session via getSession()
  ├── API Routes (/api/*) enforce requireApiAuth(allowedRoles) + Zod validation
  │
  ▼
Prisma ORM (src/lib/prisma.ts)
  └── Parameterized queries & ACID transactions ($transaction)
  │
  ▼
Neon PostgreSQL (Pooled DATABASE_URL + Direct DIRECT_URL for migrations)
```

---

## 6. Database Overview

The PostgreSQL schema ([prisma/schema.prisma](prisma/schema.prisma)) defines **13 relational models** with primary keys, foreign keys, unique constraints, indexes, and cascade rules:

- **Core Identity**: `User`, `Student`, `Teacher`
- **Academics**: `Class` (with `section` and `academicYear`), `Subject`
- **Attendance**: `Attendance` (unique per `(studentId, date, subjectId)` to prevent duplicates)
- **Examinations & Grading**: `Examination`, `GradingRule`, `Result` (unique per `(examinationId, studentId, subjectId)`)
- **Finance**: `FeeCategory`, `Fee`, `FeePayment` (updated atomically inside `prisma.$transaction`)
- **Public Inquiries**: `ContactInquiry`

---

## 7. Project Folder Structure

```text
EduManage/
├── prisma/
│   ├── migrations/
│   │   ├── migration_lock.toml
│   │   └── 0001_init/migration.sql
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── middleware.ts
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # Public Home
│   │   ├── about/page.tsx            # Public About
│   │   ├── features/page.tsx         # Public Features
│   │   ├── contact/page.tsx          # Public Contact (DB persisted)
│   │   ├── login/page.tsx            # Unified Login (Admin, Teacher, Student)
│   │   ├── signup/page.tsx           # Public Student Registration
│   │   ├── admin/                    # Admin Dashboard & CRUD pages
│   │   ├── teacher/                  # Teacher Dashboard & classroom pages
│   │   ├── student/                  # Student Dashboard & self-service pages
│   │   └── api/
│   │       ├── auth/                 # login, logout, me, register
│   │       ├── dashboard/stats/      # Role-scoped KPIs & chart aggregates
│   │       ├── students/             # CRUD + search/filter
│   │       ├── teachers/             # CRUD + assignments
│   │       ├── classes/              # CRUD
│   │       ├── subjects/             # CRUD
│   │       ├── attendance/           # Mark/query + monthly report
│   │       ├── exams/                # CRUD + publish toggle
│   │       ├── results/              # Marks entry & grade calculation
│   │       ├── grading-rules/        # Configurable grade scales
│   │       ├── fees/                 # Invoices, categories & payments
│   │       ├── contact/              # Inquiry submission
│   │       └── health/               # Database connectivity check
│   ├── components/
│   │   ├── DashboardShell.tsx        # Responsive sidebar & mobile drawer
│   │   ├── Logo.tsx
│   │   ├── PublicFooter.tsx
│   │   ├── PublicNavbar.tsx
│   │   ├── ThemeProvider.tsx
│   │   └── ui/                       # Badge, Button, Card, Input, Modal
│   └── lib/
│       ├── auth.ts                   # bcryptjs, jose JWT, getSession()
│       ├── prisma.ts                 # PrismaClient singleton
│       ├── rbac.ts                   # requireApiAuth & API response helpers
│       ├── utils.ts                  # Formatting & grade calculation
│       └── validations.ts            # Zod schemas
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## 8. Installation & Local Setup

### Prerequisites
- Node.js 20+ and npm
- A PostgreSQL database (e.g., [Neon](https://neon.tech))

### Steps
1. **Clone the repository**:
   ```bash
   git clone https://github.com/nandhinie070-lang/edumanage.git
   cd edumanage
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Create `.env` from `.env.example`**:
   ```bash
   cp .env.example .env
   ```
   Populate the required environment variables in `.env` (see Section 9).
4. **Generate Prisma Client, run migrations, and seed**:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run prisma:seed
   ```
5. **Run locally**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Verification Commands
```bash
npm run typecheck   # TypeScript compiler check
npm run lint        # ESLint check
npm run build       # Prisma generate + Next.js webpack production build
```

---

## 9. Environment Variables

Configure these variables in `.env` locally and in your hosting provider's environment settings (**never commit `.env` or secret values**):

- `DATABASE_URL` — PostgreSQL connection string (Neon pooled URL for runtime)
- `DIRECT_URL` — Direct PostgreSQL connection string (Neon direct URL for Prisma migrations)
- `AUTH_SECRET` — Strong random secret used to sign/verify JWT session cookies
- `SESSION_MAX_AGE_SECONDS` — Session lifetime in seconds (default `86400`)
- `SEED_ADMIN_EMAIL` — Initial Admin email used by `prisma/seed.ts`
- `SEED_ADMIN_PASSWORD` — Initial Admin password used by `prisma/seed.ts`
- `SEED_ADMIN_NAME` — Initial Admin display name used by `prisma/seed.ts`
- `NEXT_PUBLIC_APP_URL` — Application base URL

---

## 10. Deployment Information

EduManage is configured for deployment on **Vercel** with **Neon PostgreSQL**:
1. Import `nandhinie070-lang/edumanage` into Vercel.
2. Set `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, and `SESSION_MAX_AGE_SECONDS` in **Vercel → Project Settings → Environment Variables**.
3. Vercel runs `npm run build` (`prisma generate && next build --webpack`).
4. Ensure migrations (`npx prisma migrate deploy`) and initial seeding (`npm run prisma:seed`) have been applied to the target Neon database.
5. Verify live database connectivity at `/api/health`.

---

## 11. Security Features

- **Password Hashing**: Passwords are hashed using `bcryptjs` (12 salt rounds); plaintext passwords are never stored.
- **HTTP-Only JWT Sessions**: Signed HS256 JWT tokens stored in `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production).
- **Fail-Closed Middleware**: `src/middleware.ts` requires `AUTH_SECRET` and does not fall back to hardcoded secrets.
- **Server-Side RBAC**: Every protected page layout and API route validates the session against PostgreSQL (`isActive` check) and enforces role permissions (`ADMIN`, `TEACHER`, `STUDENT`).
- **Role-Escalation Prevention**: Public `/signup` (`POST /api/auth/register`) strictly creates `STUDENT` accounts and ignores any client-supplied role.
- **Security Headers**: `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`.

---

## 12. Future Enhancements

- Admin UI modals for editing/creating Grading Rules and Fee Categories (backend APIs already exist).
- Student payment receipt history view and downloadable PDF fee/result statements.
- Pre-populated existing attendance statuses when selecting a previously marked date.
- Email notifications and password reset workflows.

---

## 13. Author

- **Author**: Nandhini E
- **GitHub**: [https://github.com/nandhinie070-lang](https://github.com/nandhinie070-lang)
