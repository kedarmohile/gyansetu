-- Install ONCE in a new isolated database, never on the existing live ledger.
-- No login credentials or membership grants are provisioned here.
BEGIN;
DO $$
BEGIN
  IF current_database() !~ '^gyansetu_private_cases(_[a-z0-9]+)?$' THEN
    RAISE EXCEPTION 'Dedicated private-case database required';
  END IF;
END $$;
CREATE ROLE gyansetu_case_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE gyansetu_case_issuer NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE SCHEMA gyansetu_private_cases;
REVOKE ALL ON SCHEMA gyansetu_private_cases FROM PUBLIC;
SET LOCAL search_path = gyansetu_private_cases, pg_catalog;

CREATE TABLE cases (
  ticket text PRIMARY KEY CHECK (ticket ~ '^GS-[A-Z0-9-]{4,64}$'),
  sender text NOT NULL CHECK (sender ~ '^[0-9]{8,15}$'),
  revision integer NOT NULL CHECK (revision > 0),
  consent_active boolean NOT NULL DEFAULT false,
  status text NOT NULL CHECK(status IN ('received','review','waiting','resolved','closed')),
  answer jsonb,
  UNIQUE(ticket,sender)
);
CREATE TABLE grants (
  grant_id text PRIMARY KEY CHECK (grant_id ~ '^[a-f0-9]{64}$'),
  ticket text NOT NULL,
  sender text NOT NULL,
  version integer NOT NULL CHECK(version > 0),
  method text NOT NULL CHECK(method IN ('OWNER_VERIFIED_ADULT','VERIFIED_ACCOUNT_BINDING')),
  adult_verified boolean NOT NULL CHECK(adult_verified),
  consent_confirmed boolean NOT NULL CHECK(consent_confirmed),
  verified_at bigint NOT NULL CHECK(verified_at >= 0),
  consented_at bigint NOT NULL CHECK(consented_at >= 0),
  expires_at bigint NOT NULL CHECK(expires_at > verified_at AND expires_at <= verified_at+86400000),
  revoked_at bigint CHECK(revoked_at IS NULL OR revoked_at >= verified_at),
  FOREIGN KEY(ticket,sender) REFERENCES cases(ticket,sender),
  UNIQUE(ticket,sender,version)
);
CREATE UNIQUE INDEX one_active_grant ON grants(ticket,sender) WHERE revoked_at IS NULL;
CREATE TABLE optouts (
  sender text PRIMARY KEY CHECK(sender ~ '^[0-9]{8,15}$')
);
CREATE TABLE outbox (
  event text PRIMARY KEY CHECK(event ~ '^[a-f0-9]{64}$'),
  once_key text NOT NULL UNIQUE CHECK(once_key ~ '^[a-f0-9]{64}$'),
  provider text UNIQUE CHECK(provider IS NULL OR provider ~ '^wamid\.[A-Za-z0-9_+=/.-]{1,250}$'),
  value jsonb NOT NULL CHECK(jsonb_typeof(value)='object'),
  CHECK((value->>'eventKey') IS NOT DISTINCT FROM event),
  CHECK((value->>'onceKey') IS NOT DISTINCT FROM once_key),
  CHECK((value->>'providerId') IS NOT DISTINCT FROM provider),
  CHECK(value ? 'body' AND length(value->>'body') <= 1000),
  CHECK(value ? 'state' AND value->>'state' IN ('READY NOT SENT','SENDING','SUPPRESSED','ACCEPTED','DELIVERED','FAILED','RECONCILE')),
  CHECK(value->>'state' IN ('READY NOT SENT','SENDING') OR value->>'body' = '')
);
CREATE TABLE confirmations (
  event text PRIMARY KEY CHECK(event ~ '^[a-f0-9]{64}$'),
  ticket text NOT NULL REFERENCES cases(ticket),
  revision integer NOT NULL CHECK(revision > 0),
  value jsonb NOT NULL CHECK(jsonb_typeof(value)='object'),
  CHECK((value->>'eventKey') IS NOT DISTINCT FROM event),
  CHECK((value->>'ticketId') IS NOT DISTINCT FROM ticket),
  UNIQUE(ticket,revision)
);

REVOKE ALL ON ALL TABLES IN SCHEMA gyansetu_private_cases FROM PUBLIC;
GRANT USAGE ON SCHEMA gyansetu_private_cases TO gyansetu_case_runtime, gyansetu_case_issuer;
GRANT SELECT ON cases,grants,optouts,outbox,confirmations TO gyansetu_case_runtime;
GRANT INSERT ON outbox,confirmations TO gyansetu_case_runtime;
GRANT UPDATE(provider,value) ON outbox TO gyansetu_case_runtime;
GRANT UPDATE(status,revision) ON cases TO gyansetu_case_runtime;
GRANT SELECT,INSERT,UPDATE ON cases,grants TO gyansetu_case_issuer;
GRANT INSERT,SELECT ON optouts TO gyansetu_case_issuer;
COMMIT;
