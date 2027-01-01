// Server-only contract for a future private receipt/answer worker. Do not expose to
// browser input or connect to live messaging until a durable owner-bound adapter,
// grant issuance, consent, and exclusive dispatch are independently verified.
import {createHash} from 'node:crypto';
import {normalizePhone} from './routing.mjs';
const DAY=86400000;
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const id=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const caseId=v=>typeof v==='string'&&/^GS-[A-Z0-9-]{4,64}$/.test(v);
const accountId=v=>typeof v==='string'&&/^\d{8,25}$/.test(v);
const providerId=v=>typeof v==='string'&&/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(v);
const actions=new Set(['receipt','status','answer']);
const methods=new Set(['OWNER_VERIFIED_ADULT','VERIFIED_ACCOUNT_BINDING']);
const lang=v=>['mr','hi','en'].includes(v)?v:'mr';
const hold=()=>({state:'HOLD'});
const hash=v=>createHash('sha256').update(v).digest('hex');
const copy={
 mr:{receipt:'तुमचा प्रश्न नोंदवला आहे.',answer:'तुमच्या प्रश्नाचे मार्गदर्शन:',status:{received:'प्रश्न प्राप्त झाला आहे.',review:'प्रश्न तपासला जात आहे.',waiting:'अधिक माहितीची प्रतीक्षा आहे.',resolved:'प्रश्न निकाली काढला आहे.',closed:'नोंद बंद आहे.'}},
 hi:{receipt:'आपका प्रश्न दर्ज हो गया है।',answer:'आपके प्रश्न के लिए मार्गदर्शन:',status:{received:'प्रश्न प्राप्त हुआ है।',review:'प्रश्न की समीक्षा हो रही है।',waiting:'अधिक जानकारी की प्रतीक्षा है।',resolved:'प्रश्न हल हो गया है।',closed:'अनुरोध बंद है।'}},
 en:{receipt:'Your question has been registered.',answer:'Guidance for your question:',status:{received:'Request received.',review:'Under review.',waiting:'Waiting for more information.',resolved:'Resolved.',closed:'Closed.'}}
};
function validRequest(req,config,now,allowedActions=actions){
 // Caller MUST derive event key/account/sender/time from the verified Meta event,
 // never from the user message or form. A ticket ID in user text is not a grant.
 return !!req&&config?.privateCaseEnabled===true&&id(req.eventKey)&&accountId(req.wabaId)&&accountId(req.phoneNumberId)&&req.wabaId===config.wabaId&&req.phoneNumberId===config.phoneNumberId&&caseId(req.ticketId)&&normalizePhone(req.sender)===req.sender&&!!req.sender&&allowedActions.has(req.action)&&integer(req.timestamp)&&req.timestamp<=now&&req.timestamp+DAY>now;
}
function validGrant(g,req,now){
 return !!g&&id(g.grantId)&&g.ticketId===req.ticketId&&g.sender===req.sender&&integer(g.grantVersion)&&g.grantVersion>0&&methods.has(g.verificationMethod)&&g.adultVerified===true&&g.consentConfirmed===true&&g.revokedAt==null&&integer(g.verifiedAt)&&g.verifiedAt<=now&&integer(g.consentedAt)&&g.consentedAt<=now&&integer(g.expiresAt)&&g.expiresAt>now&&g.expiresAt<=g.verifiedAt+DAY;
}
function validCase(c,req){
 return !!c&&c.ticketId===req.ticketId&&c.sender===req.sender&&integer(c.revision)&&c.revision>0&&c.consentActive===true;
}
function approvedAnswer(c,now){
 const a=c.answer;
 // This is a final owner-reviewed or authoritative generated response, not the raw
 // intake, private notes or an automatically accepted AI draft. Reject common secrets
 // and sheet formula prefixes as an additional guard, not a promise of full redaction.
 if(!a||a.ownerApproved!==true||a.caseRevision!==c.revision||a.ticketId!==c.ticketId||!integer(a.version)||a.version<1||!integer(a.approvedAt)||a.approvedAt>now||typeof a.text!=='string'||!a.text.trim()||a.text.length>850||/^[\s]*[=+@-]/.test(a.text)||/\b(password|otp|api[_ -]?key|bearer|aadhaar|aadhar)\b\s*[:=]?\s*\S+/iu.test(a.text))return null;
 return a;
}
function render(c,action,language,now){
 const t=copy[lang(language)];
 if(action==='receipt')return {body:c.ticketId+'\n'+t.receipt,version:0};
 if(action==='status'){
  const status=Object.hasOwn(t.status,c.status)?t.status[c.status]:null;
  return status?{body:c.ticketId+'\n'+status,version:c.revision}:null;
 }
 const a=approvedAnswer(c,now);
 return a?{body:c.ticketId+'\n'+t.answer+'\n'+a.text.trim(),version:a.version}:null;
}
async function authorize(tx,req,now){
 if(await tx.isOptedOut(req.sender))return null;
 const grants=await tx.findGrants(req.sender,req.ticketId);
 // Ambiguous, duplicate or stale grants fail closed. This must be the owner-only
 // independently verified source. No case read is performed before grant checks.
 if(!Array.isArray(grants)||grants.length!==1||!validGrant(grants[0],req,now))return null;
 const c=await tx.getCase(req.ticketId);
 return validCase(c,req)?{grant:grants[0],case:c}:null;
}
function onceKey(req,version){
 // Receipt sent once per ticket; an answer only once for the approved revision.
 // Status is explicitly user-initiated and deduplicated by its signed event.
 return hash(req.ticketId+'\n'+req.sender+'\n'+req.action+'\n'+(req.action==='status'?req.eventKey:version));
}
// Durable adapter contract:
// transaction(fn) is serializable and atomic, with unique eventKey and onceKey
// indexes; insertOutbox/updateOutbox never expose records to public storage.
// Reads are authoritative inside the same transaction. No network call inside it.
export async function queuePrivateCaseReply({store,request,config,now=Date.now()}){
 if(!store?.transaction||!validRequest(request,config,now))return hold();
 return store.transaction(async tx=>{
  if(await tx.getOutbox(request.eventKey)||(typeof tx.getResolution==='function'&&await tx.getResolution(request.eventKey)))return {state:'DUPLICATE'};
  const auth=await authorize(tx,request,now);if(!auth)return hold();
  const rendered=render(auth.case,request.action,request.language,now);
  if(!rendered||rendered.body.length>1000)return hold();
  const once=onceKey(request,rendered.version);
  if(await tx.getByOnceKey(once))return {state:'DUPLICATE'};
  // Store exact approved payload only, never raw inbound question, form answers,
  // owner review notes, authentication evidence or account credentials.
  await tx.insertOutbox({eventKey:request.eventKey,onceKey:once,wabaId:request.wabaId,phoneNumberId:request.phoneNumberId,sender:request.sender,ticketId:request.ticketId,action:request.action,language:lang(request.language),timestamp:request.timestamp,expiresAt:request.timestamp+DAY,grantId:auth.grant.grantId,grantVersion:auth.grant.grantVersion,caseRevision:auth.case.revision,answerVersion:rendered.version,body:rendered.body,bodyDigest:hash(rendered.body),state:'READY NOT SENT',providerId:null});
  return {state:'READY NOT SENT'};
 });
}
export async function claimPrivateCaseReply({store,eventKey,config,now=Date.now()}){
 if(!store?.transaction||!id(eventKey)||config?.privateCaseEnabled!==true)return hold();
 return store.transaction(async tx=>{
  const row=await tx.getOutbox(eventKey);
  if(!row||row.state!=='READY NOT SENT')return hold();
  const auth=validRequest(row,config,now)&&await authorize(tx,row,now);
  const rendered=auth&&render(auth.case,row.action,row.language,now);
  if(!auth||!rendered||row.grantId!==auth.grant.grantId||row.grantVersion!==auth.grant.grantVersion||row.caseRevision!==auth.case.revision||row.answerVersion!==rendered.version||row.body!==rendered.body||row.bodyDigest!==hash(rendered.body)||row.expiresAt!==row.timestamp+DAY||row.expiresAt<=now){
   await tx.updateOutbox(eventKey,{state:'SUPPRESSED',body:''});
   return hold();
  }
  await tx.updateOutbox(eventKey,{state:'SENDING'});
  // This claim is consumed by an authorized private transport, not returned to
  // a public API. Exact sender and account are transport preflight requirements.
  return {state:'CLAIMED',eventKey,sender:row.sender,body:row.body,expiresAt:row.expiresAt,wabaId:row.wabaId,phoneNumberId:row.phoneNumberId};
 });
}
export async function completePrivateCaseReply({store,eventKey,outcome,providerMessageId=null}){
 if(!store?.transaction||!id(eventKey))return hold();
 return store.transaction(async tx=>{
  const row=await tx.getOutbox(eventKey);if(!row||row.state!=='SENDING')return hold();
  const accepted=outcome==='accepted'&&providerId(providerMessageId);
  // No automatic resend for unknown, timeout or ambiguous provider acceptance.
  const state=accepted?'ACCEPTED':outcome==='rejected'?'FAILED':'RECONCILE';
  await tx.updateOutbox(eventKey,{state,providerId:accepted?providerMessageId:null,body:''});
  return {state};
 });
}
// Provider statuses must come from the verified callback for the same configured
// WABA and number. ACCEPTED is not evidence of delivery.
export async function recordPrivateDelivery({store,wabaId,phoneNumberId,providerMessageId,status,config,now=Date.now()}){
 if(!store?.transaction||config?.privateCaseEnabled!==true||wabaId!==config.wabaId||phoneNumberId!==config.phoneNumberId||!providerId(providerMessageId)||!['delivered','read','failed'].includes(status)||!integer(now))return hold();
 return store.transaction(async tx=>{
  const rows=await tx.findByProvider(providerMessageId);
  if(!Array.isArray(rows)||rows.length!==1)return hold();
  const row=rows[0];if(row.wabaId!==wabaId||row.phoneNumberId!==phoneNumberId||!['ACCEPTED','DELIVERED'].includes(row.state))return hold();
  if(row.state==='DELIVERED')return {state:'DELIVERED'};
  const state=status==='failed'?'FAILED':'DELIVERED';if(state==='DELIVERED'&&now<row.timestamp)return hold();await tx.updateOutbox(row.eventKey,state==='DELIVERED'?{state,deliveredAt:now}:{state});return {state};
 });
}

