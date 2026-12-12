# Design System — Safarn (GlobeTrotter)

Last updated: 2026-12-12

## Visual direction
- Brand personality: Editorial luxury travel atelier — calm, tactile, cartographic, and refined.
- Audience impression: Feels like a bespoke travel journal and concierge dossier rather than a cluttered booking aggregator.
- Design references: Boutique hospitality magazines, vintage airmail postcards, and modern topographic atlases.
- Principles:
  - Warm alabaster canvas with deep ocean teal and terracotta accents for editorial warmth.
  - Generous whitespace, crisp hierarchy between serif headlines and geometric sans UI controls.
  - Purposeful, physics-based motion (`ATELIER_EASE` + spring interactions) with automatic reduced-motion support.

## Color tokens
| Token | Value | Use |
|---|---|---|
| Background | `#fbfaee` (`60 40% 96%`) / Dark `#131313` | Main page background |
| Surface | `#ffffff` (`0 0% 100%`) / Dark `#1c1b1b` | Cards, elevated panels, navbars |
| Surface Container | `#efeee3` (`60 20% 90%`) / Dark `#2a2a2a` | Pill tracks, subtle containers |
| Surface Container Low | `60 30% 95%` / Dark `0 0% 14%` | Editorial banners, alternate section bands |
| Text (`--foreground`) | `#1b1c15` (`75 14% 10%`) / Dark `#e5e2e1` | Primary text |
| Muted text | `#3e494a` (`185 9% 27%`) / Dark `185 5% 70%` | Secondary text, labels, metadata |
| Primary | `#00535b` (`185 100% 18%`) / Dark `#82d3de` | Main actions, active pills, brand accents |
| Secondary | `#8c4e35` (`17 45% 38%`) / Dark `#ffad8f` | Editorial highlights, route markers, ratings |
| Accent | `#acefe7` (`177 100% 46%`) / Dark `177 30% 25%` | Badges, compass pins, subtle highlights |
| Border | `#bec8ca` (`185 5% 74%`) / Dark `185 5% 30%` | Hairline dividers and outlines |
| Error (`--destructive`) | `#ba1a1a` (`0 84% 42%`) / Dark `#ffb4ab` | Destructive actions and validation errors |

## Typography
- Display font: `Playfair Display` (`font-heading`), weights `400–900` (used for page titles, hero headlines, trip names, prices, and editorial quotes)
- Body font: `Sora` (`font-sans`), weights `100–800` (used for UI controls, navigation, metadata, and body copy)
- Mono font: System monospace fallback
- Heading scale: Hero `text-4xl sm:text-5xl md:text-6xl xl:text-7xl`, Section `text-3xl md:text-5xl`, Page `text-3xl md:text-4xl`, Card `text-xl`
- Body size/line-height: `text-sm` to `text-lg` with `leading-relaxed`
- Font weights: Bold (`700`) / Semibold (`600`) for headings, Medium (`500`) for buttons and nav links, Regular (`400`) for body prose

