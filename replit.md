# FalconLink AI

An AI-powered marketplace connecting Indian users with verified local agents for government document services (PAN card, Aadhaar, driving license, etc.).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/falconlink run dev` — run the frontend (proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GEMINI_API_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + Framer Motion + Wouter routing
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: Google Gemini 1.5 Flash (via `@google/generative-ai`)
- Auth: Google OAuth (session-based, `express-session`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — DB schema: users, services, agents, bookings, reviews tables
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit manually)
- `lib/api-zod/src/generated/` — Generated Zod schemas for server validation (do not edit manually)
- `artifacts/falconlink/src/pages/` — All frontend pages (home, search, services, agents, book, bookings, profile)
- `artifacts/falconlink/src/components/` — Shared components (layout, agent-card, service-card)
- `artifacts/api-server/src/routes/` — API routes (auth, services, agents, bookings, reviews, ai, dashboard)
- `artifacts/api-server/src/app.ts` — Express app with session middleware

## Architecture decisions

- Contract-first API: OpenAPI spec generates both React Query hooks and Zod validators
- Session-based auth (not JWT) — simpler, server-owns sessions, works with cookies
- Gemini AI returns JSON responses that are parsed for structured AI search results
- Haversine formula used in JavaScript (not SQL) for nearby agent distance calculation
- Frontend uses `wouter` (lightweight) instead of React Router

## Product

- Landing page with animated AI search box (Hinglish-friendly typewriter effect)
- AI search powered by Gemini — understands Hindi, English, and Hinglish queries
- Browse 10 government services across Identity, License, Certificate, Tax, Utility categories
- 6 verified agents across Delhi, Mumbai, Bangalore, Hyderabad, Pune, Chennai
- Full booking flow: pick service, date/time, optional home visit with address
- Booking detail page with 4-step status timeline (pending → confirmed → in_progress → completed)
- Review system: users can rate completed bookings 1-5 stars with comments
- Profile page with Google OAuth sign-in button

## User preferences

- Electric blue (#2563eb) accent color throughout
- Glassmorphism cards with backdrop blur and semi-transparent backgrounds
- Dark mode support via localStorage toggle
- Mobile-first responsive design (primary Indian audience uses smartphones)
- No emojis in UI copy
- Inter font family

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec changes
- The `build` command for falconlink requires PORT env var (set by workflow), cannot run from bash directly
- DB seed: use the `executeSql` code execution tool or write a proper seed in the api-server context
- `GOOGLE_CLIENT_ID` and `GEMINI_API_KEY` must be set as env vars for the API server to work

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- DB schema source of truth: `lib/db/src/schema/index.ts`
