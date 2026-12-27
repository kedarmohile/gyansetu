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

test('NSP current-cycle notices have a bounded same-day freshness and never imply verification extension',()=>{
 const ids=['nsp-aicte-pragati','nsp-aicte-saksham','nsp-aicte-swanath','nsp-ugc-pg','nsp-csss','nsp-icar'];
 const on=freshNotices('scholarship',Date.parse('2026-12-27T18:00:00+05:30'));
 for(const id of ids){const item=on.find(n=>n.id===id);assert(item);assert.equal(item.deadline,'2026-12-31');assert.equal(item.source,'nsp');assert(!freshNotices('scholarship',Date.parse('2026-12-28T00:00:00+05:30')).some(n=>n.id===id));}
});
