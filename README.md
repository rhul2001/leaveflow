# LeaveFlow — Employee Leave Management System

A full-stack, role-based leave management platform built for modern teams. Employees submit time-off requests; managers review and approve them — all in one clean interface.

---

## Features

- **Role-based portals** — Separate experiences for Employees and Managers
- **Onboarding flow** — New users pick their name, role, and department on first login
- **Leave requests** — Employees submit requests with type, dates, and reason
- **Manager approval workflow** — Approve or reject requests with optional comments; quick-action buttons on the list view
- **Leave balance tracking** — Balances auto-update when a manager approves a request
- **Team calendar** — Visual monthly view of all approved leave across the team
- **Authentication** — Secure sign-in with email/password or Google via Clerk

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | pnpm workspaces |
| Frontend | React + Vite + TypeScript |
| Backend | Express 5 + TypeScript |
| Database | PostgreSQL + Drizzle ORM |
| Auth | Clerk |
| API spec | OpenAPI 3.0 + Orval codegen |
| Validation | Zod |
| UI | Tailwind CSS + shadcn/ui |
| Build | esbuild |

---

## Project Structure

```
/
├── artifacts/
│   ├── leave-management/     # React + Vite frontend
│   └── api-server/           # Express API server
├── lib/
│   ├── db/                   # Drizzle schema + migrations
│   ├── api-spec/             # OpenAPI YAML spec
│   ├── api-zod/              # Generated Zod schemas
│   └── api-client-react/     # Generated React Query hooks
└── replit.md
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL database

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `SESSION_SECRET` | Express session secret |

### Install & Run

```bash
# Install all dependencies
pnpm install

# Push DB schema
pnpm --filter @workspace/db run push

# Seed demo data (optional)
pnpm --filter @workspace/db run seed

# Run API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Run frontend (port from $PORT env var)
pnpm --filter @workspace/leave-management run dev
```

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user profile |
| PUT | `/api/users/me` | Update profile (name, role, department) |
| GET | `/api/leaves` | List leave requests (role-filtered) |
| POST | `/api/leaves` | Submit a new leave request |
| GET | `/api/leaves/:id` | Get leave request detail |
| PUT | `/api/leaves/:id` | Approve / reject a request |
| GET | `/api/balances` | Get leave balances |
| GET | `/api/dashboard` | Dashboard summary stats |
| GET | `/api/calendar` | Team leave calendar entries |

---

## Database Schema

```
users            — clerkId, email, firstName, lastName, role, department
leaves           — employeeId, leaveType, startDate, endDate, totalDays, reason, status, managerId, managerComment
leave_balances   — employeeId, leaveType, totalDays, usedDays, year
```

---

## User Roles

### Employee
- Submit, view, and cancel their own leave requests
- Track personal leave balances by type
- See the team calendar

### Manager
- View all employee leave requests with filters
- Approve or reject requests (with optional comments)
- Quick grant/reject directly from the list view
- Monitor team balances and calendar

---

## License

MIT
