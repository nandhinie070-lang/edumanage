# PROJECT: EDUMANAGE -- COMPLETE FULL-STACK STUDENT MANAGEMENT SYSTEM

## 1. YOUR ROLE

Act as a Senior Full-Stack Developer, Software Architect, UI/UX
Designer, Database Engineer, Backend Developer, DevOps Engineer and QA
Engineer.

Your responsibility is to independently design, develop, test and
prepare a complete professional Full-Stack Student Management System
named **EduManage**.

This is my internship Task 1.

I need a genuinely working, professional, fully responsive and
deployable web application.

IMPORTANT: I DO NOT WANT JUST A FRONTEND DESIGN, STATIC WEBSITE OR UI
PROTOTYPE.

I NEED A COMPLETE APPLICATION WITH WORKING FRONTEND, BACKEND, DATABASE,
AUTHENTICATION, GITHUB INTEGRATION AND LIVE DEPLOYMENT READINESS.

Work directly inside my currently opened Antigravity workspace.

------------------------------------------------------------------------

# 2. PROJECT OVERVIEW

Project Name: EduManage

Project Type: Student Management System

Objective:

Develop a centralized education management platform for schools,
colleges and educational institutions.

The application should simplify the management of:

-   Students
-   Teachers
-   Classes
-   Subjects
-   Attendance
-   Examinations
-   Results
-   Fees
-   Academic Records

The system must support three user roles:

1.  Admin
2.  Teacher
3.  Student

Each role must have a separate dashboard with appropriate permissions
and functionality.

------------------------------------------------------------------------

# 3. REQUIRED TECHNOLOGY STACK

Use the following technologies:

FRONTEND: - Next.js - React - TypeScript - Tailwind CSS - Reusable UI
components

BACKEND: - Node.js - Next.js App Router - API Routes or Server Actions -
Server-side business logic

DATABASE: - PostgreSQL - Prisma ORM

ADDITIONAL TOOLS: - Zod for validation - React Hook Form for form
handling - Recharts for analytics - Lucide React for icons - Suitable
secure authentication library - Git and GitHub - Vercel for hosting

Use compatible, stable and maintained package versions.

Do not replace PostgreSQL with localStorage, static JSON or mock arrays.

------------------------------------------------------------------------

# 4. PROFESSIONAL UI/UX DESIGN

Create a premium, modern SaaS-style education management interface.

DESIGN STYLE: - Navy blue, white and light blue color palette. -
Professional typography. - Clean layouts. - Modern sidebar navigation. -
Elegant dashboard cards. - Rounded corners. - Subtle shadows. -
Consistent spacing. - Professional data tables. - Modern charts and
statistics. - Smooth, subtle animations. - Light theme as default. -
Optional dark mode.

Create professional EduManage branding and logo.

The interface must look like a real commercial education management
platform, not a basic college mini-project.

Maintain a consistent design system across every page.

------------------------------------------------------------------------

# 5. PUBLIC WEBSITE PAGES

Create:

1.  Home
2.  About
3.  Features
4.  Contact
5.  Login

LANDING PAGE SECTIONS:

-   Professional navigation bar
-   Hero section
-   Platform introduction
-   Main features
-   Admin benefits
-   Teacher benefits
-   Student benefits
-   Dashboard preview
-   Why choose EduManage
-   Call-to-action section
-   Professional footer

All navigation links and buttons must work.

------------------------------------------------------------------------

# 6. AUTHENTICATION AND AUTHORIZATION

Implement a complete secure authentication system.

Requirements:

-   Login
-   Logout
-   Password hashing
-   Secure session management
-   Protected dashboard routes
-   Role-based access control
-   Form validation
-   Authentication error messages
-   Proper session expiration

ROLES:

ADMIN: Full authorized management access.

TEACHER: Access only assigned classes, subjects and permitted student
academic information.

STUDENT: Access only their own profile, attendance, results and fee
records.

