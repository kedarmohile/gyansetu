import test from 'node:test';
import assert from 'node:assert/strict';
import {queuePrivateCaseReply,claimPrivateCaseReply,completePrivateCaseReply,recordPrivateDelivery,confirmPrivateResolution} from './private-case-workflow.mjs';
const now=1797909000000,sender='12025550123',other='12025550124';
const config={privateCaseEnabled:true,wabaId:'10000002',phoneNumberId:'10000001'};
const grant={grantId:'a'.repeat(64),ticketId:'GS-FIXTURE',sender,grantVersion:1,verificationMethod:'OWNER_VERIFIED_ADULT',adultVerified:true,consentConfirmed:true,verifiedAt:now-1000,consentedAt:now-1000,expiresAt:now+3600000,revokedAt:null};
const c={ticketId:grant.ticketId,sender,revision:1,consentActive:true,status:'review',rawIntake:'NEVER INCLUDE ORIGINAL',answer:{ticketId:grant.ticketId,caseRevision:1,version:1,approvedAt:now-500,ownerApproved:true,text:'Review the course requirements on the official college page.'}};
const req={eventKey:'b'.repeat(64),ticketId:grant.ticketId,sender,action:'receipt',language:'en',timestamp:now,wabaId:config.wabaId,phoneNumberId:config.phoneNumberId};
function fixture(){
 const state={grants:[{...grant}],case:structuredClone(c),opted:false,caseReads:0,rows:new Map(),resolutions:new Map()};
 let tail=Promise.resolve();
 const tx={
  isOptedOut:async()=>state.opted,
  findGrants:async(s,t)=>state.grants.filter(g=>g.sender===s&&g.ticketId===t),
  getCase:async t=>{state.caseReads++;return state.case.ticketId===t?state.case:null},
  getOutbox:async e=>state.rows.get(e),
  getByOnceKey:async k=>[...state.rows.values()].find(r=>r.onceKey===k),
  insertOutbox:async row=>{assert(!state.rows.has(row.eventKey));assert(!(await tx.getByOnceKey(row.onceKey)));state.rows.set(row.eventKey,row)},
  updateOutbox:async(e,p)=>state.rows.set(e,{...state.rows.get(e),...p}),
  findByProvider:async p=>[...state.rows.values()].filter(r=>r.providerId===p),
  getResolution:async e=>state.resolutions.get(e),
  closeCase:async(ticket,rev,evidence)=>{
   if(state.case.ticketId!==ticket||state.case.revision!==rev||state.resolutions.has(evidence.eventKey))return false;
   state.resolutions.set(evidence.eventKey,evidence);state.case={...state.case,revision:rev+1,status:'closed'};return true;
  }
 };
 // This fixture emulates atomic serialization only. It is not a production store.
 const store={transaction(fn){const work=tail.then(()=>fn(tx));tail=work.catch(()=>{});return work}};
 const queue=(request=req,overrides={})=>queuePrivateCaseReply({store,request,config,now,...overrides});
 const claim=(eventKey=req.eventKey,overrides={})=>claimPrivateCaseReply({store,eventKey,config,now,...overrides});
 const complete=(outcome,providerMessageId=null,eventKey=req.eventKey)=>completePrivateCaseReply({store,eventKey,outcome,providerMessageId});
 const delivery=(status,overrides={})=>recordPrivateDelivery({store,config,wabaId:config.wabaId,phoneNumberId:config.phoneNumberId,providerMessageId:'wamid.FIXTURE',status,now:now+100,...overrides});
 const close=(patch={},overrides={})=>confirmPrivateResolution({store,config,now:now+200,request:{...req,action:'confirm-resolution',eventKey:'e'.repeat(64),answerEventKey:req.eventKey,confirmedResolution:true,timestamp:now+200,...patch},...overrides});
 return {state,store,queue,claim,complete,delivery,close};
}
test('disabled mode or invalid inbound account/time/sender blocks without reading private record',async()=>{
 const f=fixture();
 for(const r of [{wabaId:'99999999'},{phoneNumberId:'99999999'},{timestamp:now-86400000},{timestamp:now+1000},{sender:other},{ticketId:'GS-UNKNOWN'},{action:'broadcast'}])assert.equal((await f.queue({...req,...r})).state,'HOLD');
 assert.equal((await f.queue(req,{config:{...config,privateCaseEnabled:false}})).state,'HOLD');
 assert.equal(f.state.caseReads,0);assert.equal(f.state.rows.size,0);
});
test('phone match, a ticket ID or a self-asserted method never authorizes a private reply',async()=>{
 for(const patch of [{adultVerified:false},{consentConfirmed:false},{verificationMethod:'PHONE_MATCH'},{expiresAt:now},{revokedAt:now},{sender:other},{ticketId:'GS-OTHER'},{verifiedAt:now+1},{expiresAt:now+2*86400000}]){
  const f=fixture();Object.assign(f.state.grants[0],patch);
  assert.equal((await f.queue()).state,'HOLD');assert.equal(f.state.caseReads,0);assert.equal(f.state.rows.size,0);
 }
 const f=fixture();f.state.grants.push({...grant,grantId:'c'.repeat(64)});
 assert.equal((await f.queue()).state,'HOLD');assert.equal(f.state.caseReads,0);
});
test('valid authorized receipt queues, claims, distinguishes accepted from delivered, and never repeats',async()=>{
 const f=fixture();assert.deepEqual(await f.queue(),{state:'READY NOT SENT'});
 const result=await f.claim();assert.equal(result.sender,sender);assert.match(result.body,/GS-FIXTURE\nYour question/);assert.doesNotMatch(result.body,/NEVER INCLUDE/);
 assert.equal((await f.claim()).state,'HOLD');
 assert.equal((await f.complete('accepted','wamid.FIXTURE')).state,'ACCEPTED');
 assert.equal(f.state.rows.get(req.eventKey).body,'');
 assert.equal((await f.delivery('delivered',{wabaId:'99999999'})).state,'HOLD');
 assert.equal((await f.delivery('delivered')).state,'DELIVERED');
 assert.equal((await f.queue({...req,eventKey:'d'.repeat(64)})).state,'DUPLICATE');
});
test('duplicate queue requests are serialized and same receipt is not queued on two inbound events',async()=>{
 const f=fixture();const outcomes=await Promise.all([f.queue(),f.queue({...req,eventKey:'d'.repeat(64)})]);
 assert.deepEqual(outcomes.map(x=>x.state).sort(),['DUPLICATE','READY NOT SENT']);assert.equal(f.state.rows.size,1);
});
test('grant revoked, consent withdrawn, case updated or opt-out before claim suppresses the queued response',async()=>{
 for(const mutate of [
  f=>{f.state.grants[0].revokedAt=now},f=>{f.state.grants[0].grantVersion++},f=>{f.state.case.consentActive=false},f=>{f.state.case.revision++},f=>{f.state.opted=true}
 ]){
  const f=fixture();assert.equal((await f.queue()).state,'READY NOT SENT');mutate(f);assert.equal((await f.claim()).state,'HOLD');const row=f.state.rows.get(req.eventKey);assert.equal(row.state,'SUPPRESSED');assert.equal(row.body,'');
 }
});
test('unapproved, stale or credential-bearing answer not queued',async()=>{
 for(const patch of [{ownerApproved:false},{caseRevision:0},{ticketId:'GS-OTHER'},{approvedAt:now+1},{text:'Password: example-fixture'},{text:'=1+2'}]){
  const f=fixture();Object.assign(f.state.case.answer,patch);assert.equal((await f.queue({...req,action:'answer'})).state,'HOLD');assert.equal(f.state.rows.size,0);
 }
});
test('approved answer release and exact revision checked again at claim; raw intake never persisted',async()=>{
 const f=fixture();assert.equal((await f.queue({...req,action:'answer'})).state,'READY NOT SENT');
 assert.doesNotMatch(JSON.stringify([...f.state.rows.values()]),/NEVER INCLUDE ORIGINAL/);
 assert.match((await f.claim()).body,/official college page/);
 assert.equal((await f.complete('ambiguous')).state,'RECONCILE');
 assert.equal((await f.queue({...req,action:'answer',eventKey:'c'.repeat(64)})).state,'DUPLICATE');
 const g=fixture();await g.queue({...req,action:'answer'});g.state.case.answer.text='Changed after approval';
 assert.equal((await g.claim()).state,'HOLD');
});
test('status is user-initiated, localized and not duplicated on retry',async()=>{
 const f=fixture();assert.equal((await f.queue({...req,action:'status',language:'mr'})).state,'READY NOT SENT');
 assert.match((await f.claim()).body,/प्रश्न तपासला जात आहे/);
 assert.equal((await f.complete('rejected')).state,'FAILED');
 assert.equal((await f.queue({...req,action:'status'})).state,'DUPLICATE');
});
test('no consent/no matching case/expired grant before claim or unsupported status all hold',async()=>{
 for(const patch of [{consentActive:false},{sender:other},{status:'RAW INTERNAL NOTE'}]){
  const f=fixture();Object.assign(f.state.case,patch);assert.equal((await f.queue({...req,action:'status'})).state,'HOLD');
 }
 const f=fixture();await f.queue();assert.equal((await f.claim(req.eventKey,{now:grant.expiresAt+1})).state,'HOLD');
});

