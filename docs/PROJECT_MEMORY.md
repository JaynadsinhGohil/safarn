# Project Memory — Safarn (GlobeTrotter)

Last updated: 2026-12-12

> Store durable, confirmed project facts here. Keep this concise. Do not store secrets, credentials or private customer data.

## Product and audience
- Product purpose: **Safarn** is a full-featured travel planner for discovering destinations/activities, building drag-and-drop multi-city itineraries, tracking budgets across currencies, viewing trip calendars, and sharing public read-only itineraries.
- Primary audience: Leisure and experiential travelers planning trips across India and international destinations.
- Main user problem: Fragmented spreadsheets, disconnected route notes, and unclear trip budgets.
- Primary conversion/action: Complete onboarding (`/onboarding`), sign up (`/signup`), or plan a new trip (`/trips/new`).

## Confirmed decisions
- Brand name is **Safarn** (package name `safarn`, page title `Safarn`); legacy GlobeTrotter monogram `G` in `Onboarding.tsx` was replaced with Safarn's `CompassEmblem`. — 2026-12-11
- Motion choreography uses already-installed `framer-motion` (`^13.2.0`) wrapped globally in `<MotionConfig reducedMotion="user">` in `src/App.tsx`; no new animation libraries added. — 2026-12-11
- Hero destination switcher (`HeroSection.tsx`) preloads stacked images and crossfades opacity/scale to prevent blank-frame flashes between destinations. — 2026-12-11
- Viewport scroll reveals use `amount: 'some'` so tall or fast-scrolled sections always trigger cleanly across desktop and mobile viewports. — 2026-12-11

