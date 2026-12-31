CREATE OR REPLACE FUNCTION public.gyansetu_traffic_increment_v2(p_page text, p_language text, p_source text, p_unique boolean)
RETURNS boolean LANGUAGE plpgsql SET search_path TO '' AS $function$
declare d date := (now() at time zone 'Asia/Kolkata')::date; ok boolean;
begin
  ok:=public.gyansetu_traffic_increment_v1(p_page,p_language,p_source);
  if ok and p_unique then
    insert into gyansetu_analytics.unique_daily as u(day,browsers,verification_browsers) values(d,case when p_source='verification' then 0 else 1 end,case when p_source='verification' then 1 else 0 end) on conflict(day) do update set browsers=u.browsers+excluded.browsers,verification_browsers=u.verification_browsers+excluded.verification_browsers;
  end if;
  if ok then delete from gyansetu_analytics.unique_daily where day<d-89; end if;
  return ok;
end; $function$;