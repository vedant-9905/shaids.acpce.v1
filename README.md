# SHAIDS – Student Hub of AI & Data Science

> Official production web platform for the **Department of Artificial Intelligence & Data Science** at **A. C. Patil College of Engineering (ACPCE)**, Navi Mumbai.

> [!NOTE]
> **Production Showcase Repository** — This repository documents the architecture, engineering, and design system of the live SHAIDS web platform. It is **not** intended to be cloned, replicated, or run locally by third parties; environment configuration and deployment secrets are intentionally omitted.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Repository Structure](#repository-structure)
4. [Architecture](#architecture)
5. [Pages & Routes](#pages--routes)
6. [Database Schema](#database-schema)
7. [Real-Time Sync Engine](#real-time-sync-engine)
8. [Admin Dashboard](#admin-dashboard)
9. [Component Library](#component-library)
10. [Performance Optimizations](#performance-optimizations)
11. [Design System](#design-system)
12. [SEO & Accessibility](#seo--accessibility)
13. [Version History](#version-history)
14. [License & Usage Notice](#license--usage-notice)

---

## Overview

SHAIDS is a full-stack, real-time web platform that serves as the official digital hub for the Department of Artificial Intelligence & Data Science at ACPCE. It showcases:

- **Department Overview & Outcomes** – History, Vision, Mission, Core Technical Domains, PEOs (1–2), PSOs (1–2), and Program Outcomes (PO 1–11)
- **Leadership Messages** – Institutional & departmental perspectives from the Principal, Head of Department, and SHAIDS student office bearers (President, Vice President, Technical Secretary)
- **Events & Flagship Fests** – Category-filtered workshops/seminars/visits alongside a sticky right sidebar featuring annual fests **VECTORS 2026** (Technical), **KURUKSHETRA 2026** (Sports), and **RHYTHMS 2026** (Cultural)
- **Achievements Hub** – Semester-filtered Academic Toppers, Student Domain Excellence Awards, NPTEL Certifications, National Highlights, and Best Capstone Projects
- **Student Committee & Faculty Directories** – Hero-portrait profiles (`aspect-square`), academic year committee selector (`2026-27` onwards with upcoming announcement state), drag-and-drop custom ordering, skills/expertise chips, and enlarged detail profiles (`/team/[id]`, `/staff/[id]`)
- **Resources** – Curated roadmaps, lab manuals, notes, question papers, and learning tools
- **Admin CMS Panel** – Protected dashboard with Supabase Auth, client-side WebP/JPEG image compression, canvas cropping, drag-to-reorder, batch photo uploads, and automatic storage cleanup

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js `16.4.6` (App Router, Turbopack, React Compiler) |
| **Language** | TypeScript `5.x` |
| **UI Library** | React `19.3.0` |
| **Styling** | Tailwind CSS `4.3.3`, `@tailwindcss/typography`, `tailwindcss-animate`, `class-variance-authority` |
| **Animations** | Framer Motion `14.0.0` (with `MotionConfig reducedMotion="user"`) |
| **Database & Auth** | Supabase (`@supabase/supabase-js` PostgreSQL + Auth) |
| **Media Storage** | Supabase Storage (`shaids-assets` bucket) + client-side Canvas WebP/JPEG compression |
| **Real-Time Sync** | Supabase Realtime (`postgres_changes`), `BroadcastChannel`, `localStorage` signal & cache |
| **Icons & Alerts** | `lucide-react`, `sonner` |
| **Dates & Theme** | `date-fns`, `next-themes` (`dark` default + system) |
| **Telemetry** | `@vercel/speed-insights` |

---

## Repository Structure

```text
shaids-website-v1.0/
├── public/
│   ├── images/                   # shaids-logo.png, acpce-logo-v2.png, principal.png, hod.png
│   └── manifest.json             # PWA Web App Manifest
├── src/
│   ├── app/
│   │   ├── (public)/             # All public-facing pages
│   │   │   ├── page.tsx          # Homepage (Hero + About + Feature Showcase)
│   │   │   ├── about/            # Overview, Messages, Achievements hub + sub-routes
│   │   │   │   ├── overview/
│   │   │   │   ├── messages/
│   │   │   │   └── achievements/ # Index + /highlights, /nptel, /projects
│   │   │   ├── events/           # Events + [id] detail + /fests/(vectors|kurukshetra|rhythms)
│   │   │   ├── resources/        # Resources catalog + [id] detail
│   │   │   ├── team/             # Student committee + [id] & individual/[id] profiles
│   │   │   ├── staff/            # Faculty directory + [id] profile
│   │   │   ├── privacy/          # Privacy Policy page
│   │   │   └── terms/            # Terms of Use page
│   │   ├── admin/                # Admin dashboard (login + protected CMS)
│   │   │   ├── layout.tsx        # noindex/nofollow metadata wrapper
│   │   │   ├── login/page.tsx
│   │   │   └── page.tsx
│   │   ├── error.tsx             # Route-level error boundary
│   │   ├── global-error.tsx      # Root error boundary
│   │   ├── not-found.tsx         # 404 fallback page
│   │   ├── globals.css           # Design system & marquee keyframes
│   │   ├── layout.tsx            # Root layout, JSON-LD EducationalOrganization, providers
│   │   ├── robots.ts             # SEO robots.txt generation
│   │   └── sitemap.ts            # SEO sitemap.xml generation
│   ├── components/
│   │   ├── admin/                # AdminShell (auth guard + 3m inactivity logout), AdminModal
│   │   ├── client-views/         # 19 client page views & fest/detail templates
│   │   ├── events/               # EventCard
│   │   ├── home/                 # Hero, About, FeatureShowcase
│   │   ├── providers/            # MotionProvider
│   │   ├── resources/            # ResourceCard
│   │   ├── team/                 # TeamCard, StaffCard
│   │   ├── mode-toggle.tsx       # Dark/light/system theme switcher
│   │   ├── theme-provider.tsx    # next-themes provider wrapper
│   │   └── ui/                   # Navbar, Footer, AboutBannerHeading, AboutNavigationTabs,
│   │                             # Button, DetailLoadingState, FestGalleryMarquee,
│   │                             # FramedImage, ImageCropperModal, ImageLightbox, ShareModal
│   ├── context/
│   │   └── content-context.tsx   # ContentProvider (state, 12-table sync, CRUD, cache)
│   └── lib/
│       ├── seo.ts                # Canonical URL, OpenGraph, and Twitter metadata builder
│       ├── supabase.ts           # Supabase client, client image compression, media upload/delete
│       ├── supabase-schema.sql   # Complete database DDL & hardened RLS policies (321 lines)
│       ├── use-academic-year.ts  # Hydration-safe automatic June academic-year cycle hook
│       ├── use-dialog.ts         # Accessible Escape, scroll-lock & Tab focus-trap hook
│       └── utils.ts              # cn(), sanitizeSafeUrl(), buildSafeMailto(), academic year helpers
├── next.config.ts                # Security headers (CSP/HSTS/XFO), image remote patterns & formats
└── tsconfig.json
```

---

## Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│                         Browser Tab                          │
│                                                              │
│  ┌────────────┐     ┌───────────────┐     ┌──────────────┐  │
│  │ Public Pages│     │ Admin Panel   │     │ Other Tabs   │  │
│  │ (SSR + CSR)│     │ (CSR Protected│     │ (BC + Storage│  │
│  └─────┬──────┘     └──────┬────────┘     └──────┬───────┘  │
│        │                   │                     │           │
│  ┌─────▼───────────────────▼─────────────────────▼───────┐  │
│  │              ContentProvider (React Context)            │  │
│  │  ┌─────────┐ ┌──────────────┐ ┌────────────────────┐  │  │
│  │  │ State   │ │ CRUD Methods │ │ Sync Engine        │  │  │
│  │  │ (12     │ │ & Media GC   │ │ • Realtime WS      │  │  │
│  │  │ tables) │ │              │ │ • 150ms Revalidate │  │  │
│  │  └─────────┘ └──────────────┘ │ • 15s/30s Focus Poll│  │  │
│  └───────────────────────┬───────────────────────────────┘  │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │ HTTPS / WSS
              ┌────────────▼────────────┐
              │     Supabase Cloud      │
              │  ┌────────────────────┐ │
              │  │ PostgreSQL (12 tbl)│ │
              │  ├────────────────────┤ │
              │  │ Auth + RLS         │ │
              │  ├────────────────────┤ │
              │  │ Realtime (WS)      │ │
              │  ├────────────────────┤ │
              │  │ Storage Bucket     │ │
              │  │ (shaids-assets)    │ │
              │  └────────────────────┘ │
              └─────────────────────────┘
```

---

## Pages & Routes

| Route | Type | Description |
|---|---|---|
| `/` | Static | Homepage with Hero (logo morph), About preview, Feature Showcase |
| `/about` | Redirect | Server redirect to `/about/overview` |
| `/about/overview` | Static | History, Vision, Mission, Core Domains, PEOs (2), PSOs (2), POs (11) |
| `/about/messages` | Static | Principal, HoD & SHAIDS President / VP / Technical Secretary messages |
| `/about/achievements` | Static | Achievement portals, Odd/Even semester toppers, domain awards & fests |
| `/about/achievements/highlights` | Static | Competition highlights & research accolades with modal + lightbox |
| `/about/achievements/nptel` | Static | Student & faculty SWAYAM NPTEL achievers |
| `/about/achievements/projects` | Static | Best Capstone Projects showcase with modal, links & snapshots |
| `/events` | Static | Category filters, upcoming/past events grid & sticky Flagship Fests sidebar |
| `/events/[id]` | Dynamic | Event details, brochure download, snapshot gallery, registration & ShareModal |
| `/events/fests/vectors` | Static | VECTORS 2026 sub-events, winners & gallery marquee |
| `/events/fests/kurukshetra` | Static | KURUKSHETRA 2026 sub-events, winners & gallery marquee |
| `/events/fests/rhythms` | Static | RHYTHMS 2026 sub-events, winners & gallery marquee |
| `/resources` | Static | Curated study materials, notes, manuals & direct external/download links |
| `/resources/[id]` | Dynamic | Individual resource overview, tags & quick share/access |
| `/team` | Static | Student committee directory with `2026-27`+ year dropdown & upcoming placeholder |
| `/team/[id]` | Dynamic | Enlarged student committee profile (`max-w-6xl`, batch + Class of year; also `/team/individual/[id]`) |
| `/staff` | Static | Faculty & staff directory with large hero portraits & HoD/Principal fallback assets |
| `/staff/[id]` | Dynamic | Enlarged faculty profile (`max-w-6xl`) with bio, qualification, expertise & email |
| `/privacy` | Static | Website Privacy Policy |
| `/terms` | Static | Website Terms of Use |
| `/admin` | Protected | Admin CMS dashboard (Supabase `getUser()` Auth + 3m inactivity timeout) |
| `/admin/login` | Static | Admin sign-in screen (with dev-only local fallback when DB unconfigured) |
| `/robots.txt`, `/sitemap.xml` | Metadata | Generated crawler rules & sitemap |

---

## Database Schema

12 Supabase PostgreSQL tables with Row-Level Security enabled (public read `SELECT`, authenticated-only `INSERT`/`UPDATE`/`DELETE` via `auth.role() = 'authenticated'`):

| Table | Purpose | Key Columns |
|---|---|---|
| `events` | Workshops, seminars, hackathons, visits | `title`, `date`, `end_date`, `location`, `type`, `category`, `brochure_url`, `registration_url`, `gallery_images[]` |
| `team` | Student committee members | `name`, `role`, `academic_year`, `graduation_year`, `skills[]`, `achievements[]`, social links |
| `staff` | Faculty directory | `name`, `designation`, `department`, `qualification`, `expertise[]`, `email` |
| `resources` | Study materials & links | `title`, `category`, `link`, `tags[]`, `author` |
| `projects` | Capstone project showcase | `title`, `abstract`, `team[]`, `tech_stack[]`, `advisor`, `github`, `demo`, `gallery[]` |
| `nptel` | NPTEL certifications | `name`, `course`, `cert`, `score`, `year`, `is_faculty` |
| `highlights` | Department accolades | `title`, `category`, `team`, `location`, `date`, `achievement`, `gallery[]` |
| `fest_sub_events` | Fest sub-events & results | `fest_id`, `organizer`, `winner`, `runner_up`, `desc_text`, `event_gallery[]` |
| `fest_galleries` | Fest carousel photo lists | `id` (`vectors` / `kurukshetra` / `rhythms`), `gallery[]` |
| `toppers` | Academic rank holders | `sem_type` (`Odd`/`Even`), `year_batch` (`SE`/`TE`/`BE`), `rank`, `name`, `sgpa` |
| `domain_awards` | Domain excellence awards | `title`, `recipient`, `domain` |
| `home_config` | Homepage configuration | `image_events`, `image_team`, `image_resources`, `image_staff`, text defaults |

---

## Real-Time Sync Engine

`ContentProvider` uses a **multi-tier sync architecture**:

1. **Instant `localStorage` Hydration (`shaids_content_cache_v2`)** – Renders cached content immediately on return visits before network sync finishes.
2. **Supabase Realtime (`postgres_changes`)** – Subscribes to live table changes, applies immediate in-memory patches, and runs a `150ms`-debounced single-table revalidation.
3. **Cross-Tab `BroadcastChannel` + `storage` Fallback** – Syncs Admin saves and deletes across open tabs on the same browser instantly.
4. **Visible-Tab Adaptive Polling** – `15s`-throttled revalidation on `focus`/`online`/visibility restore plus a `30s` polling interval that runs only while the tab is visible.

### Ordering System
Team and faculty display order is persisted by sequentially updating `created_at` timestamps across batch upserts (drag-and-drop and Up/Down buttons in `/admin`) and sorting ascending by `created_at`.

---

## Admin Dashboard

Accessible at `/admin` (authenticated via Supabase Auth in `AdminShell` with a 3-minute inactivity auto-logout):

- **7 Management Tabs:** `Overview & Home Gallery`, `Events`, `College Fests & Sub-Events`, `Achievements & Projects`, `Student Committee`, `Faculty`, `Resources`
- **Client-Side Image Compression (`compressImageFile`):** Automatically caps raster uploads at `1600px` max dimension and converts to WebP (`0.82` quality, JPEG `0.84` fallback) before upload, never inflating files larger than the original.
- **Built-In Rectangular Box Image Cropper (`ImageCropperModal`):** Drag-and-resize selection box with 8 handles, `Free` custom aspect ratio + `1:1`, `4:3`, `16:9`, and `3:4` presets, 90° rotation, and WebP/JPEG export.
- **Automatic Storage Garbage Collection (`deleteMediaFile`):** Deletes replaced or removed `shaids-assets` files from Supabase Storage once database persistence succeeds.
- **Accessible Modal Controls (`useDialogBehavior`):** Stable focus retention across form keystrokes, Escape-to-close, Tab focus trapping, and backdrop drag protection.

---

## Component Library

### Core Components
| Component | File | Purpose |
|---|---|---|
| `Navbar` | `ui/navbar.tsx` | Frosted glass top navigation pill, skip-to-content link & mobile drawer |
| `Footer` | `ui/footer.tsx` | Brand tagline, `/admin` link, Instagram & LinkedIn social links, `/privacy`, `/terms` |
| `Hero` | `home/hero.tsx` | Hero headline & reduced-motion-aware dual SHAIDS/ACPCE logo cycle |
| `About` | `home/about.tsx` | Three department pillar cards & `/about/overview` CTA |
| `FeatureShowcase` | `home/feature-showcase.tsx` | Four alternating showcase sections backed by `home_config` |
| `EventCard` | `events/event-card.tsx` | Event summary card with sanitized registration/detail CTAs |
| `TeamCard` | `team/team-card.tsx` | Full-width `aspect-square` hero portrait card with sanitized socials & `mailto:` |
| `StaffCard` | `team/staff-card.tsx` | Full-width `aspect-square` hero faculty card with designation, dept & validated email |
| `FramedImage` | `ui/framed-image.tsx` | Full-image `object-contain` banner frame with solid black backdrop (no side clipping) |
| `ResourceCard` | `resources/resource-card.tsx` | Resource card with category icons and direct sanitized links |
| `ImageLightbox` | `ui/image-lightbox.tsx` | Full-screen gallery viewer with keyboard navigation, zoom & thumbnails |
| `ImageCropperModal` | `ui/image-cropper-modal.tsx` | Rectangular box cropper (`Free`, `1:1`, `4:3`, `16:9`, `3:4`) outputting WebP/JPEG files |
| `FestGalleryMarquee` | `ui/fest-gallery-marquee.tsx` | Continuous marquee photo strip with lightbox click support |
| `ShareModal` | `ui/share-modal.tsx` | WhatsApp, LinkedIn, X/Twitter, Instagram copy-caption & native Web Share |
| `DetailLoadingState` | `ui/detail-loading-state.tsx` | Cold-load spinner preventing false 404 flashes on direct `[id]` visits |
| `ModeToggle` | `mode-toggle.tsx` | Dark / Light theme toggle |

---

## Performance Optimizations

| Optimization | Implementation |
|---|---|
| **Client Image Compression** | Automatic `1600px` WebP/JPEG downscaling before Supabase Storage upload |
| **Smart Polling & Revalidation** | Visible-only `30s` polling, `15s` focus throttle, and `150ms` single-table Realtime refresh |
| **Zero-Flash Hydration** | `localStorage` snapshot cache + `synced` loading guard on `[id]` detail pages |
| **Code-Splitting** | Dynamic imports (`ssr: false`) for `ImageLightbox`, `ImageCropperModal`, and `ShareModal` |
| **React Compiler & Memoization** | `babel-plugin-react-compiler` + memoized `ContentContext` provider value |
| **Font & Asset Optimization** | `display: "swap"` Google Geist fonts, `avif`/`webp` `next/image` config, CDN `dns-prefetch` |

---

## Design System

### Theme: "SHAIDS Deep Space"

**Dark Mode** (default):
- Background: `oklch(0.08 0.015 280)` – Deep violet-tinted space black
- Primary: Electric purple, Secondary: Cyber blue, Accent: Neon fuchsia
- Surfaces: Frosted glassmorphism (`backdrop-blur-2xl` / `backdrop-saturate-150`) with subtle top specular highlights

**Light Mode**:
- Clean light background with subtle purple/blue radial accents and translucent white glass surfaces

---

## SEO, Security & Accessibility

- **HTTP Security Headers (`next.config.ts`):** `Content-Security-Policy` (no production `unsafe-eval`, scoped to `'self'`, Supabase, Unsplash & Vercel Insights), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **Upload & URL Sanitization:** Strict raster-only uploads (`JPG`, `PNG`, `WebP`, `GIF` <= `10 MB`; SVGs rejected via `validateUploadImageFile`), `sanitizeSafeUrl` + `buildSafeMailto` link checks, server-verified `supabase.auth.getUser()`, and `<`-escaped JSON-LD.
- **JSON-LD Schema (`EducationalOrganization`)** with ACPCE parent institution and official Instagram + LinkedIn `sameAs` links.
- **Per-Route Canonical, OpenGraph & Twitter Metadata** (`public/og-image.jpg` `1024×455` via `buildPageMetadata`, `noindex` on `/admin` & 404).
- **Dynamic `robots.txt` & `sitemap.xml`** covering all static public routes.
- **Keyboard & Dialog Accessibility:** Skip-to-content link (`#main-content`), single `<h1>` per route (`AboutBannerHeading`), Escape/Tab focus trapping (`useDialogBehavior`), `aria-current` navigation indicators, and `prefers-reduced-motion` support.

---

## Version History

| Version | Branch | Date | Highlights |
|---|---|---|---|
| **v1.0** | `v1.0` | Jul 2026 | Static frontend prototype |
| **v1.1** | `v1.1` | Jul 2026 | Multi-day events, image cropper, staff expertise, 3m inactivity timeout |
| **v1.2** | `v1.2` | Jul 2026 | About section, fest sub-events, marquees, toppers, NPTEL hub, domain awards, lightbox |
| **v1.3** | `v1.3` | Aug 2026 | Data schema expansion, UI refinements, resilient Supabase sync |
| **v1.4** | `v1.4` | Aug 2026 | Performance optimization, dead code removal, production cleanup |
| **v1.5** | `main` | Oct 2026 | Framer Motion 14 interactive hover physics, sitemap sync |
| **v1.6** | `main` | Oct 2026 | Network polling reduction, `ContentContext` memoization, per-route SEO metadata |
| **v1.7** | `main` | Nov 2026 | Next.js `16.4.6` security upgrade, Vercel Speed Insights, `AdminShell` auth guard |
| **v1.8** | `main` | Dec 2026 | Official Principal & HoD portraits/messages + Technical Secretary message; verified PEOs, PSOs & added PO 1–11; sticky Flagship Fests sidebar on `/events`; simplified `/about/achievements`; rectangular box cropper (`Free`, `1:1`, `4:3`, `16:9`, `3:4`) + full-image `FramedImage` banner framing; large `aspect-square` `/team` & `/staff` hero portraits + `max-w-6xl` detail views; `2026-27`+ committee year dropdown & upcoming state; SHAIDS `2026-27` OG image; HTTP CSP/HSTS/XFO security headers, raster `10 MB` upload guard, `getUser()` auth & hardened Supabase RLS |

---

## License & Usage Notice

© 2026 Vedant Mahamunkar & Jay Nagavkar. All rights reserved.  
Developed for **SHAIDS — Department of Artificial Intelligence & Data Science, A. C. Patil College of Engineering (ACPCE), Navi Mumbai**.

This repository serves strictly as a **production showcase and architectural reference**. Unauthorized reproduction, redistribution, cloning for deployment, or commercial replication of this codebase is not permitted.

See [Terms of Use](./TERMS_OF_USE.md) and [Privacy Policy](./PRIVACY_POLICY.md).

**Built with ❤️ by Vedant Mahamunkar & Jay Nagavkar — Department of AI & Data Science, ACPCE Navi Mumbai**
