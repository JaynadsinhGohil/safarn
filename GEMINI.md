# Project Instructions — Safarn (GlobeTrotter)

## Project overview
- Product/site: **Safarn** — editorial luxury travel planning web app (multi-city itinerary builder, destination & activity discovery, multi-currency budget tracker, calendar view, wishlist, and shareable read-only itineraries).
- Audience: Modern travelers (solo explorers, couples, families, and groups) planning domestic Indian and international trips.
- Primary goal: Turn complex multi-stop trip planning and budgeting into a calm, editorial, visual travel journal.
- Main conversion or user action: Start trip onboarding (`/onboarding`), create a trip (`/trips/new`), or sign up (`/signup`).
- Reference websites (optional): Editorial travel journals & boutique hospitality ateliers.
- Current status: Active React + Vite + Supabase application with upgraded editorial cartographic UI and Framer Motion choreography.

## Stack
- Framework: React 19 (`^19.2.8`) + Vite 8 (`^8.2.2`) + React Router DOM 7 (`^7.18.3`)
- Language: TypeScript (`~6.0.2`)
- Styling: Tailwind CSS (`^3.4.19`), `tailwindcss-animate`, CSS custom properties in `src/index.css`
- Component library: shadcn/ui (Radix UI primitives + CVA) + `lucide-react` + `framer-motion` (`^13.2.0`) + `recharts` + `@dnd-kit/*`
- Package manager: npm
- Deployment target: Static SPA / Vercel-compatible Vite build (`tsc -b && vite build`)

## Project-specific rules
- Keep this project's brand (**Safarn**) and requirements separate from other websites.
- Inspect existing code before making changes.
- Reuse existing components (`src/components/ui/*`, `src/components/shared/MotionPrimitives.tsx`) and CSS tokens where possible.
- Do not introduce new dependencies without a clear need.
- Follow `docs/DESIGN_SYSTEM.md` and `docs/PROJECT_MEMORY.md` when present.

## MCP usage
- 21st.dev: use for a distinctive component when useful; adapt it to this project's system.
- shadcn/ui: use for accessible primitives and common UI; avoid duplicate components.
- Context7: use for targeted, current documentation lookups when needed.
- Playwright: test important flows and responsive layouts after meaningful changes.
- Chrome DevTools: diagnose browser, network, rendering or performance problems when needed.
- Do not invoke every MCP server for every task. Avoid duplicate lookups.

## Definition of done
- The requested behavior works.
- The page is responsive at relevant breakpoints (desktop `1440px` and mobile `390px`).
- Accessibility basics are covered (`prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`, semantic landmarks, `aria-label`s).
- No known console errors or failed critical requests remain.
- Relevant tests, checks or build have been run where available (`npm run build`, `npm run lint`).
- Any untested behavior is clearly disclosed.

## Current task notes
Add only temporary, task-specific notes here. Move durable decisions into `docs/PROJECT_MEMORY.md`.
