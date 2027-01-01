import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,randomBytes} from 'node:crypto';
import {verifyPrivateCaseConsent,consentEvidenceBytes} from './private-case-consent.mjs';
import {signPrivateCaseDispatch,dispatchPrivateCaseReply} from './private-case-dispatch.mjs';
import {queuePrivateCaseReply} from './private-case-workflow.mjs';
const now=1797909000000,sender='12025550123',ticketId='GS-FIXTURE';
const config={privateCaseEnabled:true,privateCaseDispatchEnabled:true,wabaId:'10000002',phoneNumberId:'10000001'};
const evidence={eventId:'d'.repeat(64),authorityId:'owner-ci',ticketId,sender,caseRevision:1,grantVersion:1,verificationMethod:'OWNER_VERIFIED_ADULT',adultVerified:true,consentConfirmed:true,verifiedAt:now-1000,consentedAt:now-1000,expiresAt:now+100000,purpose:'private_whatsapp_case_guidance'};
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const authorities={'owner-ci':publicKey.export({type:'spki',format:'pem'})};
const proof=e=>sign(null,consentEvidenceBytes(e),privateKey).toString('hex');
const verify=e=>verifyPrivateCaseConsent({evidence:e,signature:proof(e),authorities,now});
test('signed consent is cryptographically bound to exact owner, adult, sender, case revision, purpose, expiry',()=>{
 assert.equal(verify(evidence).grant.sender,sender);
 assert.equal(verify(evidence).caseRevision,1);
 assert.equal(verify({...evidence,grantVersion:2}).grant.grantId,verify(evidence).grant.grantId); // reused authority event must collide
 for(const changed of [{adultVerified:false},{consentConfirmed:false},{purpose:'marketing'},{expiresAt:now},{verifiedAt:now+1},{consentedAt:now-1001},{authorityId:'untrusted-ci'},{rawQuestion:'private'}]){
  assert.equal(verify({...evidence,...changed}),null);
 }
 for(const changed of [{sender:'12025550124'},{caseRevision:2},{ticketId:'GS-OTHER'}])assert.equal(verifyPrivateCaseConsent({evidence:{...evidence,...changed},signature:proof(evidence),authorities,now}),null);
 assert.equal(verifyPrivateCaseConsent({evidence,signature:'0'.repeat(128),authorities,now}),null);
});
const request={eventKey:'b'.repeat(64),ticketId,sender,action:'receipt',language:'en',timestamp:now,wabaId:config.wabaId,phoneNumberId:config.phoneNumberId};
const command={eventKey:request.eventKey,sender,wabaId:config.wabaId,phoneNumberId:config.phoneNumberId,issuedAt:now,expiresAt:now+30000};
const key=randomBytes(32);
function fixture(){
 let row=null,revoked=false,completeFails=false;
 const grant=verify(evidence).grant;
 const tx={isOptedOut:async()=>revoked,findGrants:async()=>[grant],getCase:async()=>({ticketId,sender,revision:1,consentActive:true,status:'review'}),getOutbox:async e=>row?.eventKey===e?row:null,getByOnceKey:async k=>row?.onceKey===k?row:null,insertOutbox:async r=>{row={...r}},updateOutbox:async(e,p)=>{if(completeFails&&p.state!=='SENDING')throw Error('private fixture');row={...row,...p}}};
 return {store:{transaction:fn=>fn(tx)},row:()=>row,revoke:()=>{revoked=true},failComplete:()=>{completeFails=true}};
}
const queue=f=>queuePrivateCaseReply({store:f.store,request,config,now});
const send=async(f,transport,opts={})=>dispatchPrivateCaseReply({store:f.store,command,signature:signPrivateCaseDispatch(command,key),key,config,transport,clock:()=>now,...opts});
test('signed dispatch only sends exact queued payload once; replay does not resend',async()=>{
 const f=fixture();await queue(f);let calls=0;
 const transport={send:async payload=>{calls++;assert.equal(payload.sender,sender);assert.equal(payload.body,'GS-FIXTURE\nYour question has been registered.');return {outcome:'accepted',providerMessageId:'wamid.FIXTURE'}}};
 assert.equal((await send(f,transport)).state,'ACCEPTED');
 assert.equal((await send(f,transport)).state,'HOLD');assert.equal(calls,1);assert.equal(f.row().body,'');
});
test('disabled, forged, stale, wrong-account, wrong-recipient and revoked command do not send',async()=>{
 for(const opts of [{config:{...config,privateCaseDispatchEnabled:false}},{signature:'0'.repeat(64)},{clock:()=>now+30000},{command:{...command,phoneNumberId:'10000003'}},{key:randomBytes(32)}]){
  const f=fixture();await queue(f);assert.equal((await send(f,{send:async()=>assert.fail('sent')},opts)).state,'HOLD');assert.equal(f.row().state,'READY NOT SENT');
 }
 const f=fixture();await queue(f);
 const wrong={...command,sender:'12025550124'};
 assert.equal((await send(f,{send:async()=>assert.fail('sent')},{command:wrong,signature:signPrivateCaseDispatch(wrong,key)})).state,'HOLD');
 const revoked=fixture();await queue(revoked);revoked.revoke();
 assert.equal((await send(revoked,{send:async()=>assert.fail('sent')})).state,'HOLD');assert.equal(revoked.row().body,'');
});
test('expired after claim and ambiguous provider or write failure never automatically resend',async()=>{
 const expired=fixture();await queue(expired);let ticks=0;
 assert.equal((await send(expired,{send:async()=>assert.fail('sent')},{clock:()=>ticks++?now+30001:now})).state,'HOLD');
 for(const failWrite of [false,true]){
  const f=fixture();await queue(f);let calls=0;if(failWrite)f.failComplete();
  const transport={send:async()=>{calls++;throw Error('synthetic timeout')}};
  assert.equal((await send(f,transport)).state,'RECONCILE');assert.equal((await send(f,transport)).state,'HOLD');assert.equal(calls,1);
 }
});
