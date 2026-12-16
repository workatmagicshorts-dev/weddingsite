-- ============================================================================
-- Gathbandhan clone — Supabase schema
-- Run this in the Supabase SQL editor (or `supabase db reset` with migrations).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user. access_status drives the admin-approval
-- gate that replaces the original payment flow.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null,
  full_name     text,
  role          text not null default 'customer' check (role in ('customer', 'admin')),
  access_status text not null default 'pending'  check (access_status in ('pending', 'approved', 'rejected')),
  request_note  text,
  created_at    timestamptz not null default now(),
  reviewed_at   timestamptz
);

alter table public.profiles enable row level security;

-- Role check as a SECURITY DEFINER function. This bypasses RLS internally, so
-- using it inside a profiles policy does NOT cause infinite recursion (a plain
-- sub-select on profiles inside a profiles policy would).
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Users can read and update their own profile (but NOT role/access_status —
-- those are protected by the trigger below).
drop policy if exists "profiles self select" on public.profiles;
create policy "profiles self select" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles
  for update using (auth.uid() = id);

-- Admins can read every profile (for the approval queue)...
drop policy if exists "profiles admin select" on public.profiles;
create policy "profiles admin select" on public.profiles
  for select using (public.is_admin());

-- ...and update any profile (to approve/reject access requests).
drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles
  for update using (public.is_admin());

-- Prevent a normal user from escalating their own role/access_status via the
-- self-update policy. Only admins may change role/access_status.
create or replace function public.protect_profile_privileges()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role
      or new.access_status is distinct from old.access_status) then
    -- Guard only authenticated non-admin users. When auth.uid() is null the
    -- change comes from the SQL editor / server context (trusted) — allow it,
    -- so the first admin can be bootstrapped.
    if auth.uid() is not null and not public.is_admin() then
      new.role := old.role;
      new.access_status := old.access_status;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_privileges on public.profiles;
create trigger protect_profile_privileges
  before update on public.profiles
  for each row execute function public.protect_profile_privileges();

-- Auto-create a profile whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- invitations: each row is one shareable invitation webpage.
-- ---------------------------------------------------------------------------
create table if not exists public.invitations (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  slug       text not null unique,
  title      text not null default 'Untitled Invitation',
  status     text not null default 'draft' check (status in ('draft', 'review', 'published')),
  data       jsonb not null default '{}'::jsonb,
  customer_email text,  -- the customer whose (read-only) RSVP list this invite feeds
  paid_at    timestamptz,  -- set when paid; publishing is blocked until it is
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invitations_user_id_idx on public.invitations (user_id);
create index if not exists invitations_customer_email_idx on public.invitations (lower(customer_email));

alter table public.invitations enable row level security;

-- Helper: is the current user an approved (or admin) account?
create or replace function public.is_approved()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (p.access_status = 'approved' or p.role = 'admin')
  );
$$;

-- Owners manage their own invitations, but only once approved.
drop policy if exists "invitations owner select" on public.invitations;
create policy "invitations owner select" on public.invitations
  for select using (auth.uid() = user_id);

drop policy if exists "invitations owner insert" on public.invitations;
create policy "invitations owner insert" on public.invitations
  for insert with check (auth.uid() = user_id and public.is_approved());

drop policy if exists "invitations owner update" on public.invitations;
create policy "invitations owner update" on public.invitations
  for update using (auth.uid() = user_id and public.is_approved());

drop policy if exists "invitations owner delete" on public.invitations;
create policy "invitations owner delete" on public.invitations
  for delete using (auth.uid() = user_id);

-- Anyone (including anonymous visitors) can read a PUBLISHED invitation.
-- The 30-day privacy window is enforced in application code.
drop policy if exists "invitations public read" on public.invitations;
create policy "invitations public read" on public.invitations
  for select using (status in ('published', 'review'));

-- A customer may READ (not edit) invitations assigned to their email, so their
-- dashboard can show the invite and its RSVP list.
drop policy if exists "invitations customer select" on public.invitations;
create policy "invitations customer select" on public.invitations
  for select using (
    customer_email is not null
    and lower(customer_email) = lower(auth.jwt() ->> 'email')
  );

-- ---------------------------------------------------------------------------
-- rsvps: guest responses + messages (the "Guest Messaging & Inbox" feature).
-- ---------------------------------------------------------------------------
create table if not exists public.rsvps (
  id            uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_name    text not null,
  attending     boolean not null default true,
  message       text,
  created_at    timestamptz not null default now()
);

create index if not exists rsvps_invitation_id_idx on public.rsvps (invitation_id);

alter table public.rsvps enable row level security;

-- Any visitor can submit an RSVP to a published invitation.
drop policy if exists "rsvps public insert" on public.rsvps;
create policy "rsvps public insert" on public.rsvps
  for insert with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and i.status = 'published'
    )
  );

-- Only the invitation owner can read its RSVPs (the inbox).
drop policy if exists "rsvps owner select" on public.rsvps;
create policy "rsvps owner select" on public.rsvps
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and i.user_id = auth.uid()
    )
  );

-- A customer can read the RSVPs of invitations assigned to their email.
drop policy if exists "rsvps customer select" on public.rsvps;
create policy "rsvps customer select" on public.rsvps
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id
        and i.customer_email is not null
        and lower(i.customer_email) = lower(auth.jwt() ->> 'email')
    )
  );

-- ---------------------------------------------------------------------------
-- Storage: public `media` bucket for uploaded music + hero/slideshow images.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

-- Anyone can read files (bucket is public / invites are shared with guests).
drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects
  for select using (bucket_id = 'media');

-- Signed-in users can upload into the media bucket.
drop policy if exists "media authenticated insert" on storage.objects;
create policy "media authenticated insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media');

-- Users can update/delete only files under their own user-id folder
-- (upload paths are `<user-id>/<kind>/<file>`).
drop policy if exists "media owner update" on storage.objects;
create policy "media owner update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "media owner delete" on storage.objects;
create policy "media owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Every new account is a 'customer' (read-only RSVP access to invites assigned
-- to their email). Promote yourself to admin to build invites:
--   update public.profiles set role = 'admin', access_status = 'approved'
--   where email = 'you@example.com';
-- ---------------------------------------------------------------------------
