// Private server adapter only. Inject a pg-compatible pool connected to the
// dedicated database with a dedicated minimally privileged runtime login.
const role='gyansetu_case_runtime';
const schema='gyansetu_private_cases';
const allowedPatch=new Set(['state','providerId','body','deliveredAt']);
const states=new Set(['SENDING','SUPPRESSED','ACCEPTED','DELIVERED','FAILED','RECONCILE']);
const safeError=()=>new Error('Private case store unavailable');
const allowedOutbox=new Set(['eventKey','onceKey','wabaId','phoneNumberId','sender','ticketId','action','language','timestamp','expiresAt','grantId','grantVersion','caseRevision','answerVersion','body','bodyDigest','state','providerId']);
const allowedEvidence=new Set(['eventKey','answerEventKey','providerId','ticketId','sender','wabaId','phoneNumberId','caseRevision','answerVersion','confirmedAt','deliveredAt']);
const exactKeys=(value,keys)=>!!value&&typeof value==='object'&&Object.keys(value).length===keys.size&&Object.keys(value).every(k=>keys.has(k));
export function createPrivateCasePostgresStore({pool}={}){
 if(!pool?.connect)throw safeError();
 return Object.freeze({
  async transaction(fn){
   let client,started=false,active=false,discard=false;
   try{
    client=await pool.connect();
    await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
    started=true;
    await client.query("SET LOCAL statement_timeout = '5000ms'");
    await client.query("SET LOCAL lock_timeout = '3000ms'");
    const {rows:[identity]}=await client.query(`SELECT current_database() AS db,
     pg_has_role(session_user,$1,'MEMBER') AS runtime,
     pg_has_role(session_user,'gyansetu_case_issuer','MEMBER') AS issuer,
     (SELECT rolsuper OR rolcreaterole OR rolcreatedb OR rolbypassrls FROM pg_roles WHERE rolname=session_user) AS elevated,
     EXISTS(SELECT 1 FROM pg_namespace n JOIN pg_roles r ON r.oid=n.nspowner WHERE n.nspname=$2 AND pg_has_role(session_user,r.rolname,'MEMBER')) AS owner`,[role,schema]);
    if(!/^gyansetu_private_cases(_[a-z0-9]+)?$/.test(identity?.db||'')||identity.runtime!==true||identity.issuer!==false||identity.elevated!==false||identity.owner!==false)throw safeError();
    await client.query('SET LOCAL ROLE gyansetu_case_runtime');
    await client.query('SET LOCAL search_path = pg_catalog, gyansetu_private_cases');
    active=true;
    const q=async(sql,params)=>{if(!active)throw safeError();return client.query(sql,params)};
    const one=async(sql,params)=>(await q(sql,params)).rows[0]||null;
    const value=async(sql,params)=>(await one(sql,params))?.value??null;
    const tx=Object.freeze({
     isOptedOut:async sender=>!!await one('SELECT 1 FROM gyansetu_private_cases.optouts WHERE sender=$1',[sender]),
     findGrants:async(sender,ticket)=>(await q(`SELECT grant_id AS "grantId", ticket AS "ticketId",sender,version AS "grantVersion",method AS "verificationMethod",adult_verified AS "adultVerified",consent_confirmed AS "consentConfirmed",verified_at::float8 AS "verifiedAt",consented_at::float8 AS "consentedAt",expires_at::float8 AS "expiresAt",revoked_at::float8 AS "revokedAt" FROM gyansetu_private_cases.grants WHERE sender=$1 AND ticket=$2 AND revoked_at IS NULL`,[sender,ticket])).rows,
     getCase:async ticket=>one('SELECT ticket AS "ticketId",sender,revision,consent_active AS "consentActive",status,answer FROM gyansetu_private_cases.cases WHERE ticket=$1',[ticket]),
     getOutbox:async event=>value('SELECT value FROM gyansetu_private_cases.outbox WHERE event=$1',[event]),
     getByOnceKey:async key=>value('SELECT value FROM gyansetu_private_cases.outbox WHERE once_key=$1',[key]),
     insertOutbox:async row=>{
      if(!exactKeys(row,allowedOutbox)||row.state!=='READY NOT SENT'||row.providerId!==null)throw safeError();
      await q('INSERT INTO gyansetu_private_cases.outbox(event,once_key,provider,value) VALUES($1,$2,$3,$4::jsonb)',[row.eventKey,row.onceKey,row.providerId,JSON.stringify(row)]);
     },
     updateOutbox:async(event,patch)=>{
      if(!patch||Object.keys(patch).some(k=>!allowedPatch.has(k))||!states.has(patch.state))throw safeError();
      const old=await value('SELECT value FROM gyansetu_private_cases.outbox WHERE event=$1 FOR UPDATE',[event]);
      if(!old)throw safeError();
      const transition={ 'READY NOT SENT':['SENDING','SUPPRESSED'], SENDING:['ACCEPTED','FAILED','RECONCILE'], ACCEPTED:['DELIVERED','FAILED'] };
      if(!transition[old.state]?.includes(patch.state))throw safeError();
      const row={...old,...patch};
      const changed=await q('UPDATE gyansetu_private_cases.outbox SET provider=$2,value=$3::jsonb WHERE event=$1',[event,row.providerId,JSON.stringify(row)]);
      if(changed.rowCount!==1)throw safeError();
     },
     findByProvider:async id=>(await q('SELECT value FROM gyansetu_private_cases.outbox WHERE provider=$1',[id])).rows.map(r=>r.value),
     getResolution:async event=>value('SELECT value FROM gyansetu_private_cases.confirmations WHERE event=$1',[event]),
     closeCase:async(ticket,revision,evidence)=>{
      if(!exactKeys(evidence,allowedEvidence)||evidence.ticketId!==ticket||evidence.caseRevision!==revision)throw safeError();
      const updated=await q("UPDATE gyansetu_private_cases.cases SET status='closed',revision=revision+1 WHERE ticket=$1 AND revision=$2 AND sender=$3 AND consent_active AND status <> 'closed'",[ticket,revision,evidence.sender]);
      if(updated.rowCount!==1)return false;
      await q('INSERT INTO gyansetu_private_cases.confirmations(event,ticket,revision,value) VALUES($1,$2,$3,$4::jsonb)',[evidence.eventKey,ticket,revision,JSON.stringify(evidence)]);
      return true;
     }
    });
    const result=await fn(tx); active=false;
    await client.query('COMMIT');started=false;
    return result;
   }catch{
    active=false;
    if(started)try{await client.query('ROLLBACK')}catch{discard=true;}
    // pg errors may contain private field values. Never propagate their message.
    throw safeError();
   }finally{if(client)client.release(discard);}
  }
 });
}
