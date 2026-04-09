# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Application: Employee Leave Management System ("Optime")

A full-stack leave management system for ~50 employees. Features:
- Role-based auth (employee / manager) via Clerk
- Leave request submission with validation
- Manager approval workflow (approve/reject with comments)
- Leave balance tracking (auto-updated on approval)
- Team calendar with approved leave visualization

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Authentication**: Clerk (whitelabel)
- **Frontend**: React + Vite (artifact: leave-management, preview path: /)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Routes

- `/` — Landing page (unauthenticated) / redirect to dashboard (authenticated)
- `/sign-in`, `/sign-up` — Clerk auth pages
- `/dashboard` — Stats overview (role-aware)
- `/leaves` — Leave request list
- `/leaves/new` — Submit new leave request
- `/leaves/:id` — Leave detail + manager approve/reject
- `/calendar` — Team leave calendar (month view)
- `/balances` — Leave balance tracker

## DB Tables

- `users` — clerkId, email, firstName, lastName, role, department
- `leaves` — employeeId, leaveType, startDate, endDate, totalDays, reason, status, managerId, managerComment
- `leave_balances` — employeeId, leaveType, totalDays, usedDays, year

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