## Layout and spacing
- Main content max width: `max-w-7xl` (`wide`, 1280px), `max-w-5xl` (`default`), `max-w-3xl` (`narrow`), `max-w-[1400px]` (`full`) via `PageContainer`
- Page gutter: `px-4 md:px-8`
- Spacing scale: Standard Tailwind spacing with `py-24 md:py-28` on landing sections and `space-y-8`/`space-y-10` on workspace pages
- Grid rules: Responsive 12-col hero, 1–3 col landing grids, 1–4 col workspace trip/destination grids
- Breakpoints: Standard Tailwind `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px)

## Components
- Buttons: Pill-shaped (`rounded-full`) CVA variants (`default`, `destructive`, `outline`, `secondary`, `ghost`, `link`, `glass`) with `active:scale-[0.98]` tactile press
- Inputs: Rounded inputs with subtle `border-border/60` and focus ring
- Cards: `rounded-2xl` / `rounded-3xl` with `border-border/40`, subtle backdrop blur on glass surfaces, hover lift/shadow transitions
- Navigation:
  - `MarketingNavbar`: Fixed header morphing into a floating glass pill (`max-w-5xl rounded-full`) on scroll
  - `TopNavbar`: Fixed glass header with Framer Motion `layoutId="top-nav-active-pill"` sliding active indicator and pulsing unread notification dot
  - `BottomNav`: Mobile bottom bar (`md:hidden`) with centered elevated `Plan` FAB and `layoutId` active indicator
- Shared Motion Primitives (`src/components/shared/MotionPrimitives.tsx`):
  - `EditorialReveal`, `HoverLiftCard`, `AnimatedCounter`, `CompassEmblem`, `ScrollProgressBar`
- Budget Ledger (`src/components/features/budget/*` & `src/pages/Budget.tsx`):
  - Shared category metadata in `budgetCategories.ts` (Lucide icons + semantic badge/chart colors)
  - Circular SVG budget utilization ring gauge inside the hero Total Estimated card
  - Side-by-side 12-column Recharts bar + donut analytics deck with center spend readout
  - Category-filtered `ExpenseList` with `layoutId` pills and touch-accessible row actions
  - Animated `AddExpenseSheet` slide-over drawer with `Escape`-to-close support
- Itinerary Allocation Banner (`src/components/features/itinerary/ItineraryAllocationBanner.tsx`):
  - `.bg-topo-pattern` card with top gradient hairline, animated nights-coverage bar, quick resolution pills, and dashed timeline spine for unallocated days with direct `Plan Day` actions
- Spatial 3D Image Showcases (`src/components/ui/tilted-grid-hero.tsx`, `src/components/ui/image-stream-hero.tsx`, `src/components/features/landing/HeroSection.tsx`, `src/components/features/landing/SpatialTravelShowcases.tsx`):
  - `ImageStreamHero` (used as the primary `HeroSection`): Dual mirrored 3D perspective depth-corridor rails using geometric `cqw` depth steps with centered radial veil for crisp headline/CTA legibility
  - `TiltedGridHero` (used mid-page in `TiltedHorizonSection`): 16-slice curved 3D cylinder carousel using CSS container query units (`cqw`/`cqh`) and `ResizeObserver`
  - Both pause cleanly under `prefers-reduced-motion: reduce`
- Internal Atelier Pages (`Notifications.tsx`, `NotificationItem.tsx`, `CalendarView.tsx`, `ExploreActivities.tsx`, `Wishlist.tsx`, `Settings.tsx`):
  - Consistent `.bg-topo-pattern` rounded-3xl header banners across every internal workspace view
  - Semantic Lucide icon medallions & category badges on notifications (replacing raw emojis) with `layoutId` filter pills and touch-accessible actions
- Mobile Responsiveness (`320px+` & iOS/Android safe areas):
  - `viewport-fit=cover` in `index.html`, `.pb-safe`, `.no-scrollbar`, and `overflow-x: clip` in `src/index.css`
  - `DialogContent` uses `w-[calc(100%-1.5rem)] rounded-2xl max-h-[90dvh] overflow-y-auto`
  - `MarketingNavbar` mobile drawer menu, `TopNavbar` mobile bell + full dropdown routes, `ItineraryLayout` mobile stops quick-jump strip + `BottomNav`
  - Touch-accessible actions (`opacity-100 md:opacity-0 md:group-hover:opacity-100`) and `CalendarView` compact mobile dot cells + Selected Date Agenda card
- Surface Textures (`src/index.css`):
  - `.bg-topo-pattern` (adaptive light/dark SVG topographic contour lines)
  - `.glass`, `.glass-card`, `.text-gradient-atelier`, `.boarding-perforation`
- Print-to-PDF Dossier (`src/index.css`, `ItineraryView.tsx`, `ItineraryLayout.tsx`, `SharedItinerary.tsx`):
  - Dedicated `@media print` A4 stylesheet (`@page { size: A4; margin: 14mm; }`) with light-forced high-contrast surfaces, hidden nav/toolbar chrome (`print:hidden`), `print:break-inside-avoid` day blocks, and print-only Dossier header bar.
- Pro Membership Checkout Modal (`ProCheckoutDialog.tsx`):
  - Cycle selector (`Annual` 20% savings badge vs `Monthly`) + dual Razorpay/Stripe gateway cards synced with Settings Billing tab and `Pricing.tsx`.

## Radius, borders and elevation
- Radius scale: `--radius: 1rem` (16px), pills `rounded-full`, editorial showcase cards `rounded-3xl`, buttons `rounded-full`
- Border style: `1px` translucent borders (`border-border/30` to `border-border/50`)
- Shadow/elevation rules: `shadow-sm` resting, `shadow-xl` / `shadow-2xl` on hover lift and floating passport cards

## Motion
- Easing: `ATELIER_EASE = [0.22, 1, 0.36, 1]` (quintic ease-out for smooth editorial deceleration)
- Springs: `type: 'spring', stiffness: 320–420, damping: 24–32` for `layoutId` pills, hover lifts, and tap feedback
- Duration: `0.3s–0.65s` for reveals and crossfades; `1.1s–1.4s` for SVG `pathLength` route/underline strokes
- Scroll & Ambient: Hero parallax (`useScroll` + `useTransform`), `ScrollProgressBar`, gentle `CompassEmblem` rotation (`48s` linear loop)
- Reduced-motion behavior: Global `<MotionConfig reducedMotion="user">` in `src/App.tsx` disables spatial transforms when OS reduced-motion is enabled

## Accessibility
- Contrast requirements: High-contrast foregrounds on alabaster/charcoal surfaces; dark gradient scrims behind white text over photography
- Focus style: `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` on interactive primitives
- Keyboard expectations: Native `<button>` / `<Link>` / Radix primitives with `role="tablist"` and `aria-selected` on custom pill tabs
- Form labeling: Explicit labels and Zod validation messages on auth/onboarding/trip forms
- Screen-reader notes: Decorative SVGs and watermarks marked `aria-hidden="true"`; icon-only buttons include `aria-label` or `sr-only` text

## Do / Don't
- Do: Reuse `MotionPrimitives.tsx`, `PageContainer`, `Button`, `Card`, and CSS custom tokens (`bg-surface`, `text-primary`, `bg-topo-pattern`).
- Do: Preload stacked images when crossfading cards so transitions never flash blank frames.
- Don't: Hardcode hex colors in components or invent Tailwind classes not defined in `tailwind.config.js`.
- Don't: Add heavy external animation dependencies when `framer-motion` already provides the primitives needed.
