// Server-only owner-authorized grant insertion. Use a dedicated issuer login;
// never reuse the runtime pool, public auth, or existing learner database.
import {verifyPrivateCaseConsent} from '../private-case-consent.mjs';
const role='gyansetu_case_issuer';
const schema='gyansetu_private_cases';
const hold=()=>({state:'HOLD'});
export async function issueVerifiedPrivateGrant({pool,evidence,signature,authorities,enabled,clock=Date.now}={}){
 if(enabled!==true||!pool?.connect||typeof clock!=='function')return hold();
 const verified=verifyPrivateCaseConsent({evidence,signature,authorities,now:clock()});
 if(!verified)return hold();
 const {grant,caseRevision}=verified;
 let client,active=false,discard=false;
 try{
  client=await pool.connect();await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');active=true;
  await client.query("SET LOCAL statement_timeout = '5000ms'");
  await client.query("SET LOCAL lock_timeout = '3000ms'");
  const {rows:[identity]}=await client.query(`SELECT current_database() AS db,
   pg_has_role(session_user,$1,'MEMBER') AS issuer,
   pg_has_role(session_user,'gyansetu_case_runtime','MEMBER') AS runtime,
   (SELECT rolsuper OR rolcreaterole OR rolcreatedb OR rolbypassrls FROM pg_roles WHERE rolname=session_user) AS elevated,
   EXISTS(SELECT 1 FROM pg_namespace n JOIN pg_roles r ON r.oid=n.nspowner WHERE n.nspname=$2 AND pg_has_role(session_user,r.rolname,'MEMBER')) AS owner`,[role,schema]);
  if(!/^gyansetu_private_cases(_[a-z0-9]+)?$/.test(identity?.db||'')||identity.issuer!==true||identity.runtime!==false||identity.elevated!==false||identity.owner!==false)throw Error('Hold');
  await client.query('SET LOCAL ROLE gyansetu_case_issuer');
  await client.query('SET LOCAL search_path = pg_catalog, gyansetu_private_cases');
  const {rows:[c]}=await client.query('SELECT sender,revision,consent_active,status FROM gyansetu_private_cases.cases WHERE ticket=$1 FOR UPDATE',[grant.ticketId]);
  const {rowCount:opted}=await client.query('SELECT 1 FROM gyansetu_private_cases.optouts WHERE sender=$1',[grant.sender]);
  const {rows:[previous]}=await client.query('SELECT version,revoked_at FROM gyansetu_private_cases.grants WHERE ticket=$1 AND sender=$2 ORDER BY version DESC LIMIT 1',[grant.ticketId,grant.sender]);
  // Never implicitly reopen a closed case, override opt-out, replace a currently
  // active grant or accept an old/concurrent case revision.
  if(!c||c.sender!==grant.sender||c.revision!==caseRevision||c.consent_active!==true||c.status==='closed'||opted!==0||(previous&&previous.revoked_at==null)||grant.grantVersion!==(previous?.version??0)+1||!verifyPrivateCaseConsent({evidence,signature,authorities,now:clock()}))throw Error('Hold');
  await client.query('INSERT INTO gyansetu_private_cases.grants(grant_id,ticket,sender,version,method,adult_verified,consent_confirmed,verified_at,consented_at,expires_at,revoked_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NULL)',[grant.grantId,grant.ticketId,grant.sender,grant.grantVersion,grant.verificationMethod,grant.adultVerified,grant.consentConfirmed,grant.verifiedAt,grant.consentedAt,grant.expiresAt]);
  await client.query('COMMIT');active=false;return {state:'ISSUED'};
 }catch{
  if(active)try{await client.query('ROLLBACK')}catch{discard=true;}
  return hold();
 }finally{if(client)client.release(discard)}
}