Prevent unauthorized access on the server, not just by hiding frontend
buttons.

Never store plaintext passwords.

Never expose sensitive authentication data.

Provide a secure and documented initial admin account creation method.
Do not hardcode production credentials.

------------------------------------------------------------------------

# 7. ADMIN DASHBOARD

Create a complete Admin Dashboard.

DASHBOARD OVERVIEW:

-   Total students
-   Total teachers
-   Total classes
-   Total subjects
-   Overall attendance
-   Fee collection summary
-   Pending fees
-   Examination statistics

STUDENT MANAGEMENT:

-   Add students
-   View student profiles
-   Edit student information
-   Delete students with confirmation
-   Search students
-   Filter students
-   Assign classes and sections
-   Manage student details

TEACHER MANAGEMENT:

-   Add teachers
-   View teacher profiles
-   Edit teacher information
-   Delete teachers
-   Assign subjects
-   Assign classes

ADDITIONAL ADMIN MODULES:

-   Class management
-   Section management
-   Subject management
-   Attendance monitoring
-   Examination management
-   Results management
-   Fee management
-   Reports and analytics

------------------------------------------------------------------------

# 8. TEACHER DASHBOARD

Create a separate Teacher Dashboard.

Features:

-   Teacher profile
-   Assigned classes
-   Assigned subjects
-   Student lists
-   Daily attendance
-   Mark attendance
-   Edit attendance with proper permissions
-   Create examination records
-   Enter student marks
-   Edit examination marks
-   View student academic performance

Teachers must not access unauthorized administrative features.

------------------------------------------------------------------------

# 9. STUDENT DASHBOARD

Create a separate Student Dashboard.

Features:

-   Personal profile
-   Class and section details
-   Attendance percentage
-   Attendance history
-   Subject-wise attendance
-   Examination results
-   Subject-wise marks
-   Fee details
-   Pending fee status
-   Academic performance overview

Students must only view their own records.

------------------------------------------------------------------------

# 10. ATTENDANCE MANAGEMENT

Implement a complete attendance management system.

Features:

-   Daily attendance
-   Present, Absent and Late statuses
-   Date selection
-   Class-wise attendance
-   Attendance history
-   Monthly attendance reports
-   Attendance percentage calculation
-   Search and filtering

Prevent duplicate attendance entries for the same student and date.

Validate all attendance operations on the server.

------------------------------------------------------------------------

# 11. EXAMINATION AND RESULTS MANAGEMENT

Implement:

-   Create examinations
-   Add subjects
-   Assign maximum marks
-   Enter student marks
-   Edit marks
-   Calculate total marks
-   Calculate percentages
-   Grade calculation
-   Display examination results
-   Subject-wise performance
-   Student-wise result reports

Validate marks against maximum permitted marks.

Use configurable grading rules.

------------------------------------------------------------------------

# 12. FEE MANAGEMENT

Implement:

-   Fee categories
-   Student fee records
-   Total fee amount
-   Paid amount
-   Pending amount
-   Payment status
-   Payment history
-   Fee reports

Calculate pending amounts accurately.

Use appropriate database transactions for payment record updates.

Do not claim real online payment processing unless a payment gateway is
configured.

Demonstration payment records must be clearly identified as sample data.

------------------------------------------------------------------------

# 13. DATABASE ARCHITECTURE

Use PostgreSQL with Prisma ORM.

Create properly related database models for:

-   User
-   Student
-   Teacher
-   Class
-   Subject
-   Attendance
-   Examination
-   Result
-   Fee
-   FeePayment

DATABASE REQUIREMENTS:

-   Primary keys
-   Foreign keys
-   Proper relationships
-   Unique constraints
-   Appropriate indexes
-   Created timestamps
-   Updated timestamps
-   Appropriate deletion rules
-   Data integrity

Create:

-   Prisma schema
-   Database migrations
-   Seed script
-   Clearly identified sample data

All actual application operations must use PostgreSQL.