async function deliveredAnswer(f,action='answer'){
 assert.equal((await f.queue({...req,action})).state,'READY NOT SENT');
 assert.equal((await f.claim()).state,'CLAIMED');
 assert.equal((await f.complete('accepted','wamid.FIXTURE')).state,'ACCEPTED');
}
test('answer acceptance alone cannot close; independent later confirmation after delivery closes once',async()=>{
 const f=fixture();await deliveredAnswer(f);
 assert.equal((await f.close()).state,'HOLD');assert.equal(f.state.case.status,'review');
 await f.delivery('delivered');
 const result=await Promise.all([f.close(),f.close()]);
 assert.deepEqual(result.map(r=>r.state),['CLOSED','DUPLICATE']);
 assert.equal(f.state.case.status,'closed');assert.equal(f.state.case.revision,2);assert.equal(f.state.resolutions.size,1);
 assert.doesNotMatch(JSON.stringify([...f.state.resolutions.values()]),/NEVER INCLUDE ORIGINAL|official college page/);
 assert.equal((await f.close({eventKey:'f'.repeat(64)})).state,'HOLD');
 assert.equal((await f.queue({...req,action:'status',eventKey:'e'.repeat(64)})).state,'DUPLICATE');
});
test('wrong sender, absent consent, changed approval, receipt or pre-delivery confirmation all hold',async()=>{
 for(const mutate of [
  f=>{f.state.grants[0].revokedAt=now;},
  f=>{f.state.case.consentActive=false;},
  f=>{f.state.case.revision++;},
  f=>{f.state.case.answer.text='Changed answer';},
  f=>{f.state.case.answer.version++;},
  f=>{f.state.opted=true;},
 ]){
  const f=fixture();await deliveredAnswer(f);await f.delivery('delivered');mutate(f);
  assert.equal((await f.close()).state,'HOLD');assert.equal(f.state.case.status,'review');
 }
 const g=fixture();await deliveredAnswer(g);await g.delivery('delivered');
 for(const patch of [{sender:other},{ticketId:'GS-OTHER'},{wabaId:'99999999'},{confirmedResolution:false},{timestamp:now+100},{answerEventKey:'f'.repeat(64)},{eventKey:req.eventKey}]){
  assert.equal((await g.close(patch)).state,'HOLD');assert.equal(g.state.case.status,'review');
 }
 const h=fixture();await deliveredAnswer(h,'receipt');await h.delivery('delivered');assert.equal((await h.close()).state,'HOLD');
});
