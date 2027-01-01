import {GROUPS,PROFILES} from './catalog.mjs';
import {SOURCES,sourceLinks} from './sources.mjs';
import {freshNotices} from './notices.mjs';
import {riskFlags} from '../guidance-engine.mjs';
import {LEARNER_ALIASES,DIRECT_JOURNEYS,DIRECT_LABELS} from './search-aliases.mjs';
export {GROUPS,PROFILES,SOURCES};
const normal=s=>String(s??'').normalize('NFKC').toLowerCase().trim();
const match=(q,a)=>{
 const n=normal(a);
 if(n.length<2)return false;
 if(/^[a-z0-9 .-]+$/i.test(n))return new RegExp('(?:^|[^a-z0-9])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|[^a-z0-9])','i').test(q);
 return q.includes(n);
};
export function searchProfiles(query){
 const q=normal(query); if(!q||q.length>300)return [];
 const spaced=q.replace(/[-_./]+/g,' ').replace(/\s+/g,' ').trim();
 return PROFILES.map(p=>{
  let score=0;
  for(const alias of [...p.aliases,...Object.values(p.label),...(LEARNER_ALIASES[p.id]??[])]) {
   if(match(q,alias)||match(spaced,normal(alias).replace(/[-_./]+/g,' ').replace(/\s+/g,' ')))score=Math.max(score,normal(alias).length*2);
  }
  return {p,score};
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.p);
}
const RISK_EXTRA=[
 ['safety-critical',['chemical dose','pesticide dosage','suicide','self harm','आत्महत्या','विष','कीटकनाशक किती','ज़हर','घायल']],
 ['funding-commitment',['pay my fee','pay for me','loan approval','give me loan','कर्ज मंजूर','फी भरून द्या','पैसे भेजें']],
 ['sensitive-data',['otp','पासवर्ड','पासपोर्ट नंबर','aadhaar','आधार क्रमांक','आधार कार्ड','bank details','बँक खाते']],
 ['human-request',['talk to a person','talk to a human','talk to human','staff','मानवी मदत','माणसाशी बोल','व्यक्ति से बात']]
];
export function routeQuery(query){
 const q=normal(query);
 const safeText=q.replace(/[-_./]+/g,' ').replace(/\s+/g,' ').trim();
 const flags=[...riskFlags(q),...riskFlags(safeText),...RISK_EXTRA.filter(([,a])=>a.some(x=>match(q,x)||match(safeText,x))).map(([f])=>f)];
 if(flags.length)return {mode:'review',flags:[...new Set(flags)],matches:[]};
 // Only known specialised pages, and never choose for ambiguous comparisons.
 const direct=q.length<=300?Object.entries(DIRECT_JOURNEYS).filter(([,a])=>a.some(x=>match(safeText,x))):[];
 if(direct.length===1&&!/\b(vs|versus|compare|or|and)\b|तुलना|फरक/.test(safeText)){
   const id=direct[0][0];return {mode:'direct',flags:[],matches:[],journey:{id,label:DIRECT_LABELS[id]}};
 }
 const matches=searchProfiles(q);
 return {mode:matches.length?'select':'clarify',flags:[],matches};
}
export function profileAnswer(id,lang='mr',now=Date.now()){
 const p=PROFILES.find(x=>x.id===id); if(!p)return null;
 const locale=['mr','hi','en'].includes(lang)?lang:'mr';
 return {id,title:p.label[locale],overview:p.overview[locale],action:p.action[locale],sources:sourceLinks(p.sources),notices:freshNotices(id,now),cache:'general guidance; current criteria require official notice',reviewed:p.reviewed};
}
export function resolutionState(outcome,flags=[],delivery='not-sent'){
 if(flags.length||outcome==='human-required')return 'HUMAN REQUIRED';
 if(outcome==='unknown'||outcome==='needs-context')return 'CLARIFICATION NEEDED';
 if(outcome==='needs-evidence')return 'RESEARCHING';
 if(outcome==='resolved'&&delivery==='confirmed')return 'RESOLVED';
 if(outcome==='guidance'&&delivery==='sent')return 'GUIDANCE SENT';
 return 'READY NOT SENT';
}
export function makeReference(bytes){
 if(!bytes||bytes.length!==6)throw new Error('Six random bytes required');
 return 'GS-'+Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
}
