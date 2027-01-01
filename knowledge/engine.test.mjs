import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GROUPS,PROFILES,SOURCES,routeQuery,profileAnswer,resolutionState,makeReference} from './engine.mjs';
import {NOTICES,freshNotices} from './notices.mjs';
const langs=['en','mr','hi'];
test('catalog unique, every known pathway localized with valid source and action',()=>{
 assert.equal(new Set(PROFILES.map(x=>x.id)).size,PROFILES.length);
 assert(PROFILES.length>=67);
 for(const p of PROFILES){
  assert(GROUPS.some(g=>g.id===p.group),p.id);
  assert(p.sources.length>=1&&p.sources.every(s=>SOURCES[s]),p.id);
  for(const lang of langs){const answer=profileAnswer(p.id,lang);assert(answer.title.length>2&&answer.overview.length>20&&answer.action.length>20,p.id+' '+lang);assert(answer.sources.length);}
 }
});
const examples=[
 ['science stream','science'],['Commerce','commerce'],['Arts','arts'],['मला पायलट व्हायचे आहे','pilot'],['Doctor','doctor'],['Engineer','engineer'],['collector vs professor','collector-professor'],['मला जिल्हाधिकारी व्हायचे आहे','collector'],['मला प्रोफेसर बनना है','professor'],['JEE Main','jee'],['NEET','neet'],['MHT-CET','mhtcet'],['UPSC','upsc'],['MPSC','mpsc'],['government jobs','ssc'],['railway jobs','railway'],['IBPS','bank'],['BSc agriculture near Chandgad','bsc-agri'],['माती परीक्षण कसे करावे','soil'],['precision agriculture','agritech'],['exporter','export'],['grow business','business'],['JCB','machinery'],['loan','funding'],['WeMakeScholars','abroad'],['scholarship','scholarship'],['resume','resume'],['English','english'],['GenAI','genai'],['hotel management','hotel'],['tourism','tourism'],['adventure sports','adventure-career'],['merchant navy','merchant-navy'],['business setup','business-setup'],['tech startup','tech-startup'],['military','military'],['PhD','phd'],['IIT','iit'],['IIM','iim'],['UGC-NET','net'],['मर्चंट नेव्ही','merchant-navy'],['साहसिक खेल','adventure-career'],['पीएचडी','phd'],['निर्यात','export'],['बायोडाटा','resume'],['शिक्षक','teacher'],['पालक','parent']
];
for(const [text,id]of examples)test('route: '+text,()=>assert.equal(routeQuery(text).matches[0]?.id,id));
test('unrecognized queries clarify, not default escalation',()=>assert.equal(routeQuery('unknown unrelated unique topic').mode,'clarify'));
test('risk cases require review without suggesting a routine profile',()=>{for(const q of ['Please pay my fee','pesticide dose','here is my Aadhaar number','I want to talk to a human','माणसाशी बोल','आत्महत्या']){const x=routeQuery(q);assert.equal(x.mode,'review',q);assert.equal(x.matches.length,0);}});
test('no auto-resolved status without confirmation',()=>{assert.equal(resolutionState('resolved',[]),'READY NOT SENT');assert.equal(resolutionState('resolved',[],'confirmed'),'RESOLVED');assert.equal(resolutionState('guidance',[],'sent'),'GUIDANCE SENT');assert.equal(resolutionState('unknown'),'CLARIFICATION NEEDED');assert.equal(resolutionState('needs-evidence'),'RESEARCHING');assert.equal(resolutionState('guidance',['funding-commitment']),'HUMAN REQUIRED');});
test('dated notices expire and do not reappear',()=>{assert(NOTICES.length>=3);const n=NOTICES[0];assert(freshNotices('defence',Date.parse('2026-12-21T12:00:00+05:30')).some(x=>x.id===n.id));assert(!freshNotices('defence',Date.parse('2026-12-23T00:00:00+05:30')).some(x=>x.id===n.id));for(const item of NOTICES){assert(SOURCES[item.source]);assert(Date.parse(item.expires)<Date.parse(item.deadline||item.eventDate));}});
test('browser reference is fixed-format, no private input',()=>assert.equal(makeReference(Uint8Array.from([0,16,32,64,128,255])),'GS-0010204080FF'));
test('source registry contains only relative project links or HTTPS',()=>{for(const s of Object.values(SOURCES))assert(s.kind==='project'||s.url.startsWith('https://'));});

import {routeQuery as browserRouteQuery} from './browser-search.mjs';
// Rural learners commonly speak or type Roman Marathi/Hindi and mixed-language questions.
const learnerExamples=[
 ['mala pilot banaycha aahe','pilot'],['mala vaimanik vhayche aahe','pilot'],
 ['dasavi nantar kay karu','after10'],['barahvi ke baad kya kare','after12'],
 ['shishyavrutti kashi milel','scholarship'],['sarkari naukri pahije','ssc'],
 ['mati tapasni kashi karavi','soil'],['jilhadhikari kasa banaycha','collector'],
 ['pardeshat shikshan kase ghayche','abroad'],['IELTS score 7','abroad'],
 ['college sujva','college'],['niryat kasa suru karu','export'],
 ['police bharti','police'],['ingraji bolayla shikaycha','english'],
 ['cabin crew course fees','cabin-crew'],['narsing','nurse'],
 ['scholership','scholarship'],['education loan','funding'],
 ['mhtcet preparation','mhtcet'],['merchant-navy fees','merchant-navy'],
 ['gmat preparation','abroad']
];
for(const [q,id] of learnerExamples)test('mixed language route: '+q,()=>assert.equal(browserRouteQuery(q).matches[0]?.id,id));
test('punctuated risk requests stay in private review and never select',()=>{
 for(const q of ['pesticide-dose for farming','bank-account number for education loan','talk-to-a-human about pilot','pay-for-me scholarship']){
  const x=browserRouteQuery(q);assert.equal(x.mode,'review',q);assert.equal(x.matches.length,0);
 }
});
test('unrelated short strings and English words are not forced to a pathway',()=>{
 for(const q of ['capital of Brazil','paint my wall','say hello','cat food','gmathematics','pilotage']){
  const x=browserRouteQuery(q);assert.equal(x.mode,'clarify',q);
 }
});