Data must persist after: - Page refresh - Logout - Login again -
Application restart

------------------------------------------------------------------------

# 14. BACKEND AND API DEVELOPMENT

Implement actual backend functionality.

Requirements:

-   API routes or server actions
-   CRUD operations
-   Database integration
-   Server-side validation
-   Authentication checks
-   Authorization checks
-   Proper error handling
-   Consistent API responses
-   Secure input processing

Every frontend form must communicate with the backend.

Every create, update and delete operation must persist in PostgreSQL.

Every dashboard statistic must be calculated from actual database
records.

Do not create fake buttons or non-functional forms.

Do not use frontend-only calculations as a replacement for server-side
validation.

------------------------------------------------------------------------

# 15. SEARCH, FILTER AND REPORTS

Implement:

-   Student search
-   Teacher search
-   Class filters
-   Subject filters
-   Attendance filters
-   Examination filters
-   Fee status filters
-   Dashboard analytics
-   Academic reports

Search and filtering should work with actual database records.

------------------------------------------------------------------------

# 16. SECURITY REQUIREMENTS

Implement:

-   Secure password hashing
-   Protected sessions
-   Server-side authorization
-   Input validation
-   Protection against unauthorized data access
-   Secure database queries
-   Safe error handling
-   Environment variable management
-   Appropriate security headers

Do not expose credentials or sensitive information in frontend code.

Never commit .env files, database passwords, API keys or secrets to
GitHub.

Create an .env.example file containing placeholders only.

------------------------------------------------------------------------

# 17. FULLY RESPONSIVE DESIGN -- MOBILE AND DESKTOP

THIS IS A MANDATORY REQUIREMENT.

The entire website must work properly on:

-   Desktop computers
-   Laptops
-   Android smartphones
-   iPhones
-   Tablets
-   iPads

Use a mobile-first responsive design approach.

MOBILE REQUIREMENTS:

-   Mobile-friendly navigation.
-   Collapsible sidebar with hamburger menu.
-   Responsive dashboard cards.
-   Mobile-friendly data tables or horizontal scrolling.
-   Forms must fit mobile screens.
-   Charts must resize properly.
-   Touch-friendly buttons.
-   Readable typography.
-   Proper spacing.
-   No overlapping elements.
-   No unwanted horizontal page scrolling.

DESKTOP REQUIREMENTS:

-   Professional full-width dashboard.
-   Proper sidebar navigation.
-   Well-organized data tables.
-   Responsive charts and analytics.
-   Proper spacing and alignment.

All features must work on both mobile and desktop.

Do not create a desktop-only application.

Test every major page at mobile, tablet and desktop screen sizes.

------------------------------------------------------------------------

# 18. GITHUB INTEGRATION

Prepare a complete GitHub-ready repository.

Requirements:

-   Complete source code
-   Proper project folder structure
-   README.md
-   .gitignore
-   .env.example
-   Documentation
-   Meaningful commit messages
-   Clean source code

If GitHub authorization is available, help create and push the
repository.

Ask for my confirmation before creating a remote repository or pushing
code.

Never upload credentials or secrets.

If authorization is unavailable, provide the exact commands and steps
needed.

------------------------------------------------------------------------

# 19. VERCEL LIVE DEPLOYMENT

Prepare the complete application for production deployment using Vercel.

Requirements:

-   Vercel compatibility
-   Production build
-   Hosted PostgreSQL database
-   Production environment variables
-   Database migration instructions
-   Secure production configuration
-   Public live website URL

The deployed website must support:

-   Actual login
-   Actual database operations
-   Student management
-   Teacher management
-   Attendance
-   Examination records
-   Results
-   Fee management
-   All implemented modules

Do not claim deployment is complete until a real public URL has been
verified.

If external credentials or authorization are missing, explain exactly
what I must configure.

------------------------------------------------------------------------

# 20. TESTING AND QUALITY ASSURANCE

Test the complete application.

TEST:

