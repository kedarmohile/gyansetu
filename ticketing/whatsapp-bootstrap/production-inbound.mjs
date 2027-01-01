// Production-only inbound service responses. It cannot initiate messages, send
// templates, disclose case details, or deliver owner drafts without independent authorization.
import {readInbound} from './outbox.mjs';
import {normalizePhone,FORM_URL} from './routing.mjs';
import {planInbound,planGuidance} from './workflow.mjs';
import {languageDecision,MENU,VOICE_HINT} from './language.mjs';
import {routeQuery} from '../../knowledge/engine.mjs';

const DAY=86400000;
const id=v=>typeof v==='string'&&/^[0-9]{8,25}$/.test(v);
const wamid=v=>typeof v==='string'&&/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(v);
const isStatus=q=>/^(status|ticket(?: status)?|स्थिती|स्थिति|स्टेटस|तिकीट|टिकट|gs-[a-z0-9-]{4,64})[.!?]?$/iu.test(q.trim());
const publicWelcome={mr:'नमस्कार! शिक्षण, करिअर किंवा शिष्यवृत्तीबद्दल प्रश्न विचारा. वैयक्तिक मार्गदर्शनासाठी अर्ज:',hi:'नमस्कार! शिक्षा, करियर या छात्रवृत्ति के बारे में पूछें। व्यक्तिगत मार्गदर्शन के लिए फॉर्म:',en:'Welcome to GyanSetu! Ask about education, careers or scholarships. For individual guidance, use the form:'};
const languageHelp={mr:'भाषा बदलण्यासाठी LANGUAGE लिहा.',hi:'भाषा बदलने के लिए LANGUAGE लिखें।',en:'Type LANGUAGE to change your language.'};
const support={
 mr:'या प्रश्नासाठी कृपया मार्गदर्शनाचा अर्ज भरा. व्यक्तिगत तपशील येथे पाठवू नका.',
 hi:'इस प्रश्न के लिए मार्गदर्शन का फॉर्म भरें। व्यक्तिगत विवरण यहाँ न भेजें।',
 en:'For this question, please use the guidance form. Do not send personal details here.'
};
const toForm=lang=>support[lang]+'\n'+FORM_URL;
const approvedPublicReply=(incoming,registry,lang)=>{
 const base=planInbound({sender:incoming.sender,text:incoming.text,language:lang,registry,verifiedTicketIds:[]});
 if(base.state==='SAFETY GUIDANCE')return base.reply;
 if(isStatus(incoming.text))return base.reply??'';
 const intent=routeQuery(incoming.text.slice(0,600));
 // General guidance is public, even when the contact registry is unavailable.
 // Unknown text returns navigation rather than an irrelevant career category.
 if(!intent.matches.length&&!intent.flags.length)return publicWelcome[lang]+'\n'+FORM_URL+'\n'+languageHelp[lang];
 const plan=planGuidance({question:incoming.text,language:lang});
 if(plan.escalate)return toForm(lang);
 if(plan.state==='READY NOT SENT'||plan.state==='CLARIFICATION NEEDED'||plan.state==='RESEARCHING')return plan.reply??'';
 return toForm(lang);
};
function matchingChanges(event,config){
 if(event?.object!=='whatsapp_business_account'||!Array.isArray(event.entry))return [];
 return event.entry.filter(e=>String(e?.id)===config.wabaId&&Array.isArray(e.changes)).flatMap(e=>e.changes.filter(c=>c?.field==='messages'&&String(c.value?.metadata?.phone_number_id)===config.phoneNumberId));
}
export function productionConfig(env){
 if(env.GS_WHATSAPP_PRODUCTION_INBOUND!=='1')return null;
 // The prior single-recipient test mode stays independent; never mix both modes.
 if(env.META_WEBHOOK_TEST_MODE==='1'||env.GS_WHATSAPP_TEST_DELIVERY==='1')throw Error('conflicting messaging modes');
 const config={productionEnabled:true,phoneNumberId:env.GS_PROD_PHONE_NUMBER_ID,wabaId:env.GS_PROD_WABA_ID,accessToken:env.GS_PROD_META_ACCESS_TOKEN,apiVersion:env.GS_PROD_GRAPH_VERSION??'v27.0',ledgerUrl:env.GS_PROD_LEDGER_URL,ledgerSecret:env.GS_PROD_LEDGER_HMAC};
 if(!id(config.phoneNumberId)||!id(config.wabaId)||!/^v\d{1,2}\.0$/.test(config.apiVersion)||typeof config.accessToken!=='string'||!config.accessToken||/\s/.test(config.accessToken)||typeof config.ledgerUrl!=='string'||!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(config.ledgerUrl)||!/^([a-f0-9]{64})$/i.test(config.ledgerSecret??'')||!env.GYANSETU_SHEETS_CONFIG)throw Error('production configuration incomplete');
 if(config.phoneNumberId===env.GS_TEST_PHONE_NUMBER_ID||config.wabaId===env.GS_TEST_WABA_ID||config.ledgerUrl===env.GS_LEDGER_URL||config.ledgerSecret===env.GS_LEDGER_HMAC||config.accessToken===env.META_WHATSAPP_ACCESS_TOKEN)throw Error('production must use distinct account and ledger');
 return config;
}
async function sendClaim({claim,incoming,approved,config,now,fetchImpl}){
 // Destination and message must exactly match a fresh, signed inbound event
 // and its just-created durable outbox row (checked again after claim).
 const sender=normalizePhone(incoming.sender);
 if(claim?.state!=='CLAIMED'||!sender||sender!==claim.sender||claim.body!==approved||!approved||approved.length>1000||claim.expiresAt!==incoming.timestamp+DAY||claim.expiresAt<=now||claim.expiresAt>now+DAY)return {outcome:'rejected'};
 try{
  const r=await fetchImpl('https://graph.facebook.com/'+config.apiVersion+'/'+config.phoneNumberId+'/messages',{method:'POST',headers:{Authorization:'Bearer '+config.accessToken,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',recipient_type:'individual',to:sender,type:'text',text:{preview_url:false,body:approved}}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(r.status>=400&&r.status<500)return {outcome:'rejected'};
  if(!r.ok)return {outcome:'ambiguous'};
  const result=await r.json(),providerId=result.messages?.[0]?.id;
  return wamid(providerId)?{outcome:'accepted',providerId}:{outcome:'ambiguous'};
 }catch{return {outcome:'ambiguous'};}
}
export async function runProductionDelivery({authenticatedEvent,config,ledger,getRegistry,fetchImpl=globalThis.fetch,now=Date.now()}){
 const counts={enabled:!!config?.productionEnabled,processed:0,accepted:0,uncertain:0};
 if(!config?.productionEnabled)return counts;
 if(!id(config.phoneNumberId)||!id(config.wabaId)||!/^v\d{1,2}\.0$/.test(config.apiVersion??'')||typeof config.accessToken!=='string'||!config.accessToken||/\s/.test(config.accessToken))throw Error('production delivery disabled');
 const changes=matchingChanges(authenticatedEvent,config);
 if(!changes.length)return counts;
 const messages=readInbound(authenticatedEvent,config);
 let registry=null;if(messages.length){try{registry=await getRegistry();}catch{}}
 for(const incoming of messages){
  if(!Number.isSafeInteger(incoming.timestamp)||incoming.timestamp>now||incoming.timestamp+DAY<=now)continue;
  const initial=planInbound({sender:incoming.sender,text:incoming.text,language:'mr',registry,verifiedTicketIds:[]});
  let kind='MESSAGE',body='';
  if(initial.durableAction==='RECORD_OPT_OUT')kind='OPT_OUT';
  else if(initial.state==='SAFETY GUIDANCE')body=initial.reply;
  else {
   const p=await ledger({action:'getLanguage',sender:incoming.sender});
   const choice=languageDecision(incoming.text,p.awaiting?null:p.language);
   if(choice.kind==='menu'){kind='LANG_MENU';body=MENU;}
   else {
    if(choice.kind==='selected')kind='LANG_'+choice.language.toUpperCase();
    body=incoming.type!=='text'?VOICE_HINT[choice.language]:approvedPublicReply(choice.kind==='selected'?{...incoming,text:''}:incoming,registry,choice.language);
   }
  }
  // Only catalog-generated/public form copy, no raw questions or personal case data.
  if(typeof body!=='string'||body.length>1000)body=toForm('mr');
  const saved=await ledger({action:'enqueue',key:incoming.key,kind,sender:incoming.sender,body,expiresAt:incoming.timestamp+DAY});
  counts.processed++;
  if(saved.state!=='READY NOT SENT')continue;
  const claim=await ledger({action:'claim',key:incoming.key});
  if(claim.state!=='CLAIMED')continue;
  const sent=await sendClaim({claim,incoming,approved:body,config,now,fetchImpl});
  try{await ledger({action:'complete',key:incoming.key,outcome:sent.outcome,providerId:sent.providerId});}
  catch{counts.uncertain++;continue;}
  if(sent.outcome==='accepted')counts.accepted++;
  else if(sent.outcome==='ambiguous')counts.uncertain++;
 }
 for(const c of changes)for(const s of Array.isArray(c.value?.statuses)?c.value.statuses:[]){
  if(wamid(s?.id)&&['delivered','read','failed'].includes(s.status))await ledger({action:'deliveryByProvider',providerId:s.id,outcome:s.status});
 }
 return counts;
}

