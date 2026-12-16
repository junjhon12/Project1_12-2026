# Project1_12-2026 — Project Context

## Overview
Granular web novel discovery and cross-site reading tracker.

## Stack
- Monorepo: pnpm workspaces
- Frontend (`apps/web`): Next.js (App Router), React, TypeScript, Tailwind CSS
- Backend (`apps/api`): Node.js, Express, TypeScript
- Shared (`packages/shared`): Zod schemas and TypeScript types
- Database: PostgreSQL (ORM: TBD)
- Infra (`infra/`): Docker Compose (local), Vercel (web), AWS (api + RDS)

## Conventions
- Vertical slices: All domain logic lives in `features/<domain>/`.
- Keep Next.js `app/` route files thin; put UI and state in `apps/web/src/features/`.
- Keep files under ~200 lines; split complex SQL into `*.query.ts`.
- Never hardcode secrets; read validated env vars from `apps/api/src/config/`.

- **Strict Typing (No `any`):** Never use TypeScript's `any` type. Use `unknown` for untrusted/external data and narrow it with Zod schemas (in `packages/shared`) or type guards before use.

- Database: PostgreSQL (ORM: Drizzle ORM + postgres.js)