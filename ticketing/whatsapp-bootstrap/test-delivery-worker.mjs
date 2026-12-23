// Server-side-only test workflow. Caller MUST verify Meta signature before invoking.
// Does not enable the existing production callback; test recipient must initiate conversation.
import {createHash} from 'node:crypto';
import {planConversation} from './conversation.mjs';
import {readInbound} from './outbox.mjs';
import {planInbound} from './workflow.mjs';
import {normalizePhone,FORM_URL} from './routing.mjs';
import {sendTestText} from './whatsapp-send.mjs';
// Bound the API reply while preserving the intake URL when present.
function boundedReply(body){
 if(body.length<=1000)return body;
 const suffix=body.includes(FORM_URL)?'\n'+FORM_URL:'';
 const limit=1000-suffix.length-1;
 const cut=body.slice(0,limit).replace(/[\uD800-\uDBFF]$/,'');
 const last=cut.lastIndexOf('\n');
 return (last>limit/2?cut.slice(0,last):cut)+'…'+suffix;
}
export async function runTestDelivery({authenticatedEvent,config,ledger,getRegistry,send=sendTestText,now=Date.now()}){
 if(!config?.testEnabled||!config.phoneNumberId||!config.wabaId||!normalizePhone(config.allowedRecipient))return {processed:0,enabled:false};
 const messages=readInbound(authenticatedEvent,config);let processed=0,queued=0,accepted=0,uncertain=0;
 let registry;try{registry=await getRegistry();}catch{registry=null;}
 for(const m of messages){
  if(m.sender!==normalizePhone(config.allowedRecipient)||!Number.isSafeInteger(m.timestamp)||m.timestamp>now||m.timestamp+86400000<=now)continue;
  let language=null;
  const preferenceKey=createHash('sha256').update('language\n'+m.sender).digest('hex');
  if(config.intentEnabled){
   try{const pref=await ledger({action:'getLanguage',key:preferenceKey,sender:m.sender});language=pref.language??null;}catch{ /* old ledger: safe fallback */ }
  }
  const plan=config.intentEnabled?planConversation({sender:m.sender,text:m.text,type:m.type,language,registry}):planInbound({sender:m.sender,text:m.text,language:'mr',registry});
  const opt=plan.durableAction==='RECORD_OPT_OUT';
  // Only generic navigation/safety/retry replies until independent case authorization is connected.
  const publicReply=plan.publicReply===true||['new_contact','verification_required','registry_unavailable'].includes(plan.route)||plan.state==='SAFETY GUIDANCE';
  const body=publicReply?plan.reply??'':'';
  const saved=await ledger({action:'enqueue',key:m.key,kind:opt?'OPT_OUT':'MESSAGE',sender:m.sender,body:opt?'':boundedReply(body),expiresAt:m.timestamp+86400000});processed++;
  if(saved.state!=='READY NOT SENT')continue;queued++;
  if(config.intentEnabled&&plan.language){
   try{await ledger({action:'setLanguage',key:preferenceKey,sender:m.sender,language:plan.language,timestamp:m.timestamp});}catch{ /* reply still works if preference store unavailable */ }
  }
  const claim=await ledger({action:'claim',key:m.key});if(claim.state!=='CLAIMED')continue;
  const result=await send({claim,phoneNumberId:config.phoneNumberId,accessToken:config.accessToken,allowedRecipient:config.allowedRecipient,testEnabled:true,apiVersion:config.apiVersion,now});
  try{await ledger({action:'complete',key:m.key,outcome:result.outcome,providerId:result.providerId});}catch{uncertain++;continue;}
  if(result.outcome==='accepted')accepted++;else if(result.outcome==='ambiguous')uncertain++;
 }
 // Process delivery status only for the configured account/number, no raw status data logged.
 for(const e of authenticatedEvent?.entry??[]){if(String(e?.id)!==String(config.wabaId))continue;for(const c of e.changes??[]){if(c?.field!=='messages'||String(c.value?.metadata?.phone_number_id)!==String(config.phoneNumberId))continue;for(const s of c.value?.statuses??[]){if(/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(s?.id??'')&&['delivered','read','failed'].includes(s.status))await ledger({action:'deliveryByProvider',providerId:s.id,outcome:s.status});}}}
 return {enabled:true,processed,queued,accepted,uncertain};
}

