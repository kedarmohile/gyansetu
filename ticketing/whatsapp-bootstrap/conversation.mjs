// Public conversation layer. Never discloses private case details or stores question text.
import {route,FORM_URL} from './routing.mjs';
import {planGuidance,planInbound} from './workflow.mjs';
import {routeQuery} from '../../knowledge/engine.mjs';
export const LANGUAGE_MENU='ज्ञानसेतू | GyanSetu\nनमस्कार! Welcome! स्वागत है!\nकृपया भाषा निवडा / Choose your language / भाषा चुनें:\n1 — मराठी\n2 — हिंदी\n3 — English';
const languages={1:'mr',2:'hi',3:'en','१':'mr','२':'hi','३':'en'};
const choices={mr:'मराठी निवडली आहे. तुमचा प्रश्न लिहा किंवा फोनच्या माइकचा वापर करून बोलून लिहा.',hi:'हिंदी चुनी गई है। अपना प्रश्न लिखें या फोन के माइक से बोलकर लिखें।',en:'English selected. Type your question or use your phone keyboard microphone to dictate.'};
const voice={mr:'ध्वनिसंदेशाचे स्वयंचलित लिप्यंतरण सध्या उपलब्ध नाही. कृपया फोनच्या कीबोर्डमधील माइक वापरून प्रश्न लिहा.',hi:'वॉइस संदेश का स्वचालित लिप्यंतरण अभी उपलब्ध नहीं है। कृपया फोन के कीबोर्ड में माइक से बोलकर लिखें।',en:'Voice-note transcription is not available yet. Please dictate using your phone keyboard microphone or type your question.'};
const again={mr:'भाषा बदलण्यासाठी LANGUAGE लिहा.',hi:'भाषा बदलने के लिए LANGUAGE लिखें।',en:'Type LANGUAGE to change your language.'};
const privateHelp={mr:'वैयक्तिक मार्गदर्शन किंवा पुढील तपासणीसाठी कृपया हा अर्ज वापरा:',hi:'व्यक्तिगत मार्गदर्शन या आगे की समीक्षा के लिए यह फॉर्म भरें:',en:'For individual guidance or further review, please use this form:'};
const isLocale=x=>['mr','hi','en'].includes(x);
export function parseLanguage(text){return languages[String(text??'').normalize('NFKC').trim()]??null;}
const statusRE=/^(?:status|ticket(?: status)?|स्थिती|स्थिति|स्टेटस|तिकीट|टिकट|gs-[a-z0-9-]{4,64})[.!?]?$/i;
const changeRE=/^(?:language|भाषा|change language|भाषा बदला|भाषा बदलें)$/iu;
export function planConversation({sender,text='',type='text',registry,language=null,verifiedTicketIds=[],optedOut=false}={}){
 const q=String(text).trim(),lang=isLocale(language)?language:'mr';
 const base=planInbound({sender,text:q,language:lang,registry,verifiedTicketIds,optedOut});
 if(base.state==='IGNORED'||base.state==='OPT OUT'||base.state==='SUPPRESSED'||base.state==='SAFETY GUIDANCE')return base;
 const navigation=route({sender,text:q,language:lang,registry,verifiedTicketIds});
 const publicPlan=(reply,kind,extra={})=>({state:'READY NOT SENT',route:kind,reply,publicReply:true,escalate:false,delivery:'NOT SENT',...extra});
 if(navigation.kind==='registry_unavailable')return {...base,publicReply:true};
 const selected=parseLanguage(q);
 if(selected){
  const next=route({sender,text:'',language:selected,registry,verifiedTicketIds:[]});
  return publicPlan([choices[selected],next.reply,again[selected]].join('\n'),'language_selected',{language:selected});
 }
 if(changeRE.test(q)||!isLocale(language)){
  return publicPlan([LANGUAGE_MENU,navigation.kind==='verified_status'?route({sender,registry,language:lang}).reply:navigation.reply].join('\n'),'language_menu');
 }
 if(type==='audio')return publicPlan(voice[lang]+'\n'+again[lang],'voice_fallback');
 if(statusRE.test(q))return base;
 const intent=routeQuery(q.slice(0,600));
 if(intent.flags.length||intent.matches.length){
  const plan=planGuidance({question:q,language:lang});
  if(plan.escalate){
   // No verified case: route to intake; do not claim escalation occurred.
   if(!verifiedTicketIds.length)return publicPlan(plan.reply+'\n'+privateHelp[lang]+'\n'+FORM_URL,'review_intake');
   return plan;
  }
  // Catalog guidance is public; no private records or personalized eligibility assumptions.
  return publicPlan([plan.reply,navigation.kind==='new_contact'?privateHelp[lang]+'\n'+FORM_URL:null,again[lang]].filter(Boolean).join('\n'),'public_guidance');
 }
 return publicPlan([navigation.kind==='verified_status'?route({sender,registry,language:lang}).reply:navigation.reply,again[lang]].join('\n'),'welcome');
}
