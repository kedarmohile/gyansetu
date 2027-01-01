-- Additive, service-only daily analytics. No paths or user accounts in transient dedup keys.
create table gyansetu_analytics.measurement_daily (
 day date not null, verification boolean not null,
 views bigint not null default 0, browsers bigint not null default 0,
 sessions bigint not null default 0, session_seconds bigint not null default 0,
 bot_hits bigint not null default 0, primary key(day,verification)
);
create table gyansetu_analytics.measurement_seen (
 day date not null, verification boolean not null,
 browser_key text not null check(browser_key ~ '^[0-9a-f]{64}$'),
 last_seen timestamptz not null, primary key(day,verification,browser_key)
);
create table gyansetu_analytics.measurement_dimensions (
 day date not null, verification boolean not null, kind text not null check(kind in ('device','browser','os')),
 value text not null check(value in ('mobile','desktop','tablet','unknown','chrome','safari','firefox','edge','other','android','ios','windows','macos','linux')),
 views bigint not null default 0, primary key(day,verification,kind,value)
);
alter table gyansetu_analytics.measurement_daily enable row level security;
alter table gyansetu_analytics.measurement_seen enable row level security;
alter table gyansetu_analytics.measurement_dimensions enable row level security;
revoke all on gyansetu_analytics.measurement_daily,gyansetu_analytics.measurement_seen,gyansetu_analytics.measurement_dimensions from public,anon,authenticated;
grant select,insert,update,delete on gyansetu_analytics.measurement_daily,gyansetu_analytics.measurement_seen,gyansetu_analytics.measurement_dimensions to service_role;
create function public.gyansetu_traffic_increment_v3(p_page text,p_language text,p_source text,p_unique boolean,p_browser_key text,p_device text,p_browser text,p_os text,p_bot boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare d date := (now() at time zone 'Asia/Kolkata')::date; t timestamptz := now(); prev timestamptz; fresh boolean:=false; new_session boolean:=false; seconds bigint:=0; test boolean:=p_source='verification'; accepted integer;
begin
 if p_browser_key is not null and p_browser_key !~ '^[0-9a-f]{64}$' then return false; end if;
 if p_device is null or p_device not in ('desktop','mobile','tablet','unknown') or p_browser is null or p_browser not in ('chrome','safari','firefox','edge','other','unknown') or p_os is null or p_os not in ('android','ios','windows','macos','linux','other','unknown') or p_bot is null then return false; end if;
 if p_bot and not test then
   insert into gyansetu_analytics.daily_budget as b(day,hits) values(d,1) on conflict(day) do update set hits=b.hits+1 where b.hits<10000 returning hits into accepted;
   if accepted is null then return false; end if;
   insert into gyansetu_analytics.measurement_daily as m(day,verification,bot_hits) values(d,false,1) on conflict(day,verification) do update set bot_hits=m.bot_hits+1;
 else
   if not public.gyansetu_traffic_increment_v2(p_page,p_language,p_source,p_unique) then return false; end if;
   -- Existing daily budget row is locked by the v2 call, serializing concurrent events.
   if p_browser_key is not null then
     select last_seen into prev from gyansetu_analytics.measurement_seen where day=d and verification=test and browser_key=p_browser_key;
     fresh:=not found;
     new_session:=fresh or t-prev>=interval '30 minutes';
     if not new_session then seconds:=greatest(0,extract(epoch from t-prev)::bigint); end if;
     insert into gyansetu_analytics.measurement_seen as s(day,verification,browser_key,last_seen) values(d,test,p_browser_key,t) on conflict(day,verification,browser_key) do update set last_seen=greatest(s.last_seen,excluded.last_seen);
   end if;
   insert into gyansetu_analytics.measurement_daily as m(day,verification,views,browsers,sessions,session_seconds) values(d,test,1,fresh::int,new_session::int,seconds)
     on conflict(day,verification) do update set views=m.views+1,browsers=m.browsers+excluded.browsers,sessions=m.sessions+excluded.sessions,session_seconds=m.session_seconds+excluded.session_seconds;
   insert into gyansetu_analytics.measurement_dimensions as m(day,verification,kind,value,views)
     values(d,test,'device',p_device,1),(d,test,'browser',p_browser,1),(d,test,'os',p_os,1)
     on conflict(day,verification,kind,value) do update set views=m.views+1;
 end if;
 delete from gyansetu_analytics.measurement_seen where day<d;
 delete from gyansetu_analytics.measurement_daily where day<d-89;
 delete from gyansetu_analytics.measurement_dimensions where day<d-89;
 return true;
end; $$;
revoke all on function public.gyansetu_traffic_increment_v3(text,text,text,boolean,text,text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.gyansetu_traffic_increment_v3(text,text,text,boolean,text,text,text,text,boolean) to service_role;
create function public.gyansetu_traffic_report_v3(p_days integer)
returns jsonb language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'Asia/Kolkata')::date-(least(greatest(coalesce(p_days,30),1),90)-1) as start_day)
select public.gyansetu_traffic_report_v1(p_days) || jsonb_build_object(
 'measurement',coalesce((select jsonb_agg(to_jsonb(m)-'verification' order by m.day) from gyansetu_analytics.measurement_daily m,b where not m.verification and m.day>=b.start_day),'[]'::jsonb),
 'dimensions',coalesce((select jsonb_agg(to_jsonb(x) order by x.kind,x.views desc,x.value) from (select kind,value,sum(views)::bigint as views from gyansetu_analytics.measurement_dimensions m,b where not m.verification and m.day>=b.start_day group by kind,value)x),'[]'::jsonb)
); $$;
revoke all on function public.gyansetu_traffic_report_v3(integer) from public,anon,authenticated;
grant execute on function public.gyansetu_traffic_report_v3(integer) to service_role;
