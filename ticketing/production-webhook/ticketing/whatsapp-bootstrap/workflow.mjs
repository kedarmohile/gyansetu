// Side-effect-free P0 orchestration. Result states are plans, never evidence of a send.
import {routeQuery,profileAnswer,PROFILES} from '../../knowledge/engine.mjs';
import {route,normalizePhone,FORM_URL} from './routing.mjs';
const locale=x=>['mr','hi','en'].includes(x)?x:'mr';
const txt={
 mr:{clarify:'तुम्हाला नेमके काय साध्य करायचे आहे? शिक्षणाची सध्याची पातळी किंवा विषय सांगा.',choose:'खालीलपैकी कोणता विषय हवा?',next:'पुढील पाऊल:',more:'हे मार्गदर्शन उपयोगी आहे का? पुढील प्रश्न विचारा किंवा मदतीची विनंती करा.',review:'तुमचा प्रश्न अधिक काळजीपूर्वक तपासणे आवश्यक आहे. कृपया खासगी तपशील, पासवर्ड किंवा कागदपत्रे पाठवू नका.',fresh:'अचूक सध्याची माहिती अधिकृत सूचनेत तपासावी लागेल. कोणता अभ्यासक्रम, संस्था किंवा परीक्षा आणि कोणते वर्ष?',registered:'प्रश्न नोंदवला आहे. पुढील मार्गदर्शनासाठी तुमचा WhatsApp क्रमांक सत्यापित करा.',safe:'तातडीचा धोका असल्यास स्थानिक आपत्कालीन सेवा किंवा जवळच्या विश्वासू प्रौढ व्यक्तीची मदत घ्या. येथे तातडीची मदत मिळेल याची हमी नाही.'},
 hi:{clarify:'आप क्या हासिल करना चाहते हैं? अपनी वर्तमान शिक्षा का स्तर या विषय बताइए।',choose:'इनमें से कौन-सा विषय चाहिए?',next:'अगला कदम:',more:'क्या यह मार्गदर्शन उपयोगी है? अगला प्रश्न पूछें या सहायता का अनुरोध करें।',review:'आपके प्रश्न की सावधानी से समीक्षा ज़रूरी है। कृपया निजी जानकारी, पासवर्ड या दस्तावेज़ न भेजें।',fresh:'सटीक वर्तमान जानकारी आधिकारिक सूचना से जाँचनी होगी। कौन-सा पाठ्यक्रम, संस्था या परीक्षा और कौन-सा वर्ष?',registered:'प्रश्न दर्ज हुआ है। आगे के मार्गदर्शन के लिए अपना WhatsApp नंबर सत्यापित करें।',safe:'तत्काल खतरे में स्थानीय आपातकालीन सेवा या पास के विश्वसनीय वयस्क की मदद लें। यहाँ तत्काल मदद की गारंटी नहीं है।'},
 en:{clarify:'What would you like to achieve? Tell us your current education level or subject.',choose:'Which of these topics do you want?',next:'Next step:',more:'Was this useful? Ask your next question or request help.',review:'Your question needs careful review. Please do not send private details, passwords or documents.',fresh:'Current details must be checked against the official notice. Which course, institution or examination and year?',registered:'Your question is registered. Verify your WhatsApp number for further guidance.',safe:'If there is immediate danger, contact local emergency services or a trusted adult nearby. This service cannot guarantee immediate help.'}
};
const known=new Set(PROFILES.map(p=>p.id));
const flagsAllowed=new Set(['funding-commitment','human-request','safety-critical','sensitive-data','high-impact-decision','child-safety','persistent-uncertainty']);
const freshRE=/\b(deadline|cutoff|cut.off|last date|fees?|salary|vacanc(?:y|ies)|eligibility|percentage|interest rate|collateral|rank|admission open|202[7-9])\b|अंतिम तारीख|अंतिम दिनांक|कटऑफ|फी किती|पगार|रिक्त पद|टक्के|पात्रता|व्याजदर|तारण|अंतिम तिथि|वेतन|प्रतिशत|पात्रता|ब्याज|जमानत/iu;
const result=(state,reply,extra={})=>({state,reply,escalate:false,delivery:'NOT SENT',...extra});
export function planGuidance({question='',language='mr',selectedProfile=null,clarifications=0,verifiedEvidence=false,researched=false,explicitHuman=false,childSafety=false}={}){
 const lang=locale(language),c=txt[lang],q=typeof question==='string'?question.trim():'';
 // Risk flags always take precedence over any supplied profile ID.
 const decision=routeQuery(q.slice(0,600));const flags=[...decision.flags];
 if(explicitHuman)flags.push('human-request');if(childSafety)flags.push('child-safety');
 if(flags.length){const reasons=[...new Set(flags)].filter(f=>flagsAllowed.has(f));return result('HUMAN REQUIRED',reasons.includes('safety-critical')||reasons.includes('child-safety')?c.safe+'\n'+c.review:c.review,{escalate:true,reasons});}
 if(!q||q.length>300)return result('CLARIFICATION NEEDED',c.clarify);
 const matches=decision.matches.filter(p=>known.has(p.id));
 const norm=v=>String(v).normalize('NFKC').trim().toLowerCase();
 const exact=matches.filter(p=>[...p.aliases,...Object.values(p.label)].some(v=>norm(v)===norm(q)));
 const chosen=selectedProfile&&matches.some(p=>p.id===selectedProfile)?selectedProfile:exact.length===1?exact[0].id:matches.length===1?matches[0].id:null;
 if(freshRE.test(q)&&!verifiedEvidence){
  if(researched&&clarifications>=2)return result('HUMAN REQUIRED',c.review,{escalate:true,reasons:['persistent-uncertainty']});
  return result('RESEARCHING',c.fresh,{profileId:chosen});
 }
 if(!matches.length){if(researched&&clarifications>=2)return result('HUMAN REQUIRED',c.review,{escalate:true,reasons:['persistent-uncertainty']});return result('CLARIFICATION NEEDED',c.clarify);}
 if(!chosen){return result('CLARIFICATION NEEDED',c.choose+'\n'+matches.map((p,i)=>`${i+1}. ${p.label[lang]}`).join('\n'),{choices:matches.map(p=>p.id)});}
 const a=profileAnswer(chosen,lang);if(!a)return result('RESEARCHING',c.fresh);
 // One action and at most one public source; no cached eligibility/deadline/loan guarantees.
 const source=a.sources.find(s=>s.kind==='official'&&typeof s.url==='string'&&s.url.startsWith('https://'))??a.sources.find(s=>s.kind==='external'&&typeof s.url==='string'&&s.url.startsWith('https://'));
 const reply=[a.title,a.overview,c.next+' '+a.action,source?source.name+': '+source.url:null,c.more].filter(Boolean).join('\n');
 return result('READY NOT SENT',reply,{profileId:chosen});
}
// Trusted sender/authorization/registry context is supplied by the server, not user text.
export function planInbound({sender,text='',language='mr',registry,verifiedTicketIds=[],optedOut=false,selectedProfile=null,clarifications=0,researched=false}={}){
 const base=route({sender,text,language,registry,verifiedTicketIds});
 if(base.kind==='invalid_sender')return result('IGNORED',null);
 if(base.kind==='opt_out')return result('OPT OUT',null,{durableAction:'RECORD_OPT_OUT'});
 if(optedOut)return result('SUPPRESSED',null);
 const safety=routeQuery(String(text).slice(0,600)).flags.includes('safety-critical');
 if(safety&&base.kind!=='verified_status')return result('SAFETY GUIDANCE',txt[locale(language)].safe,{route:base.kind});
 // First contact and status requests use safe routing. Case details require independent proof.
 if(base.kind!=='verified_status'||/^(status|ticket|स्थिती|स्थिति|स्टेटस|नमस्कार|hello|hi)$/iu.test(text.trim()))return result(base.kind==='registry_unavailable'?'RETRY':'READY NOT SENT',base.reply,{route:base.kind});
 const plan=planGuidance({question:text,language,selectedProfile,clarifications,researched});
 return {...plan,route:'guidance'};
}
export function planReceipt({ticketId,language='mr',registered=false,adultVerified=false,consented=false,optedOut=false,inServiceWindow=false}={}){
 if(!registered||!/^GS-[A-Z0-9-]{4,64}$/.test(ticketId??''))return result('NOT REGISTERED',null);
 if(!adultVerified||!consented||optedOut)return result('HOLD',null);
 if(!inServiceWindow)return result('HOLD',null,{reason:'WAIT FOR INBOUND OR APPROVED TEMPLATE'});
 return result('READY NOT SENT',`${ticketId}\n${txt[locale(language)].registered}`);
}
// Briefs contain only fixed labels and allowlisted catalog IDs; raw questions stay private.
export function exceptionBrief({ticketId,plan}){
 if(!/^GS-[A-Z0-9-]{4,64}$/.test(ticketId??'')||!plan?.escalate)return null;
 const reasons=(plan.reasons??[]).filter(r=>flagsAllowed.has(r));if(!reasons.length)return null;
 const profile=known.has(plan.profileId)?plan.profileId:'unclassified';
 return `# GyanSetu private review\n\nTicket: ${ticketId}\n\nStatus: HUMAN REQUIRED\n\nReason: ${reasons.join(', ')}\n\nPathway: ${profile}\n\nNext action: Review the original case in the restricted dashboard. Confirm the facts, prepare a concise next step, and record delivery only after evidence. Do not copy personal details into external tools.\n`;
}

