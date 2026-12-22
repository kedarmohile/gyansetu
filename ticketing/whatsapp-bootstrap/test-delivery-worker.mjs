// Server-side-only test workflow. Caller MUST verify Meta signature before invoking.
// Does not enable the existing production callback; test recipient must initiate conversation.
import {readInbound} from './outbox.mjs';
import {planInbound} from './workflow.mjs';
import {normalizePhone} from './routing.mjs';
import {languageDecision,MENU,VOICE_HINT} from './language.mjs';
import {sendTestText} from './whatsapp-send.mjs';
export async function runTestDelivery({authenticatedEvent,config,ledger,getRegistry,send=sendTestText,now=Date.now()}){
 if(!config?.testEnabled||!config.phoneNumberId||!config.wabaId||!normalizePhone(config.allowedRecipient))return {processed:0,enabled:false};
 const messages=readInbound(authenticatedEvent,config);let processed=0,queued=0,accepted=0,uncertain=0;
 let registry;try{registry=await getRegistry();}catch{registry=null;}
 for(const m of messages){
  if(m.sender!==normalizePhone(config.allowedRecipient)||!Number.isSafeInteger(m.timestamp)||m.timestamp>now||m.timestamp+86400000<=now)continue;
  let plan=planInbound({sender:m.sender,text:m.text,language:'mr',registry});
  let kind='MESSAGE', languageReply=null;
  // Off by default; requires private ledger upgrade first. No changes to old path.
  if(config.languageMenuEnabled&&plan.durableAction!=='RECORD_OPT_OUT'&&plan.state!=='SAFETY GUIDANCE'){
   const pref=await ledger({action:'getLanguage',sender:m.sender});
   const choice=languageDecision(m.text,pref.awaiting?null:pref.language);
   if(choice.kind==='menu'){kind='LANG_MENU';languageReply=MENU;}
   else{
    plan=planInbound({sender:m.sender,text:m.text,language:choice.language,registry});
    if(choice.kind==='selected')kind='LANG_'+choice.language.toUpperCase();
    if(m.type!=='text')languageReply=VOICE_HINT[choice.language]+'\n'+(plan.reply??'');
   }
  }
  const opt=plan.durableAction==='RECORD_OPT_OUT';
  // Only generic navigation/safety/retry replies until independent case authorization is connected.
  const publicReply=['new_contact','verification_required','registry_unavailable'].includes(plan.route)||plan.state==='SAFETY GUIDANCE';
  const body=languageReply??(publicReply?plan.reply??'':'');
  const saved=await ledger({action:'enqueue',key:m.key,kind:opt?'OPT_OUT':kind,sender:m.sender,body:opt?'':body,expiresAt:m.timestamp+86400000});processed++;
  if(saved.state!=='READY NOT SENT')continue;queued++;
  const claim=await ledger({action:'claim',key:m.key});if(claim.state!=='CLAIMED')continue;
  const result=await send({claim,phoneNumberId:config.phoneNumberId,accessToken:config.accessToken,allowedRecipient:config.allowedRecipient,testEnabled:true,apiVersion:config.apiVersion,now});
  if(config.diagnosticsEnabled&&result.outcome==='rejected')console.info('GS_OUTBOUND_REJECTED', ['preflight_config','preflight_claim','meta_4xx'].includes(result.diagnostic)?result.diagnostic:'unknown', Number.isSafeInteger(result.httpStatus)?result.httpStatus:0, Number.isSafeInteger(result.errorCode)?result.errorCode:0, Number.isSafeInteger(result.subcode)?result.subcode:0);
  try{await ledger({action:'complete',key:m.key,outcome:result.outcome,providerId:result.providerId});}catch{uncertain++;continue;}
  if(result.outcome==='accepted')accepted++;else if(result.outcome==='ambiguous')uncertain++;
 }
 // Process delivery status only for the configured account/number, no raw status data logged.
 for(const e of authenticatedEvent?.entry??[]){if(String(e?.id)!==String(config.wabaId))continue;for(const c of e.changes??[]){if(c?.field!=='messages'||String(c.value?.metadata?.phone_number_id)!==String(config.phoneNumberId))continue;for(const s of c.value?.statuses??[]){if(/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(s?.id??'')&&['delivered','read','failed'].includes(s.status))await ledger({action:'deliveryByProvider',providerId:s.id,outcome:s.status});}}}
 return {enabled:true,processed,queued,accepted,uncertain};
}
