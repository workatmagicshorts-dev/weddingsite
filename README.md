# Gathbandhan Clone — Digital Invitation Builder

A Gathbandhan-style platform for creating animated digital invitation webpages.
Built with **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase**.

**Key difference from the original:** there is **no payment**. Users sign up,
**request access**, and an **admin approves** them. Once approved, they can create,
edit, publish and share invitations.

## Features

- 🔐 Email/password auth (Supabase Auth)
- ✅ Admin-approval access gate (replaces payment)
- 🎨 1 premium template — **Royal Grace** (cinematic wedding)
- ✏️ Full invitation editor with live preview + section toggles
- 🎁 Interactive public invite page:
  - Door-reveal intro, scratch-to-reveal date, live countdown
  - Program timeline, pre-wedding events, venue + Google Maps
  - Dress code, transportation/accommodation/gifts
  - Background music toggle, EN/AR language toggle
- 💌 RSVP form + guest inbox (messaging & attendance counts)
- ⏳ Auto-privacy: invites turn private 30 days after the event
- 🛠️ Admin dashboard to approve/reject access requests

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Marketing landing page |
| `/signup`, `/login` | Auth |
| `/dashboard` | User's invitations (or access-request screen if not approved) |
| `/dashboard/[id]/edit` | Invitation editor (edit / preview / RSVP inbox) |
| `/admin` | Admin approval dashboard (admins only) |
| `/invite/[slug]` | Public published invitation |
| `/invite/demo` | Live demo invitation |

## Setup

### 1. Create a Supabase project
Go to [supabase.com](https://supabase.com), create a project, then open
**SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
This creates the `profiles`, `invitations`, and `rsvps` tables with RLS policies
and the signup trigger.

### 2. Environment variables
Copy `.env.local.example` to `.env.local` and fill in values from
**Project Settings → API**:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

> In the Supabase dashboard, you may want to disable **"Confirm email"**
> (Authentication → Providers → Email) for frictionless local testing.

### 3. Install & run
```bash
npm install
npm run dev
```
Open http://localhost:3000.

### 4. Create the first admin
Sign up once through the app, then in the Supabase SQL editor run:

```sql
update public.profiles
set role = 'admin', access_status = 'approved'
where email = 'you@example.com';
```

Now `/admin` is accessible to that account, and you can approve other users.

## How the access flow works

1. User signs up → a `profiles` row is created with `access_status = 'pending'`.
2. User lands on `/dashboard` and sees the **Request Access** screen.
3. Admin opens `/admin`, sees pending requests, clicks **Approve**.
4. The approved user can now create invitations. RLS enforces this server-side
   via the `is_approved()` check, so approval can't be bypassed from the client.

## Tech notes

- Tailwind v4 via `@tailwindcss/postcss` (`postcss.config.mjs`).
- Supabase SSR auth with cookie handling in `middleware.ts`.
- Invitation content is stored as JSONB in `invitations.data` (see
  `lib/types.ts` → `InvitationData`), so adding fields needs no migration.
- Images/music are referenced by URL in the editor. Swapping to Supabase
  Storage uploads is a drop-in enhancement.

## Adding more templates

1. Add a renderer in `components/invite/` (model it on `RoyalGraceTemplate.tsx`).
2. Register it in `lib/invitation.ts` → `TEMPLATES`.
3. Branch on `data.template` in `app/invite/[slug]/page.tsx` and the editor preview.
