# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **ISMS Admin Portal** - an internal student management system for ISO 27001/27005 certification training. It's a Next.js 16 application built with React 19, TypeScript, and Tailwind CSS, using shadcn/ui components and a PostgreSQL database via Neon Serverless.

## Development Commands

```bash
# Development server (runs on http://localhost:3000)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint
```

**Note:** This project uses `pnpm` as the package manager (indicated by `pnpm-lock.yaml`).

## Architecture Overview

### Tech Stack
- **Framework:** Next.js 16 with React 19
- **Styling:** Tailwind CSS v3.4 + shadcn/ui components
- **Database:** PostgreSQL via Neon Serverless (`@neondatabase/serverless`)
- **Authentication:** Custom session-based auth (server-side sessions stored in database)
- **State Management:** SWR for data fetching, React Context for auth
- **Form Validation:** Zod + React Hook Form
- **UI Components:** Radix UI primitives via shadcn/ui

### Key Directories

```
├── app/                    # Next.js app router
│   ├── (dashboard)/        # Protected dashboard routes
│   │   ├── dashboard/      # Main dashboard page
│   │   ├── students/       # Student management
│   │   └── sync/           # Sync management (admin only)
│   ├── api/                # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── dashboard/      # Dashboard metrics
│   │   ├── students/       # Student CRUD operations
│   │   ├── courses/        # Course management
│   │   ├── sync/           # Sync operations
│   │   └── setup/          # One-time setup endpoint
│   ├── login/              # Login page
│   └── globals.css         # Global styles
├── components/
│   ├── auth-provider.tsx   # Auth context provider
│   ├── isms/               # ISMS-specific components
│   │   ├── metric-card.tsx
│   │   ├── student-table.tsx
│   │   ├── student-filters.tsx
│   │   ├── pagination-controls.tsx
│   │   ├── notes-section.tsx
│   │   ├── workflow-checklist.tsx
│   │   └── status-badge.tsx
│   ├── layout/             # Layout components
│   │   ├── sidebar.tsx     # Navigation sidebar
│   │   └── header.tsx      # Header component
│   ├── ui/                 # shadcn/ui components (auto-generated)
│   └── theme-provider.tsx  # Theme management
├── lib/
│   ├── auth.ts             # Session management utilities
│   ├── db.ts               # Database connection
│   ├── types.ts            # TypeScript type definitions
│   └── utils.ts            # Utility functions
├── hooks/
│   ├── use-mobile.tsx      # Mobile detection hook
│   └── use-toast.ts        # Toast notification hook
├── scripts/
│   ├── 001_create_tables.sql   # Database schema
│   ├── 002_seed_data.sql       # Initial data
└── public/                 # Static assets
```

### Application Flow

1. **Authentication Flow:**
   - User visits `/login` → runs setup endpoint (`/api/setup`) to hash admin passwords
   - Login form submits to `/api/auth/login` → creates server-side session
   - Session stored in `sessions` table with token in HTTP-only cookie
   - Protected routes check session via `getSession()` in `lib/auth.ts`
   - Logout clears session from database and cookie

2. **Dashboard Flow:**
   - `/dashboard` loads metrics from `/api/dashboard`
   - Student data fetched from `/api/students` with pagination and filters
   - Uses SWR for client-side data fetching and caching
   - Auth context provides user info and logout functionality

3. **Database Schema:**
   - `admin_users` - Admin/staff users with hashed passwords
   - `sessions` - Server-side session management
   - `students` - Student records with status tracking
   - `courses` - Course catalog
   - `enrollments` - Student-course enrollments with progress
   - `payments` - Payment tracking with status
   - `academic_progress` - Exam eligibility and certificates
   - `notes` - Admin notes on students
   - `sync_logs` - Sync operation tracking

### Key Patterns

**Authentication:**
- Custom session-based auth (not NextAuth.js)
- Server-side session validation in `lib/auth.ts`
- Client-side auth context in `components/auth-provider.tsx`
- Session cookie: `isms_session` (httpOnly, secure in production)

**Data Fetching:**
- SWR for client-side data fetching with caching
- API routes in `/app/api/` for server-side operations
- Zod schemas for request validation
- Type-safe responses using TypeScript interfaces from `lib/types.ts`

**UI Components:**
- shadcn/ui components (auto-generated via `components.json`)
- Radix UI primitives for accessible components
- Tailwind CSS with custom theme variables
- Dark mode support via `next-themes`

**Form Handling:**
- React Hook Form for form state management
- Zod for schema validation
- Server-side validation in API routes

## Important Notes

### Database Setup
- Requires `DATABASE_URL` environment variable (Neon PostgreSQL connection string)
- Run `scripts/001_create_tables.sql` to create schema
- Run `scripts/002_seed_data.sql` to seed initial data
- First login triggers `/api/setup` to hash admin passwords

### Demo Credentials
- Admin: `admin@isms.edu` / `admin123`
- Staff: `staff@isms.edu` / `staff123`

### Development Considerations
- TypeScript strict mode is enabled
- Build errors are ignored (`ignoreBuildErrors: true` in next.config.mjs)
- Images are not optimized (`unoptimized: true`)
- Mobile-responsive design with collapsible sidebar
- Role-based access control (admin vs staff)

### Common Tasks

**Adding a new API endpoint:**
1. Create route in `/app/api/` directory
2. Import `getSession()` for authentication
3. Use `getDb()` for database access
4. Validate with Zod schemas
5. Return `NextResponse.json()`

**Adding a new page:**
1. Create page in appropriate route directory
2. Use `useAuth()` hook for authentication checks
3. Fetch data with SWR or server components
4. Use shadcn/ui components for consistent styling

**Modifying database schema:**
1. Update `scripts/001_create_tables.sql`
2. Run SQL migrations manually or via Neon dashboard
3. Update TypeScript types in `lib/types.ts`

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (required)
- `NODE_ENV` - Environment (development/production)

### Testing
- No test framework configured
- Manual testing via development server
- Use demo credentials for testing authentication