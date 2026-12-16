-- Review (shareable preview) state + payment gating for invitations.
--
-- Adds a third status, "review": a watermarked, RSVP-locked preview a customer
-- can look at before paying. Publishing to "published" is gated on paid_at.
-- Run this in the Supabase SQL editor.

-- 1. Allow the new "review" status.
alter table public.invitations
  drop constraint if exists invitations_status_check;
alter table public.invitations
  add constraint invitations_status_check
  check (status in ('draft', 'review', 'published'));

-- 2. Payment flag. Null = unpaid; a timestamp = paid at that time.
alter table public.invitations
  add column if not exists paid_at timestamptz;

-- 3. Anyone may read a published OR review invite (review renders as a locked
--    preview in the app). RSVP inserts stay restricted to published invites by
--    the existing "rsvps public insert" policy, so a preview still can't collect
--    responses.
drop policy if exists "invitations public read" on public.invitations;
create policy "invitations public read" on public.invitations
  for select using (status in ('published', 'review'));
