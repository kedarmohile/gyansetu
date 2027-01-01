// Server-only exclusive private transport. No live wiring or public endpoint.
// The dispatcher must be independently authenticated and must supply a signed
// command bound to a single queued event, sender, production account and expiry.
import {createHmac,timingSafeEqual} from 'node:crypto';
import {claimPrivateCaseReply,completePrivateCaseReply} from './private-case-workflow.mjs';
import {normalizePhone} from './routing.mjs';
const id=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const account=v=>typeof v==='string'&&/^\d{8,25}$/.test(v);
const timestamp=v=>Number.isSafeInteger(v)&&v>=0;
const keyOk=k=>Buffer.isBuffer(k)&&k.length>=32;
const fields=new Set(['eventKey','sender','wabaId','phoneNumberId','issuedAt','expiresAt']);
const exact=r=>r&&typeof r==='object'&&Object.keys(r).length===fields.size&&Object.keys(r).every(k=>fields.has(k));
const valid=r=>exact(r)&&id(r.eventKey)&&!!r.sender&&normalizePhone(r.sender)===r.sender&&account(r.wabaId)&&account(r.phoneNumberId)&&timestamp(r.issuedAt)&&timestamp(r.expiresAt)&&r.expiresAt>r.issuedAt&&r.expiresAt-r.issuedAt<=60000;
const canonical=r=>JSON.stringify(['GS-PRIVATE-DISPATCH-v1',r.eventKey,r.sender,r.wabaId,r.phoneNumberId,r.issuedAt,r.expiresAt]);
const signature=(command,key)=>createHmac('sha256',key).update(canonical(command)).digest();
const hold=()=>({state:'HOLD'});
// Only an authorized, separate worker may sign a vetted dispatch command.
// Never accept a client-provided key, sender/account/event ID or time.
export function signPrivateCaseDispatch(command,key){
 if(!valid(command)||!keyOk(key))throw Error('Private dispatch command unavailable');
 return signature(command,key).toString('hex');
}
function authorized(command,sig,key,config,now){
 return config?.privateCaseEnabled===true&&config?.privateCaseDispatchEnabled===true&&keyOk(key)&&valid(command)&&id(sig)&&
 command.wabaId===config.wabaId&&command.phoneNumberId===config.phoneNumberId&&timestamp(now)&&
 command.issuedAt<=now&&now<command.expiresAt&&timingSafeEqual(signature(command,key),Buffer.from(sig,'hex'));
}
export async function dispatchPrivateCaseReply({store,command,signature:proof,key,config,transport,clock=Date.now}={}){
 if(!store?.transaction||typeof transport?.send!=='function'||typeof clock!=='function')return hold();
 const now=clock();
 if(!authorized(command,proof,key,config,now))return hold();
 let claim;
 try{claim=await claimPrivateCaseReply({store,eventKey:command.eventKey,config,now})}catch{return hold()}
 if(claim.state!=='CLAIMED')return hold();
 // Commit the claim before the provider call. If the signed recipient/account
 // or deadline no longer matches, suppress rather than leak or retry.
 const preflight=clock();
 const matches=claim.sender===command.sender&&claim.wabaId===command.wabaId&&claim.phoneNumberId===command.phoneNumberId&&claim.eventKey===command.eventKey&&typeof claim.body==='string'&&claim.body.length>0&&claim.body.length<=1000&&timestamp(claim.expiresAt)&&claim.expiresAt>preflight&&authorized(command,proof,key,config,preflight);
 let outcome='rejected',providerMessageId=null;
 if(matches){
  // A send attempt can race revocation; the claim's serializable consent check
  // is the last authoritative check before transport. No external provider can
  // make DB consent changes and network submission one atomic operation.
  try{
   const delivered=await transport.send({sender:claim.sender,body:claim.body,wabaId:claim.wabaId,phoneNumberId:claim.phoneNumberId,eventKey:claim.eventKey,expiresAt:Math.min(claim.expiresAt,command.expiresAt)});
   outcome=['accepted','rejected'].includes(delivered?.outcome)?delivered.outcome:'ambiguous';
   providerMessageId=typeof delivered?.providerMessageId==='string'?delivered.providerMessageId:null;
  }catch{outcome='ambiguous'}
 }
 try{
  const result=await completePrivateCaseReply({store,eventKey:claim.eventKey,outcome,providerMessageId});
  return matches?result:hold();
 }catch{
  // A provider call may already have succeeded. The durable SENDING record is
  // deliberately not claimable again. Never retry; reconcile privately.
  return {state:'RECONCILE'};
 }
}
