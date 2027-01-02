-- Run only on the dedicated learner database as the project SQL admin.
-- No persistent rows or real identities. The expected result is the intentional
-- GS_RLS_SYNTHETIC_PASS_ROLLBACK error, followed by a separate count check.
DO $$
DECLARE a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); n integer; denied boolean:=false;
BEGIN
  INSERT INTO auth.users(id,aud,role) VALUES(a,'authenticated','authenticated'),(b,'authenticated','authenticated');
  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
  INSERT INTO public.learner_preferences(user_id,language) VALUES(a,'mr');
  PERFORM set_config('request.jwt.claim.sub',b::text,true);
  PERFORM set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
  INSERT INTO public.learner_preferences(user_id,language) VALUES(b,'en');
  SELECT count(*) INTO n FROM public.learner_preferences;
  IF n<>1 THEN RAISE EXCEPTION 'isolation: b sees % rows',n; END IF;
  UPDATE public.learner_preferences SET language='hi' WHERE user_id=a;
  GET DIAGNOSTICS n=ROW_COUNT; IF n<>0 THEN RAISE EXCEPTION 'isolation: cross-user update'; END IF;
  DELETE FROM public.learner_preferences WHERE user_id=a;
  GET DIAGNOSTICS n=ROW_COUNT; IF n<>0 THEN RAISE EXCEPTION 'isolation: cross-user delete'; END IF;
  BEGIN
    UPDATE public.learner_preferences SET user_id=a WHERE user_id=b;
  EXCEPTION WHEN insufficient_privilege THEN denied:=true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'ownership reassignment was not denied'; END IF;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
  SELECT count(*) INTO n FROM public.learner_preferences;
  IF n<>1 THEN RAISE EXCEPTION 'isolation: a sees % rows',n; END IF;
  UPDATE public.learner_preferences SET language='hi' WHERE user_id=a;
  GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'own update failed'; END IF;
  DELETE FROM public.learner_preferences WHERE user_id=a;
  GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'own erase failed'; END IF;
  EXECUTE 'RESET ROLE';
  RAISE EXCEPTION 'GS_RLS_SYNTHETIC_PASS_ROLLBACK: 2 owners isolated, cross-update/delete denied, reassignment denied, own update and erase passed. Intentional exception rolls back both synthetic accounts and profiles.';
END $$;
