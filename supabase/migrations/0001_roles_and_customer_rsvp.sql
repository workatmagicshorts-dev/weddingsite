-- ============================================================================
-- Migration: role = customer|admin (default customer) + customer RSVP access
-- Run this in the Supabase SQL editor on an existing database.
-- (schema.sql has been updated to match for fresh setups.)
-- ============================================================================

-- 1) profiles.role: 'user' -> 'customer', new default 'customer', keep 'admin'.
alter table public.profiles drop constraint if exists profiles_role_check;
update public.profiles set role = 'customer' where role = 'user';
alter table public.profiles alter column role set default 'customer';
alter table public.profiles
  add constraint profiles_role_check check (role in ('customer', 'admin'));

-- 2) invitations.customer_email: the customer this invite's RSVPs belong to.
alter table public.invitations add column if not exists customer_email text;
create index if not exists invitations_customer_email_idx
  on public.invitations (lower(customer_email));

-- 3) A customer may READ (not edit) invitations assigned to their email, so
--    their dashboard can show the invite and its RSVP list.
drop policy if exists "invitations customer select" on public.invitations;
create policy "invitations customer select" on public.invitations
  for select using (
    customer_email is not null
    and lower(customer_email) = lower(auth.jwt() ->> 'email')
  );

-- 4) A customer may READ the RSVPs of invitations assigned to their email.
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

-- ----------------------------------------------------------------------------
-- After running: mark your own account as admin so you can build invites.
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- Everyone else stays 'customer' (read-only RSVP access to assigned invites).
-- ----------------------------------------------------------------------------
