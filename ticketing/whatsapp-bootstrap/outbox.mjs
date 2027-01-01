// Durable store contract: transaction(fn) takes a serializable transaction, commits atomically,
// and enforces unique event/outbox/opt-out keys. In-memory stores are tests only.
// No network call inside a transaction; no automatic resend after an ambiguous send.
import {createHash} from 'node:crypto';
import {normalizePhone} from './routing.mjs';
import {planInbound} from './workflow.mjs';
const hash=v=>createHash('sha256').update(v).digest('hex');
const eventId=v=>typeof v==='string'&&v.length>0&&v.length<=256;
export function readInbound(event,{phoneNumberId,wabaId}){
 if(!phoneNumberId||!wabaId||event?.object!=='whatsapp_business_account'||!Array.isArray(event.entry))return [];
 const found=[];
 for(const e of event.entry){if(String(e?.id)!==String(wabaId)||!Array.isArray(e.changes))continue;
  for(const c of e.changes){if(c?.field!=='messages'||String(c.value?.metadata?.phone_number_id)!==String(phoneNumberId)||!Array.isArray(c.value?.messages))continue;
   for(const m of c.value.messages){if(found.length>=50)throw Error('event batch requires retry');const sender=normalizePhone(m?.from);if(!sender||!eventId(m?.id))continue;
    found.push({key:hash(String(phoneNumberId)+'\n'+m.id),sender,timestamp:/^\d{10}$/.test(String(m.timestamp??''))?Number(m.timestamp)*1000:null,text:m.type==='text'&&typeof m.text?.body==='string'?m.text.body.slice(0,600):'',type:m.type==='text'?'text':m.type==='audio'?'audio':'unsupported'});
   }
  }
 }
 return found;
}
// The event must have been authenticated before parsing; authorization is trusted separately.
export async function enqueueInbound({store,message,registry,verifiedTicketIds=[],language='mr',consented=false,adultVerified=false,inServiceWindow=false}){
 if(!store?.transaction||!message||!/^[a-f0-9]{64}$/.test(message.key)||!normalizePhone(message.sender))throw Error('invalid intake');
 return store.transaction(async tx=>{
  if(await tx.getEvent(message.key))return {kind:'duplicate'};
  const optedOut=await tx.isOptedOut(message.sender);
  const plan=planInbound({sender:message.sender,text:message.text,registry,language,verifiedTicketIds,optedOut});
  if(plan.durableAction==='RECORD_OPT_OUT'){await tx.setOptOut(message.sender);await tx.cancelPendingForSender(message.sender);}
  // Public navigation only may be returned to a user-initiated conversation without
  // identifying the adult. Personal status/guidance requires verified adult consent.
  const publicReply=['new_contact','verification_required','registry_unavailable'].includes(plan.route)||plan.state==='SAFETY GUIDANCE';
  const sendable=!!plan.reply&&(publicReply||(consented&&adultVerified))&&inServiceWindow&&!optedOut;
  const exceptionTicket=plan.escalate&&adultVerified&&consented&&verifiedTicketIds.length===1?verifiedTicketIds[0]:null;
  await tx.insertEvent({key:message.key,state:plan.state,route:plan.route??'general',escalate:!!exceptionTicket,exceptionTicket,reasons:plan.reasons??[]});
  if(sendable)await tx.insertOutbox({key:message.key,sender:message.sender,body:plan.reply,state:'READY NOT SENT'});
  return {kind:sendable?'queued':'recorded',escalate:!!exceptionTicket,state:plan.state};
 });
}
// Workers must atomically claim a single row; check opt-out again at claim time.
// Meta API responses confirm accepted, not delivered. Unknown outcome requires reconciliation.
export function deliveryTransition(current,outcome){
 const transitions={
  'READY NOT SENT':{'claim':'SENDING','opt-out':'SUPPRESSED'},
  'SENDING':{'accepted':'ACCEPTED','rejected':'FAILED','ambiguous':'RECONCILE','expired-claim':'RECONCILE','opt-out':'RECONCILE'},
  'ACCEPTED':{'delivered':'DELIVERED','failed':'FAILED','read':'DELIVERED'},
  'DELIVERED':{'read':'DELIVERED','delivered':'DELIVERED'},
  'RECONCILE':{'delivered':'DELIVERED','accepted':'ACCEPTED','confirmed-not-sent':'FAILED'},
  'FAILED':{},'SUPPRESSED':{}
 };return transitions[current]?.[outcome]??null;
}

