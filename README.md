# SmartRental ERP

Modern equipment rental management system with Next.js, TailwindCSS, GSAP, and Three.js.

## Stack
- **Frontend:** Next.js 14, React 18, TypeScript
- **Styling:** TailwindCSS, Framer Motion, GSAP
- **3D/Animations:** Three.js, @react-three/fiber, @react-three/drei
- **Backend:** Express + TypeScript + Drizzle ORM
- **Database:** PostgreSQL

## Project Structure
smart-rental-erp/
- artifacts/
  - smart-rental-erp/     ← Next.js frontend (port 3000)
  - api-server/           ← Express backend (port 4000)
- lib/
  - db/                   ← Drizzle ORM schema + queries
  - api-spec/openapi.yaml
  - api-zod/              ← Shared Zod validation
  - api-client-react/     ← Type-safe API client

## Quick Start
1. Clone and install dependencies:
   pnpm install

2. Setup database:
   docker compose up -d
   pnpm --filter @smart-rental/db generate
   pnpm --filter @smart-rental/db push

3. Run backend:
   pnpm --filter api-server dev

4. Run frontend (in separate terminal):
   pnpm --filter @smart-rental/web dev

5. Visit http://localhost:3000

## Default Credentials
Register a new user at /auth/register or use:
- admin@smartrental.com / admin123

## Phases
Phase 1: Project setup       ✅
Phase 2: Database schema     ✅
Phase 3: Equipment CRUD      ✅
Phase 4: Customer CRUD       ✅
Phase 5: Rental Engine       ✅
Phase 6: Return + Maintenance✅
Phase 7: Dashboard           ✅
Phase 8: Reports             ✅
