# EduManage — Full-Stack Student Management System

EduManage is a centralized, production-ready Student & Academic Management Platform built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **PostgreSQL**, and **Prisma ORM**. It provides dedicated role-based portals for **Administrators**, **Teachers**, and **Students** with server-side authorization, transactional fee management, attendance tracking, and examination/grading workflows.

---

## Key Features

- **Public Website**: Home (with 11 SaaS landing sections), About, Features, Contact (persisted to PostgreSQL), and Secure Login.
- **Authentication & RBAC**: `bcryptjs` password hashing, `jose` HTTP-only signed JWT cookies, Next.js edge middleware + server-side `getSession()` database verification, and role-isolated portals (`ADMIN`, `TEACHER`, `STUDENT`).
- **Admin Dashboard**:
  - Real-time KPIs & Recharts analytics (enrollment, attendance trends, fee breakdown).
  - Full CRUD for **Students**, **Teachers**, **Classes & Sections**, and **Subjects**.
  - Attendance monitoring, Examination & Result management, Configurable **Grading Rules**, **Fee Categories**, **Fee Invoices**, and **Transactional Payment Recording**.
- **Teacher Dashboard**:
  - Assigned classes, subjects, and student rosters.
  - Daily & subject-wise attendance marking/editing (with duplicate prevention).
  - Examination creation and validated marks entry/editing.
- **Student Dashboard**:
  - Personal profile, class/section & subject details.
  - Attendance percentage, history, and subject-wise breakdown.
  - Published examination results, percentages, and calculated grades.
  - Fee invoices, payment history, and pending balances.
- **Mobile-First Responsive Design**: Collapsible mobile drawer navigation, responsive data tables, adaptive charts, and Light/Dark theme toggle.

---

## Technology Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React, Recharts, React Hook Form
- **Backend**: Next.js API Routes & Server Components, Zod validation
- **Database**: PostgreSQL + Prisma ORM
- **Auth & Security**: `bcryptjs`, `jose` (HS256 JWT), HTTP-only cookies, Security Headers

---

## Folder Structure

```text
EduManage/
├── prisma/
│   ├── schema.prisma          # PostgreSQL models, relations, indexes & constraints
│   └── seed.ts                # Idempotent seed script (clearly marked sample data)
├── src/
│   ├── app/
│   │   ├── admin/             # Admin Dashboard & all management modules
│   │   ├── teacher/           # Teacher Dashboard & classroom modules
│   │   ├── student/           # Student Dashboard & academic self-service
│   │   ├── api/               # REST API routes with server-side RBAC
│   │   ├── about/             # Public About page
│   │   ├── features/          # Public Features page
│   │   ├── contact/           # Public Contact page (DB persisted)
│   │   ├── login/             # Authentication page
│   │   ├── globals.css        # Design tokens & Tailwind CSS v4 config
│   │   ├── layout.tsx         # Root layout & ThemeProvider
│   │   └── page.tsx           # Public Landing Page
│   ├── components/            # Reusable UI components, DashboardShell, Navbar, Footer
│   ├── lib/                   # Prisma client, auth, RBAC helpers, Zod schemas, utils
│   └── middleware.ts          # Route & role protection middleware
├── .env.example               # Environment variable placeholders
├── .gitignore
├── next.config.ts             # Security headers & Next.js configuration
├── package.json
├── PROJECT_PLAN.md
└── TASKS.md
```

---

## Installation & Local Setup

### 1. Clone & Install Dependencies
```bash
git clone <your-repo-url>
cd EduManage
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env` and fill in your PostgreSQL connection string and secrets:
```bash
cp .env.example .env
```

Required variables in `.env`:
- `DATABASE_URL`: PostgreSQL connection string (e.g. `postgresql://postgres:password@localhost:5432/edumanage?schema=public`)
- `AUTH_SECRET`: Strong random 32+ character secret (`openssl rand -base64 32`)
- `SESSION_MAX_AGE_SECONDS`: Session lifetime in seconds (default `86400`)
- `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME`: Initial admin credentials for seeding

### 3. PostgreSQL & Prisma Setup
```bash
# Generate Prisma Client
npx prisma generate

# Create and apply database migrations
npx prisma migrate dev --name init

# Seed initial Admin and clearly marked sample data
npm run prisma:seed
```

### 4. Development Commands
```bash
npm run dev          # Start development server at http://localhost:3000
npm run typecheck    # Run TypeScript compiler check
npm run lint         # Run ESLint
npm run build        # Generate Prisma client and build for production
npm run start        # Start production server
```

---

## GitHub Integration

```bash
git init
git add .
git commit -m "feat: initial EduManage full-stack student management system"
git branch -M main
git remote add origin https://github.com/<username>/edumanage.git
git push -u origin main
```

---

## Vercel Live Deployment

1. **Provision Hosted PostgreSQL**: Create a PostgreSQL database on **Neon**, **Supabase**, or **Vercel Postgres** and copy the connection string.
2. **Import Repository to Vercel**: Connect your GitHub repository in the Vercel dashboard.
3. **Configure Environment Variables in Vercel**:
   - `DATABASE_URL` (your hosted PostgreSQL URL with `?sslmode=require`)
   - `AUTH_SECRET` (strong production secret)
   - `SESSION_MAX_AGE_SECONDS` (`86400`)
   - `NEXT_PUBLIC_APP_URL` (`https://your-app.vercel.app`)
4. **Build Command**: `npm run build` (runs `prisma generate && next build`).
5. **Run Production Migrations & Seed**:
   ```bash
   npx prisma migrate deploy
   npm run prisma:seed
   ```
6. **Verify**: Visit your live Vercel URL, test `/api/health`, and sign in with your seeded Admin account.
