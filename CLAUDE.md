# CLAUDE.md

## Project Overview

**Moving Sale** — AI-powered marketplace where sellers upload photos of items, Gemini Vision auto-identifies them, creates listings with titles/descriptions/prices, and buyers purchase via Stripe Checkout.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Backend/DB/Auth/Storage:** Supabase (PostgreSQL + Storage + Google OAuth)
- **AI:** Google Gemini 3.1 Pro Preview (`@google/generative-ai`) for item identification
- **Payments:** Stripe Checkout (hosted)
- **Package manager:** npm

## Architecture

### Database Schema (4 tables)

| Table | Purpose | Key Columns |
|---|---|---|
| `profiles` | User profiles, linked to `auth.users` via trigger | id (FK), email, full_name, avatar_url, **username** (unique slug) |
| `photos` | Uploaded room/space images | id, user_id, storage_path, public_url, ai_processed, ai_raw_response (JSONB) |
| `listings` | Individual items for sale | id, user_id, photo_id, title, description, **price_cents** (int), status (enum: draft/active/sold/excluded), image_public_url |
| `orders` | Completed purchases | id, listing_id, seller_id, buyer_email, amount_cents, stripe_checkout_session_id |

- **RLS enabled** on all tables. Active/sold listings are public; users can only modify their own data.
- **Storage bucket:** `photos` (public, path-scoped RLS: `{user_id}/*`)
- **Triggers:** auto-create profile on signup, auto-update `updated_at`
- **Migration file:** `supabase/migrations/001_initial_schema.sql` (already applied)
- Uses `gen_random_uuid()` for UUIDs (not `uuid_generate_v4()` — that doesn't work in Supabase's public schema)

### Folder Structure

```
src/
├── app/
│   ├── layout.tsx                        # Root layout (Geist fonts, Sonner toaster)
│   ├── page.tsx                          # Landing page
│   ├── (auth)/login/page.tsx             # Google OAuth sign-in
│   ├── (auth)/callback/route.ts          # OAuth code → session exchange
│   ├── (app)/layout.tsx                  # Authenticated layout (header, profile fetch, auth guard)
│   ├── (app)/dashboard/page.tsx          # Stats cards + recent listings
│   ├── (app)/upload/page.tsx             # Photo upload + AI trigger (client component)
│   ├── (app)/review/[photoId]/page.tsx   # Edit AI-identified items, publish all
│   ├── (app)/listings/page.tsx           # Manage listings with status filter
│   ├── (app)/settings/page.tsx           # Set username, copy share link
│   ├── s/[username]/page.tsx             # PUBLIC seller page (listing grid, OG tags)
│   ├── s/[username]/[listingId]/page.tsx # PUBLIC listing detail + buy button
│   ├── checkout/success/page.tsx         # Post-purchase confirmation
│   └── api/
│       ├── ai/identify/route.ts          # Gemini Vision → draft listings
│       ├── stripe/checkout/route.ts      # Create Stripe Checkout session
│       └── stripe/webhook/route.ts       # Handle checkout.session.completed
├── actions/                              # Server actions for CRUD
│   ├── auth.ts                           # signOut, getUser
│   ├── listings.ts                       # updateListing, publishListings, deleteListing, getListingsByPhoto, getUserListings
│   ├── photos.ts                         # uploadPhoto, getPhoto
│   └── profile.ts                        # updateUsername, getProfile
├── components/
│   ├── ui/                               # shadcn/ui (button, card, input, label, textarea, dialog, badge, separator, skeleton, sonner, dropdown-menu, avatar)
│   ├── layout/header.tsx                 # App nav bar with dropdown menu
│   ├── upload/photo-dropzone.tsx          # Drag-and-drop with preview + client-side resize
│   ├── listings/ (listing-card, item-review-card, listings-filter)
│   └── public/buy-button.tsx             # Stripe checkout redirect
├── lib/
│   ├── ai/client.ts                      # Gemini Vision prompt + response parsing
│   ├── stripe/client.ts                  # Lazy-initialized Stripe instance
│   ├── supabase/ (client.ts, server.ts, middleware.ts, admin.ts)
│   └── utils.ts                          # cn() from shadcn
├── types/ (database.ts, index.ts)        # TypeScript interfaces for all DB tables
└── middleware.ts                          # Auth guard + session refresh
```

### Key Patterns

- **Server Actions** for all CRUD operations; **API routes** only for external integrations (Stripe webhooks, AI)
- **Price in cents** (`price_cents` integer) to avoid floating-point issues
- **Lazy initialization** for Stripe and Gemini clients (avoids build-time errors when env vars aren't set)
- **Admin client** (`createAdminClient()` with service role key) used in webhook handler and public pages to bypass RLS
- **Username slug** (`/s/username`) for shareable seller URLs
- Client-side image resize via canvas before upload (max 2048px)

### Core Flows

1. **Auth:** Google OAuth → Supabase callback → session → middleware guards protected routes
2. **Upload → AI → Review:** Upload photo → Supabase Storage → POST `/api/ai/identify` → Gemini Vision → draft listings → `/review/[photoId]` → edit inline → "Publish All"
3. **Share → Browse → Buy:** `/s/[username]` → listing grid → detail page → "Buy Now" → Stripe Checkout → webhook marks sold + creates order

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
GEMINI_API_KEY
STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET
NEXT_PUBLIC_APP_URL
```

## Supabase Project

- **Project ref:** `cznmoosrohpfsnaiqabv`
- **CLI linked** — can run `npx supabase db push` with `SUPABASE_ACCESS_TOKEN` env var
- Migration already applied to remote DB
- Google OAuth needs to be configured in Supabase Auth settings

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build (verified passing)
- `npx supabase db push` — apply migrations (needs `SUPABASE_ACCESS_TOKEN`)

## Workflow Orchestration

### 1. Plan Node Default
- Enter plan mode for ANY non-trivial task (3+ steps or architectural decisions)
- If something goes sideways, STOP and re-plan immediately – don't keep pushing

### 2. Subagent Strategy
- Use subagents liberally to keep main context window clean
- One task per subagent for focused execution

### 3. Verification Before Done
- Never mark a task complete without proving it works
- Run `npm run build` to verify after significant changes

### 4. Autonomous Bug Fixing
- When given a bug report: just fix it
- Point at logs, errors, failing tests – then resolve them

## Core Principles

- **Simplicity First**: Make every change as simple as possible
- **No Laziness**: Find root causes. No temporary fixes
- **Minimal Impact**: Changes should only touch what's necessary
