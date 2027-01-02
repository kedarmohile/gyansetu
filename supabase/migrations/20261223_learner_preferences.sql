-- Additive schema; separate project, no access to WhatsApp or private tickets.
begin;
create table public.learner_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text not null default 'mr' check (language in ('mr','hi','en')),
  interests text[] not null default '{}',
  saved_paths text[] not null default '{}',
  constraint interests_valid check (cardinality(interests) <= 9 and array_position(interests,null) is null and interests <@ array['streams','careers','exams','study','farm','business','work','digital','community']::text[]),
  constraint saved_paths_valid check (cardinality(saved_paths) <= 30 and array_position(saved_paths,null) is null and saved_paths <@ array['science','commerce','arts','after10','after12','fyjc-admission','polytechnic','doctor','pilot','engineer','collector-professor','collector','professor','nurse','law','ca','scientist','architecture-design','veterinary','jee','neet','mhtcet','cuet','upsc','mpsc','ssc','defence','bank','railway','police','college','scholarship','abroad','funding','bsc-agri','soil','agritech','farming','dairy','business','startup','export','food','machinery','iti','jobs','resume','interview','english','genai','digital','adult','teacher','parent','career-change','hotel','tourism','adventure-career','merchant-navy','chef','events','cabin-crew','business-setup','tech-startup','iit','iim','phd','net','military','computer-science','civil-engineering','mechanical-engineering','electronics-engineering','ai-data-science']::text[])
);
alter table public.learner_preferences enable row level security;
revoke all on public.learner_preferences from public, anon, authenticated;
grant select, insert, update, delete on public.learner_preferences to authenticated;
create policy own_select on public.learner_preferences for select to authenticated using ((select auth.uid()) = user_id);
create policy own_insert on public.learner_preferences for insert to authenticated with check ((select auth.uid()) = user_id);
create policy own_update on public.learner_preferences for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_delete on public.learner_preferences for delete to authenticated using ((select auth.uid()) = user_id);
commit;