test('specialised routes resolve to exact allowlisted journeys without guessing',()=>{
 for(const [q,id] of [['software-engineering','computer-science'],['civil engineer fees','civil-engineering'],['mechanical engineering','mechanical-engineering'],['electronics engineering','electronics-engineering'],['data science','ai-data-science']]){
 const x=browserRouteQuery(q);assert.equal(x.mode,'direct',q);assert.equal(x.journey.id,id);for(const l of langs)assert(x.journey.label[l]);
 }
 assert.notEqual(browserRouteQuery('civil engineer vs software engineer').mode,'direct');
 assert.equal(browserRouteQuery('pay-for-me software engineering').mode,'review');
});

test('specific engineering search in Marathi, Hindi and common abbreviations',()=>{
 for(const [q,id] of [['CSE fees','computer-science'],['स्थापत्य अभियांत्रिकी','civil-engineering'],['मैकेनिकल इंजीनियरिंग','mechanical-engineering'],['ECE admission','electronics-engineering'],['डेटा साइंस','ai-data-science'],['civil engineering fees and hostel','civil-engineering']]){
  const x=browserRouteQuery(q);assert.equal(x.mode,'direct',q);assert.equal(x.journey.id,id);
 }
});
test('specific engineering comparisons preserve both choices, including general alternative',()=>{
 for(const [q,ids] of [['civil engineer vs software engineer',['civil-engineering','computer-science']],['स्थापत्य अभियांत्रिकी आणि यांत्रिक अभियांत्रिकी',['civil-engineering','mechanical-engineering']],['ECE or CSE',['electronics-engineering','computer-science']]]){
  const x=browserRouteQuery(q);assert.equal(x.mode,'direct-options',q);assert.deepEqual(new Set(x.journeys.map(j=>j.id)),new Set(ids));
 }
 const mixed=browserRouteQuery('civil engineering vs doctor');assert.equal(mixed.mode,'direct-options');assert.equal(mixed.journeys[0].id,'civil-engineering');assert(mixed.matches.some(p=>p.id==='doctor'));
 assert.equal(browserRouteQuery('civil engineering vs doctor and give me loan').mode,'review');
});


test('explicit resource search routes to public tools in three languages',()=>{
 for(const [href,queries] of [['institutions/explore.html',['college finder','गुणांनुसार कॉलेज','अंकों के अनुसार कॉलेज']],['institutions/directory.html',['school search','शाळा शोधा','स्कूल खोजें']],['fees.html',['total study cost','शिक्षणाचा एकूण खर्च','फीस कैलकुलेटर']],['opportunities.html',['exam calendar','अर्जाची अंतिम तारीख','आवेदन की अंतिम तिथि']]])for(const q of queries){const r=browserRouteQuery(q);assert.equal(r.mode,'direct',q);assert.equal(r.journey.href,href);assert(!r.journey.href.includes('?'));for(const l of langs)assert(r.journey.label[l]);}
});
test('resource search preserves specialized pathway, unrelated query and risk review',()=>{
 const r=browserRouteQuery('CSE college finder');assert.equal(r.mode,'direct-options');assert(r.journeys.some(j=>j.id==='computer-science'));assert(r.journeys.some(j=>j.href==='institutions/explore.html'));
 assert.equal(browserRouteQuery('loan approval fee calculator').mode,'review');
 assert.equal(browserRouteQuery('aadhaar school search').mode,'review');
 assert.equal(browserRouteQuery('paint my wall').mode,'clarify');
});


test('resource routes ignore identifying query text and retain review priority',()=>{
 const result=browserRouteQuery('school finder near 416509');assert.equal(result.journey.href,'institutions/directory.html');assert(!JSON.stringify(result).includes('416509'));
 assert.equal(browserRouteQuery('bank details for college finder').mode,'review');
 assert.notEqual(browserRouteQuery('fee calculator '+ 'x'.repeat(301)).mode,'direct');
});


test('learner application calendar wording routes to the existing public resource',()=>{
 for(const q of ['application calendar','college application calendar','admissions calendar','opportunity calendar','अर्ज दिनदर्शिका','अर्जाचे वेळापत्रक','आवेदन कैलेंडर','प्रवेश आवेदन कैलेंडर']){
  const r=browserRouteQuery(q);assert.equal(r.mode,'direct',q);assert.equal(r.journey.href,'opportunities.html',q);assert(!JSON.stringify(r).includes(q));
 }
 assert.equal(browserRouteQuery('bank details application calendar').mode,'review');
});