-   All public pages
-   Login and logout
-   Admin permissions
-   Teacher permissions
-   Student permissions
-   Student CRUD
-   Teacher CRUD
-   Attendance operations
-   Examination operations
-   Result calculations
-   Fee calculations
-   Database persistence
-   API functionality
-   Form validation
-   Error handling
-   Mobile responsiveness
-   Desktop responsiveness

RUN:

-   TypeScript checks
-   ESLint
-   Relevant application tests
-   Production build

Fix errors before declaring completion.

Never claim that an untested feature is working.

------------------------------------------------------------------------

# 21. DOCUMENTATION

Create a professional README.md containing:

-   Project overview
-   Features
-   Technology stack
-   Folder structure
-   Installation instructions
-   Environment configuration
-   PostgreSQL setup
-   Prisma setup
-   Database migration instructions
-   Seed commands
-   Development commands
-   Testing instructions
-   GitHub instructions
-   Vercel deployment instructions

------------------------------------------------------------------------

# 22. AUTONOMOUS DEVELOPMENT INSTRUCTIONS

Follow these instructions carefully:

1.  Inspect the current workspace and development environment.
2.  Work directly inside the current EduManage project folder.
3.  Create all required application files.
4.  Install compatible dependencies.
5.  Configure Next.js and TypeScript.
6.  Implement the complete frontend.
7.  Implement the complete backend.
8.  Implement PostgreSQL and Prisma integration.
9.  Implement secure authentication.
10. Implement all three dashboards.
11. Implement all required management modules.
12. Connect frontend components to actual backend functionality.
13. Test database operations.
14. Make the application fully responsive.
15. Run tests and production builds.
16. Fix errors and broken functionality.
17. Prepare GitHub integration.
18. Prepare Vercel deployment.
19. Write complete documentation.

IMPORTANT DEVELOPMENT RULES:

-   Do not stop after generating a plan.
-   Do not stop after generating only the frontend.
-   Do not use mock data as a substitute for backend functionality.
-   Do not leave incomplete pages.
-   Do not leave non-functional buttons.
-   Do not silently skip required modules.
-   Do not overwrite unrelated files.
-   Do not run destructive commands without permission.
-   Do not expose credentials.
-   Do not publish or push code without my authorization.
-   Ask before making significant external account changes.

If PostgreSQL credentials are not available, continue implementing the
application and explain the exact database configuration required.

If any external service is unavailable, provide a clear manual setup
procedure.

Work systematically through all implementation phases and continue until
all possible local development and testing tasks are completed.

------------------------------------------------------------------------

# 23. FINAL COMPLETION REPORT

At the end, provide a clear report containing:

1.  Features implemented
2.  Features tested
3.  Frontend status
4.  Backend status
5.  PostgreSQL connection status
6.  Prisma migration status
7.  Authentication status
8.  Admin dashboard status
9.  Teacher dashboard status
10. Student dashboard status
11. Mobile responsiveness status
12. Desktop responsiveness status
13. GitHub repository status
14. Production build status
15. Vercel deployment status
16. Remaining manual configurations
17. Local development URL
18. Verified live website URL, if deployed

Clearly distinguish completed, tested, pending and blocked features.

# FINAL OBJECTIVE

Deliver a genuinely working, professional, fully responsive, end-to-end
Full-Stack Student Management System.

The final application must have:

-   Complete frontend
-   Complete backend
-   Real PostgreSQL database
-   Prisma ORM
-   Secure authentication
-   Admin, Teacher and Student dashboards
-   Functional CRUD operations
-   Attendance management
-   Examination management
-   Results management
-   Fee management
-   Reports and analytics
-   Mobile and laptop compatibility
-   GitHub-ready source code
-   Vercel deployment readiness
-   Complete documentation

This application must be suitable for my internship evaluation,
portfolio and live demonstration.

START DEVELOPING THE COMPLETE EDUMANAGE APPLICATION NOW.