// Closure is a separate, authenticated learner-confirmation event, not a delivery
// callback or an owner's draft. The verified adapter must derive explicit confirmation
// and the answer event reference from trusted conversation context, not user-supplied IDs.
export async function confirmPrivateResolution({store,request,config,now=Date.now()}){
 const allowed=new Set(['confirm-resolution']);
 if(!store?.transaction||!validRequest(request,config,now,allowed)||
  request.confirmedResolution!==true||!id(request.answerEventKey)||request.answerEventKey===request.eventKey)return hold();
 return store.transaction(async tx=>{
  // Older adapters without the atomic closure contract fail closed.
  if(typeof tx.getResolution!=='function'||typeof tx.closeCase!=='function')return hold();
  const auth=await authorize(tx,request,now);if(!auth)return hold();
  const previous=await tx.getResolution(request.eventKey);
  if(previous)return previous.ticketId===request.ticketId&&previous.sender===request.sender&&previous.answerEventKey===request.answerEventKey&&previous.wabaId===request.wabaId&&previous.phoneNumberId===request.phoneNumberId?{state:'DUPLICATE'}:hold();
  if(await tx.getOutbox(request.eventKey)||!['received','review','waiting','resolved'].includes(auth.case.status))return hold();
  const answer=approvedAnswer(auth.case,now),row=await tx.getOutbox(request.answerEventKey);
  // Require the actual delivered answer for precisely this current revision. A receipt,
  // an answer marked ACCEPTED, a different sender/account, or stale approval cannot close.
  if(!answer||!row||row.action!=='answer'||row.state!=='DELIVERED'||row.ticketId!==request.ticketId||
   row.sender!==request.sender||row.wabaId!==request.wabaId||row.phoneNumberId!==request.phoneNumberId||
   row.caseRevision!==auth.case.revision||row.answerVersion!==answer.version||!providerId(row.providerId)||
   !integer(row.deliveredAt)||row.deliveredAt<row.timestamp||row.deliveredAt>=request.timestamp||
   row.bodyDigest!==hash(render(auth.case,'answer',row.language,now).body))return hold();
  // The durable adapter must atomically insert the unique confirmation event and update
  // the exact expected case revision; no external messages or network calls in this transaction.
  const evidence={eventKey:request.eventKey,answerEventKey:row.eventKey,providerId:row.providerId,
   ticketId:request.ticketId,sender:request.sender,wabaId:request.wabaId,phoneNumberId:request.phoneNumberId,
   caseRevision:auth.case.revision,answerVersion:answer.version,confirmedAt:request.timestamp,deliveredAt:row.deliveredAt};
  const closed=await tx.closeCase(request.ticketId,auth.case.revision,evidence);
  return closed===true?{state:'CLOSED'}:hold();
 });
}
