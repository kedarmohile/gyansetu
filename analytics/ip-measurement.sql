create table gyansetu_analytics.ip_daily(day date not null,verification boolean not null,ips bigint not null default 0,combined bigint not null default 0,hits bigint not null default 0,primary key(day,verification));
create table gyansetu_analytics.ip_seen(day date not null,verification boolean not null,kind text not null check(kind in ('ip','combined')),digest text not null check(digest ~ '^[a-f0-9]{64}$'),primary key(day,verification,kind,digest));
create table gyansetu_analytics.ip_geo_daily(day date not null,verification boolean not null,country text not null,region text not null,city text not null,ips bigint not null default 0,primary key(day,verification,country,region,city));
alter table gyansetu_analytics.ip_daily enable row level security;
alter table gyansetu_analytics.ip_seen enable row level security;
alter table gyansetu_analytics.ip_geo_daily enable row level security;
revoke all on gyansetu_analytics.ip_daily,gyansetu_analytics.ip_seen,gyansetu_analytics.ip_geo_daily from public,anon,authenticated;
grant select,insert,update,delete on gyansetu_analytics.ip_daily,gyansetu_analytics.ip_seen,gyansetu_analytics.ip_geo_daily to service_role;
create function public.gyansetu_traffic_ip_increment_v1(p_day date,p_ip text,p_combined text,p_country text,p_region text,p_city text,p_verification boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare d date:=(now() at time zone 'Asia/Kolkata')::date; a integer; b integer; n bigint;
begin
 if p_day is distinct from d or p_ip is null or p_ip !~ '^[a-f0-9]{64}$' or p_combined is null or p_combined !~ '^[a-f0-9]{64}$' or p_country is null or p_country !~ '^[A-Z]{2}$' or p_region is null or length(p_region)>80 or p_city is null or length(p_city)>80 or p_verification is null then return false; end if;
 insert into gyansetu_analytics.ip_daily as m(day,verification,hits) values(d,p_verification,1) on conflict(day,verification) do update set hits=m.hits+1 where m.hits<10000 returning hits into n;
 if n is null then return false; end if;
 insert into gyansetu_analytics.ip_seen values(d,p_verification,'ip',p_ip) on conflict do nothing; get diagnostics a=row_count;
 insert into gyansetu_analytics.ip_seen values(d,p_verification,'combined',p_combined) on conflict do nothing; get diagnostics b=row_count;
 update gyansetu_analytics.ip_daily set ips=ips+a,combined=combined+b where day=d and verification=p_verification;
 if a=1 then insert into gyansetu_analytics.ip_geo_daily as g values(d,p_verification,p_country,p_region,p_city,1) on conflict(day,verification,country,region,city) do update set ips=g.ips+1; end if;
 delete from gyansetu_analytics.ip_seen where day<d;
 delete from gyansetu_analytics.ip_daily where day<d-89;
 delete from gyansetu_analytics.ip_geo_daily where day<d-89;
 return true;
end; $$;
revoke all on function public.gyansetu_traffic_ip_increment_v1(date,text,text,text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.gyansetu_traffic_ip_increment_v1(date,text,text,text,text,text,boolean) to service_role;
create function public.gyansetu_traffic_ip_report_v1(p_days integer)
returns jsonb language sql stable security invoker set search_path='' as $$
with b as (select (now() at time zone 'Asia/Kolkata')::date-(least(greatest(coalesce(p_days,30),1),90)-1) as start_day),
g as (select country,region,city,ips from gyansetu_analytics.ip_geo_daily,b where not verification and day>=b.start_day),
geo as (select 'country' as kind,country as value,sum(ips) as views from g where country<>'ZZ' group by country having sum(ips)>=5 union all select 'region',country||' / '||region,sum(ips) from g where country<>'ZZ' and region<>'unknown' group by country,region having sum(ips)>=5 union all select 'city',country||' / '||region||' / '||city,sum(ips) from g where country<>'ZZ' and city<>'unknown' group by country,region,city having sum(ips)>=5)
select jsonb_build_object('ipMeasurement',coalesce((select jsonb_agg(to_jsonb(m)-'verification' order by m.day) from gyansetu_analytics.ip_daily m,b where not m.verification and m.day>=b.start_day),'[]'::jsonb),'geography',coalesce((select jsonb_agg(to_jsonb(x) order by x.kind,x.views desc,x.value) from geo x),'[]'::jsonb)); $$;
revoke all on function public.gyansetu_traffic_ip_report_v1(integer) from public,anon,authenticated;
grant execute on function public.gyansetu_traffic_ip_report_v1(integer) to service_role;
