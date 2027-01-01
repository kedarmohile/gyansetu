-- Add the five specialized engineering/AI pathways to the existing aggregate allowlist. No rows deleted.
alter table gyansetu_analytics.daily drop constraint daily_page_check, add constraint daily_page_check check(page in ('home','guidance','fees','opportunities','international','journeys','institutions-programmes','institutions-directory','career:science','career:commerce','career:arts','career:after10','career:after12','career:fyjc-admission','career:polytechnic','career:doctor','career:pilot','career:engineer','career:collector-professor','career:collector','career:professor','career:nurse','career:law','career:ca','career:scientist','career:architecture-design','career:veterinary','career:jee','career:neet','career:mhtcet','career:cuet','career:upsc','career:mpsc','career:ssc','career:defence','career:bank','career:railway','career:police','career:college','career:scholarship','career:abroad','career:funding','career:bsc-agri','career:soil','career:agritech','career:farming','career:dairy','career:business','career:startup','career:export','career:food','career:machinery','career:iti','career:jobs','career:resume','career:interview','career:english','career:genai','career:digital','career:adult','career:teacher','career:parent','career:career-change','career:hotel','career:tourism','career:adventure-career','career:merchant-navy','career:chef','career:events','career:cabin-crew','career:business-setup','career:tech-startup','career:iit','career:iim','career:phd','career:net','career:military','career:computer-science','career:civil-engineering','career:mechanical-engineering','career:electronics-engineering','career:ai-data-science'));
create or replace function public.gyansetu_traffic_increment_v1(p_page text,p_language text,p_source text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Kolkata')::date; accepted integer;
begin
 if p_page is null or p_page not in ('home','guidance','fees','opportunities','international','journeys','institutions-programmes','institutions-directory','career:science','career:commerce','career:arts','career:after10','career:after12','career:fyjc-admission','career:polytechnic','career:doctor','career:pilot','career:engineer','career:collector-professor','career:collector','career:professor','career:nurse','career:law','career:ca','career:scientist','career:architecture-design','career:veterinary','career:jee','career:neet','career:mhtcet','career:cuet','career:upsc','career:mpsc','career:ssc','career:defence','career:bank','career:railway','career:police','career:college','career:scholarship','career:abroad','career:funding','career:bsc-agri','career:soil','career:agritech','career:farming','career:dairy','career:business','career:startup','career:export','career:food','career:machinery','career:iti','career:jobs','career:resume','career:interview','career:english','career:genai','career:digital','career:adult','career:teacher','career:parent','career:career-change','career:hotel','career:tourism','career:adventure-career','career:merchant-navy','career:chef','career:events','career:cabin-crew','career:business-setup','career:tech-startup','career:iit','career:iim','career:phd','career:net','career:military','career:computer-science','career:civil-engineering','career:mechanical-engineering','career:electronics-engineering','career:ai-data-science')
 or p_language is null or p_language not in ('en','mr','hi','unknown')
 or p_source is null or p_source not in ('direct-or-unknown','internal','search','whatsapp','qr','other-referral','verification') then return false; end if;
 insert into gyansetu_analytics.daily_budget as b(day,hits) values(d,1)
 on conflict(day) do update set hits=b.hits+1 where b.hits<10000 returning hits into accepted;
 if accepted is null then return false; end if;
 insert into gyansetu_analytics.daily as a(day,page,language,source,views)
 values(d,p_page,p_language,p_source,1)
 on conflict(day,page,language,source) do update set views=a.views+1;
 if accepted=1 then
   delete from gyansetu_analytics.daily where day<d-89;
   delete from gyansetu_analytics.daily_budget where day<d-89;
 end if;
 return true;
end; $$;
revoke all on function public.gyansetu_traffic_increment_v1(text,text,text) from public,anon,authenticated;
grant execute on function public.gyansetu_traffic_increment_v1(text,text,text) to service_role;
