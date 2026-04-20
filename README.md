# AIT Tasks — Productivity SaaS starter

A production-ready SaaS starter kit:

- ⚡️ **Next.js 14** App Router + TypeScript + Tailwind + shadcn/ui
- 🔐 **Supabase** auth (email/password + Google OAuth) with middleware-protected routes
- 🏢 **Multi-tenant Postgres** — workspaces, members, roles, Row Level Security
- 💳 **Stripe billing** — Checkout, Customer Portal, webhook-driven plan state
- ✅ **Core feature included**: a real task manager (projects, tasks, statuses, priorities, due dates, filters)
- 🚀 **One-click deploy to Vercel**

## Stack

| Layer    | Choice                                                                 |
| -------- | ---------------------------------------------------------------------- |
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS, shadcn/ui             |
| Auth     | Supabase Auth (`@supabase/ssr`) — session refreshed in middleware       |
| DB       | Supabase Postgres with Row Level Security on every table                |
| Billing  | Stripe (subscriptions, Customer Portal, webhooks)                       |
| Deploy   | Vercel (frontend + API routes) and Supabase (DB)                        |

## Quick start

```bash
git clone <this-repo>
cd ait-saas-starter
pnpm install
cp .env.example .env.local
pnpm dev
```

You'll need:

1. A **Supabase** project — <https://supabase.com/dashboard>
2. A **Stripe** account (test mode is fine) — <https://dashboard.stripe.com>

### 1. Configure Supabase

1. Create a new Supabase project.
2. Open **SQL Editor → New query**, paste in `supabase/schema.sql` and run it. This creates:
   - `profiles`, `workspaces`, `workspace_members`, `projects`, `tasks` tables
   - Row Level Security policies so a user can only see data in workspaces they belong to
   - An `auth.users` trigger that auto-creates a workspace + membership on signup
3. From **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server only — never expose to the browser)
4. (Optional) Enable Google OAuth under **Authentication → Providers** so the "Continue with Google" button works.

### 2. Configure Stripe

1. In the Stripe dashboard, create a **Product** called "Pro" with a recurring $12/mo **Price**. Copy the Price ID.
2. Set the env vars:
   ```env
   STRIPE_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY=price_...
   ```
3. For local webhook testing, run the Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copy the signing secret printed to the terminal into `STRIPE_WEBHOOK_SECRET`.

### 3. Run it

```bash
pnpm dev
```

Visit <http://localhost:3000> — sign up, you'll land on your new workspace's dashboard.

## Project layout

```
src/
  app/
    (auth)/                  # login + signup (public)
    (marketing)/             # privacy, terms
    api/
      billing/checkout       # POST → creates a Stripe Checkout session
      billing/portal         # POST → opens the Stripe Customer Portal
      webhooks/stripe        # POST → updates workspace plan from Stripe events
    auth/callback            # OAuth/email confirmation code exchange
    auth/signout             # POST → logs the user out
    dashboard/               # authenticated app (overview, tasks, projects)
    settings/                # profile / workspace / billing
    pricing/                 # public pricing page
    page.tsx                 # marketing landing page
  components/
    ui/                      # shadcn/ui primitives (button, card, dialog, ...)
    marketing/               # landing + pricing + header/footer
    dashboard/               # sidebar + topbar
    tasks/                   # task list, row, dialog
    projects/                # project grid + create dialog
    settings/                # profile/workspace/billing forms
  lib/
    supabase/                # server + browser + middleware Supabase clients
    stripe.ts                # Stripe client + plan catalogue (PLANS)
    workspace.ts             # getCurrentUserWorkspace helper
    utils.ts                 # cn(), formatCurrency(), getBaseUrl()
  middleware.ts              # refreshes Supabase session + gates /dashboard + /settings
supabase/
  schema.sql                 # full Postgres schema + RLS policies + triggers
```

## Scripts

```bash
pnpm dev          # start dev server
pnpm build        # production build
pnpm start        # start production server
pnpm lint         # next lint
pnpm typecheck    # tsc --noEmit
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, import the repo and add every env var from `.env.example`.
3. Deploy.
4. Go to Stripe → **Developers → Webhooks**, add an endpoint at
   `https://<your-vercel-domain>/api/webhooks/stripe` listening for:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   Copy the signing secret into `STRIPE_WEBHOOK_SECRET` on Vercel and redeploy.

## Extending this starter

- **Swap the core feature**: the task manager lives under `src/app/dashboard/tasks/` + `src/components/tasks/`. Delete those and drop in your own feature — the auth, workspaces, RLS and billing keep working.
- **Add team invites**: `workspace_members` already supports roles. Build a `/settings/members` page that calls `supabase.auth.admin.inviteUserByEmail` via a server action.
- **Add more plans**: extend `PLANS` in `src/lib/stripe.ts`, add new `NEXT_PUBLIC_STRIPE_PRICE_*` env vars, and surface them in `PricingTable`.

## License

MIT.
