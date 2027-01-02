-- STAGED release gate, not auto-applied. Apply only after independently verified
-- adult intake/approval exists, before public registration. Existing analytics
-- schemas, routines and credentials are deliberately outside this change.
begin;
create table public.learner_adult_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  verified_at timestamptz not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  check (expires_at > verified_at)
);
alter table public.learner_adult_access enable row level security;
revoke all on public.learner_adult_access from public, anon, authenticated;
grant select on public.learner_adult_access to authenticated;
create policy own_adult_access_read on public.learner_adult_access
  for select to authenticated using (
    (select auth.uid()) = user_id
    and verified_at <= now() and expires_at > now() and revoked_at is null
  );
-- Restrictive policies combine with existing owner-specific permissive policies.
-- No trust in client user_metadata, self-attestation, cached JWT role or body ID.
create policy verified_adult_read on public.learner_preferences as restrictive
  for select to authenticated using (
    exists (select 1 from public.learner_adult_access a where a.user_id = (select auth.uid()))
  );
create policy verified_adult_insert on public.learner_preferences as restrictive
  for insert to authenticated with check (
    exists (select 1 from public.learner_adult_access a where a.user_id = (select auth.uid()))
  );
create policy verified_adult_update on public.learner_preferences as restrictive
  for update to authenticated using (
    exists (select 1 from public.learner_adult_access a where a.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.learner_adult_access a where a.user_id = (select auth.uid()))
  );
commit;
