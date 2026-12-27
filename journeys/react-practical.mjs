import {createProviderQuote} from './provider-quotes.mjs?v=20261227-quotes1';
import {AUDITS} from './practical-audit.mjs?v=20261225-4';
import {CAREER_PROGRESSION} from './career-progression.mjs?v=20261225-4';
import {PILOT_SOURCES,PILOT_FEES,PILOT_CHECKS,PILOT_DIRECTORY,PILOT_PROVIDER_ELIGIBILITY,PILOT_CONVERSION_PROVIDERS,pilotTotal} from './practical-pilot.mjs?v=20261224-1';
import {safeUrl} from './journey-core.mjs';
const fmt=v=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v);
const pickFor=lang=>(en,mr,hi)=>lang==='mr'?mr:lang==='hi'?hi:en;
export function auditView(profileId,lang){
 const row=AUDITS[profileId];if(!row)return null;
 const pick=pickFor(lang);
 const labels=[pick('Eligibility and documents','पात्रता व कागदपत्रे','योग्यता और दस्तावेज़'),pick('Equipment and materials','साहित्य व उपकरणे','उपकरण और सामग्री'),pick('Hidden and recurring expenses','अतिरिक्त व नियमित खर्च','छिपे और नियमित खर्च'),pick('Provider checks and evidence','संस्था व पुरावे तपासा','संस्था और प्रमाण जाँचें')];
 return {title:pick('Before you commit: documents, equipment and full cost','प्रवेशापूर्वी: कागदपत्रे, साहित्य व संपूर्ण खर्च','प्रवेश से पहले: दस्तावेज़, उपकरण और पूरा खर्च'),note:pick('Use this checklist to request an itemised written quote. Requirements differ by provider; confirm each item before paying.','लेखी खर्चपत्रक मागण्यासाठी ही यादी वापरा. संस्थेनुसार अटी बदलतात; पैसे भरण्यापूर्वी तपासा.','लिखित खर्च विवरण माँगने के लिए यह सूची प्रयोग करें। संस्था के अनुसार नियम बदलते हैं; भुगतान से पहले पुष्टि करें.'),translationNote:pick('','सविस्तर तपासणी सध्या इंग्रजीत आहे; अधिकृत माहिती तपासा.','विस्तृत जाँच अभी अंग्रेज़ी में है; आधिकारिक जानकारी की पुष्टि करें.'),source:pick('Official resource','अधिकृत संदर्भ','आधिकारिक संदर्भ'),items:row.map((text,i)=>({label:labels[i],parts:text.split(/(https:\/\/[^\s,;)]+)/)}))};
}
export function progressionView(profileId,lang){
 const row=CAREER_PROGRESSION[profileId];if(!row)return null;
 const pick=pickFor(lang),labels=[pick('Build qualifications and evidence','पात्रता आणि पुरावे तयार करा','योग्यता और प्रमाण बनाएँ'),pick('Get real experience and progress','प्रत्यक्ष अनुभव व प्रगती','व्यावहारिक अनुभव और प्रगति'),pick('Budget until income starts','उत्पन्न सुरू होईपर्यंत खर्च','आय शुरू होने तक खर्च')];
 return {title:pick('From training to a first job or sustainable income','प्रशिक्षणापासून पहिल्या नोकरीपर्यंत किंवा उत्पन्नापर्यंत','प्रशिक्षण से पहली नौकरी या टिकाऊ आय तक'),note:pick('','सविस्तर कृती इंग्रजीत दिल्या आहेत.','विस्तृत कार्य अंग्रेज़ी में दिए गए हैं.'),items:row.map((text,i)=>({label:labels[i],text}))};
}
export const PILOT_ROWS=[['package','CPL package quoted by school (₹)'],['kit','Additional headset, books, uniform, shoes, tablet / EFB (₹)'],['monthly','Monthly housing, food, laundry and local travel (₹)'],['months','Expected months of training'],['extraSE','Additional single-engine hours beyond package'],['rateSE','Written additional single-engine rate (₹/hour)'],['extraME','Additional multi-engine hours beyond package'],['rateME','Written additional multi-engine rate (₹/hour)'],['external','Unincluded medical, exams, licences, skill checks and retests (₹)'],['other','Other costs: taxes, travel, fuel/landing, deposits, subscriptions, finance (₹)'],['contingency','Contingency reserve (%) — choose your own']];
export function pilotFieldsFor(id){
 const values=Object.fromEntries(PILOT_ROWS.map(([k])=>[k,'']));
 const fee=PILOT_FEES.find(f=>f.id===id);
 if(fee)for(const [k,v] of Object.entries({package:fee.fee,kit:fee.kit,monthly:fee.monthly}))if(v!==null)values[k]=String(v);
 return values;
}
export function practicalComponents(React){
 const h=React.createElement,F=React.Fragment;
 const ProviderQuote=createProviderQuote(React);
 const link=(label,url,key)=>{const uri=safeUrl(url);return uri?h('a',{key,href:uri,...(uri.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})},label):null};
 function AuditIntro({profileId,lang}){
  const v=auditView(profileId,lang);if(!v)return null;
  return h(F,null,h('h2',{className:'section-title'},v.title),h('p',null,v.note),v.translationNote?h('p',null,v.translationNote):null,
   h('dl',null,...v.items.map((item,i)=>h(F,{key:i},h('dt',null,item.label),h('dd',null,...item.parts.map((part,k)=>part.startsWith('https://')?link(v.source,part,k):h('span',{key:k},part)))))),h(ProviderQuote,{profileId,lang,key:profileId}));
 }
 function Progression({profileId,lang}){
  const v=progressionView(profileId,lang);if(!v)return null;
  return h(F,null,h('h3',null,v.title),v.note?h('p',null,v.note):null,h('div',{className:'progression-grid'},...v.items.map((item,i)=>h('article',{className:'progression-card',key:i},h('h4',null,item.label),h('p',null,item.text)))));
 }
 function PilotDetail(){
  const [selected,setSelected]=React.useState(''),[values,setValues]=React.useState(()=>pilotFieldsFor('')),[query,setQuery]=React.useState(''),[touched,setTouched]=React.useState(false);
  const total=pilotTotal(values),changeSchool=e=>{const id=e.target.value;setSelected(id);setValues(pilotFieldsFor(id));setTouched(true)};
  const sources=[['DGCA all flying schools and bases (11 Nov 2026)',PILOT_SOURCES.directory],['April 2026 official grades',PILOT_SOURCES.ranking],['Aircraft Rules – CPL eligibility',PILOT_SOURCES.licence],['Foreign licence conversion CAR',PILOT_SOURCES.conversion],['DGCA trainee agreement guidelines – 5 Oct 2026',PILOT_SOURCES.agreement],['eGCA',PILOT_SOURCES.egca],['DGCA examinations',PILOT_SOURCES.exams],['IGRUA selection criteria',PILOT_SOURCES.igruaEligibility],['Chimes course eligibility',PILOT_SOURCES.chimesEligibility]];
  const providers=(rows,label)=>rows.map(([name,body,url],i)=>h(F,{key:label+'-'+i},h('h4',null,name),h('p',null,body),link(label,url)));
  return h(F,null,h('h3',null,'Complete Indian CPL and foreign licence conversion checklist'),
   ...PILOT_CHECKS.map(([title,body],i)=>h(F,{key:'check'+i},h('h4',null,title),h('p',null,body))),
   h('ul',null,...sources.map(([title,url],i)=>h('li',{key:i},link(title,url)))),
   h('h3',null,'School-specific entry criteria — four verified examples'),...providers(PILOT_PROVIDER_ELIGIBILITY,'Eligibility page'),
   h('h3',null,'Conversion-specific programmes in India and overseas'),h('p',null,'These providers publish conversion-oriented programmes; this is not a ranking or guarantee of acceptance. Ask for verified recent conversion outcomes, written costs and current approvals.'),...providers(PILOT_CONVERSION_PROVIDERS,'Official programme page'),
   h('h3',null,'Published CPL packages (INR) — not final graduate expenditure'),
   h('ul',null,...PILOT_FEES.map(f=>h('li',{key:f.id},h('strong',null,f.name+' — '+fmt(f.fee)),h('p',null,f.detail),link('Original school fee disclosure',f.source)))),
   h('h3',null,'Your real budget: quoted fee + personal and variable costs'),h('p',null,'Select a school to load only disclosed amounts. Enter the missing amounts from your written offer. Enter zero only for confirmed included or not-applicable items. These are planning totals, not guaranteed or observed graduate invoices.'),
   h('label',null,'Compare a school: ',h('select',{value:selected,onChange:changeSchool,style:{maxWidth:'100%'}},h('option',{value:''},'Custom / manual'),...PILOT_FEES.map(f=>h('option',{key:f.id,value:f.id},f.name)))),
   h('div',{className:'record-body'},...PILOT_ROWS.map(([k,label])=>h('p',{key:k},h('label',{htmlFor:'pilot-'+k},label+' '),h('input',{id:'pilot-'+k,type:'number',min:'0',step:'any',inputMode:'decimal',max:k==='contingency'?'100':undefined,placeholder:'Enter amount',value:values[k],onChange:e=>{setTouched(true);setValues(v=>({...v,[k]:e.target.value}))}})))),
   h('p',{'aria-live':'polite'},total?'Estimated outlay before reserve: '+fmt(total.subtotal)+' · With reserve: '+fmt(total.total):touched?'Fill all fields with non-negative numbers (reserve 0–100%). No total calculated from missing amounts.':'Fill every field to calculate.'),
   h('details',{className:'record'},h('summary',null,'Browse 42 listed flying organisations — historical DGCA grades, current status must be checked'),h('p',null,'Directory dated 11 November 2026; grades are April 2026 (not a current recommendation). Open the official directory for validity, fleet and operating remarks. Request programme-specific eligibility and fees; unquoted school fees are not invented.'),
    h('input',{type:'search',placeholder:'Filter by flying school, city or state','aria-label':'Filter flying schools',value:query,onChange:e=>setQuery(e.target.value)}),
    h('ul',null,...PILOT_DIRECTORY.filter(x=>x.join(' ').toLowerCase().includes(query.toLowerCase().trim())).map(([name,region,grade,url],i)=>h('li',{key:i},link(name,url),h('span',null,' — '+region+' · '+grade+' · '+(PILOT_FEES.some(f=>f.name.includes(name))?'Published fee above':'Request current written fee')))))));
 }
 return {AuditIntro,Progression,PilotDetail};
}