## Architecture
- Framework and version: React `19.2.8`, Vite `8.2.2`, TypeScript `~6.0.2`, React Router DOM `7.18.3`
- Routing approach: Client-side `BrowserRouter` in `src/App.tsx` split into `PublicLayout` (`/`), standalone Auth/Onboarding (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/onboarding`), public `/share/:shareId`, `ProtectedRoute` + `AppLayout` (`/dashboard`, `/explore`, `/trips`, `/budget`, `/calendar`, `/notifications`, `/settings`, `/wishlist`), and `ItineraryLayout` (`/trips/:id/edit`, `/trips/:id/itinerary/view`).
- Data/API approach: Service & repository layers (`src/services/*`, `src/repositories/*`) backed by Supabase (`@supabase/supabase-js`) with mock travel catalogs (`src/data/mock/*`).
- Authentication: Supabase Auth via `AuthContext` (`src/context/AuthContext.tsx`) + `ProtectedRoute`.
- Deployment: Vite SPA (`npm run build` -> `dist/`), deployed to Vercel project `safarn` (`prj_kgA2QnRMjBKiAl8UrjEhHg2DrT2X`) linked to GitHub `JaynadsinhGohil/safarn` (`main`) with `vercel.json` SPA rewrites (`https://safarn.vercel.app`).
- Important directories: `src/components/ui`, `src/components/shared`, `src/components/layout`, `src/components/features/*`, `src/pages`, `src/context`, `src/services`, `src/repositories`, `src/data/mock`.

## Components and patterns
- Existing shared components: `Button`, `Card`, `Badge`, `Avatar`, `Dialog`, `DropdownMenu`, `Input`, `Select`, `Tabs`, `Toast`/`Toaster`, `Tooltip`, `PageContainer`, `PageHeader`, `EmptyState`, `LoadingState`, plus `MotionPrimitives.tsx` (`EditorialReveal`, `HoverLiftCard`, `AnimatedCounter`, `CompassEmblem`, `ScrollProgressBar`).
- Forms and validation: `react-hook-form` + `zod` (`@hookform/resolvers`).
- State management: React Context (`AuthContext`, `SettingsContext`, `TripContext`) + `ThemeProvider`.
- Data fetching: Service modules (`exploreService`, `tripService`, `budgetService`, `weatherService`, etc.).
- Accessibility conventions: Respect `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`, semantic `<nav>`/`<header>`/`<main>`, `aria-label` on icon buttons, keyboard-accessible Radix primitives.

## Content and brand
- Voice/tone: Calm, editorial, refined concierge ("Atelier Travel Planning", "Curated Dossiers", "Travel Atelier").
- Approved terminology: "Safarn", "Curate", "Dossier", "Waypoints", "Explorer".
- Content constraints: Default currency formatting uses INR (`₹`, `en-IN` locale) with multi-currency toggle support via `CurrencyToggle`.
- Asset locations: `public/` (`avatar-jaynad.jpg`, `favicon.svg`, `icons.svg`), `src/assets/`, Unsplash destination imagery.

## Open questions
- Live merchant charges for Safarn Pro require setting `VITE_RAZORPAY_KEY_ID` / `VITE_STRIPE_PUBLISHABLE_KEY` and deploying `supabase/functions/create-razorpay-order` / `create-stripe-checkout` with server secrets; until set, checkout runs in sandbox preview mode. — 2026-12-12

## Known issues
- `oxlint` reports 24 pre-existing warnings (0 errors) across files such as `Budget.tsx`, `CreateTrip.tsx`, `Settings.tsx`, `SharedItinerary.tsx`, and `test_auth.js`.
- Production bundle emits a Vite chunk-size warning (>500 kB) on `dist/assets/index-*.js` (route-level code-splitting could reduce initial bundle size later).

- Budget components share unified Lucide icon, label, badge, and chart color metadata in `src/components/features/budget/budgetCategories.ts`. — 2026-12-11
- `Budget.tsx` derives `effectiveTripId` and `summary` via `useMemo` instead of cascading `setState` effects, and fixes the empty-state CTA link to `/trips/new`. — 2026-12-11

- 2026-12-12 — **Production Readiness & Live APIs Completion**:
  - Migrated Wishlist (`public.wishlists`), Regional/Notification/Onboarding Preferences (`public.user_preferences`), Notifications (`public.notifications` + INSERT RLS policy), and Subscriptions (`public.subscriptions`) to Supabase Postgres persistence with local cache fallback (`20260904000003_safarn_billing_and_rls.sql`).
  - Wired real password verification + updates (`changePassword` via Supabase Auth), sign-out, JSON data export, account data clearing, real connected provider readout, and support modal inside `Settings.tsx`; removed unused `loginWithOTP` stub from `AuthContext.tsx` and hardened `ProfileRepository` with `maybeSingle`/`upsert`.
  - Added checkout-ready Safarn Pro billing (`billingService.ts`, `ProCheckoutDialog.tsx`, Razorpay/Stripe Edge Function scaffolds in `supabase/functions/`, `Pricing.tsx` & Settings billing tab) supporting live keys (`VITE_RAZORPAY_KEY_ID`, `VITE_STRIPE_PUBLISHABLE_KEY`) plus interactive sandbox preview when keys are unset.
  - Replaced mock PDF alert with clean A4 `@media print` / `window.print()` travel dossier layout (`ItineraryView.tsx`, `SharedItinerary.tsx`, `ItineraryLayout.tsx`, `src/index.css`).
  - Connected Open-Meteo 14-day live weather + geocoding (`weatherService.ts` + destination coordinates + `CalendarView.tsx` °C/°F unit formatting) and live FX rate fetching (`currencyService.ts` via Open ER-API + Frankfurter fallback, wired into `SettingsContext.tsx` & `useCurrency.ts`).
  - Verified full logged-in Playwright QA flow (Signup → Onboarding → Create Trip → Itinerary Builder/View → Print Dossier → Public Share → Budget → Calendar Live Weather → Wishlist → Settings Pro Billing & Password check + 390px mobile overflow checks) and cleaned up test records.
## Recent meaningful changes
- 2026-12-12 — Hardened mobile responsiveness across viewports (320px–430px): added `viewport-fit=cover`, `.pb-safe` / `.no-scrollbar` / `overflow-x: clip`, mobile hamburger drawer in `MarketingNavbar.tsx`, mobile bell + full route dropdown in `TopNavbar.tsx`, `BottomNav` + mobile stops bar in `ItineraryLayout.tsx`, mobile-safe `DialogContent`, tap-to-inspect agenda in `CalendarView.tsx`, non-clipping hero in `ItineraryView.tsx`, and touch-accessible actions in `SortableActivity.tsx`, `DestinationDrawer.tsx`, and `ActivityDetailSheet.tsx`.
- 2026-12-12 — Upgraded internal app UI (`Notifications.tsx`, `NotificationItem.tsx`, `CalendarView.tsx`, `ExploreActivities.tsx`, `Wishlist.tsx`, `Settings.tsx`) to match the Travel Atelier aesthetic with `.bg-topo-pattern` editorial header banners, semantic Lucide icon medallions, animated `layoutId` filter/view pills, and touch-accessible row actions.
- 2026-12-11 — Replaced `HeroSection.tsx` with `ImageStreamHero` (`src/components/ui/image-stream-hero.tsx`) featuring twin mirrored 3D perspective destination corridors and centered radial scrim, and kept `TiltedHorizonSection` (`TiltedGridHero`) as the mid-page 3D showcase in `Landing.tsx`.
- 2026-12-11 — Integrated `TiltedGridHero` (`src/components/ui/tilted-grid-hero.tsx`) and `ImageStreamHero` (`src/components/ui/image-stream-hero.tsx`) using verified destination Unsplash imagery.
- 2026-12-11 — Upgraded Unallocated & Over-Allocated Nights UI in `ItineraryBuilder.tsx` into `ItineraryAllocationBanner.tsx` with animated coverage bar, one-click resolution pills (`Add Stop`, `+1 Night in <City>`, `Trim to <Date>`), and an interactive open-days timeline (`Plan Day` trigger).
- 2026-12-11 — Redesigned Budget feature (`Budget.tsx`, `BudgetSummary.tsx`, `BudgetCharts.tsx`, `ExpenseList.tsx`, `AddExpenseSheet.tsx`, `budgetCategories.ts`) with circular utilization ring gauge, side-by-side Recharts analytics deck, category-filtered expense ledger, animated slide-over sheet, and auto-sum budget dialog.
- 2026-12-11 — Redesigned UI with editorial cartographic aesthetic and Framer Motion animations across `MotionPrimitives.tsx`, Landing sections (`HeroSection`, `HowItWorks`, `FeaturedItineraries`, `SocialProof`, `Pricing`, `Footer`), Navbars (`MarketingNavbar`, `TopNavbar`, `BottomNav`), Auth/Onboarding (`Login`, `Signup`, `Onboarding`), and App pages (`Dashboard`, `Explore`, `DestinationCard`, `MyTrips`, `PageHeader`).
