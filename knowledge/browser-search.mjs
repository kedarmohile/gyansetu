import {GROUPS,PROFILES,SOURCES,profileAnswer} from './engine.mjs';
import {riskFlags} from '../guidance-engine.mjs';
import {LEARNER_ALIASES,DIRECT_JOURNEYS,DIRECT_LABELS,DIRECT_TOOLS} from './search-aliases.mjs?v=20270101-language5';
export {GROUPS,PROFILES,SOURCES,profileAnswer};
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
 // Keep exact, allowlisted routes distinct when learners compare branches.
 const findDirect=text=>Object.entries(DIRECT_JOURNEYS).filter(([,a])=>a.some(x=>match(text,x))).map(([id])=>({id,label:DIRECT_LABELS[id]}));
 const tools=q.length<=300?DIRECT_TOOLS.filter(t=>t.aliases.some(a=>match(safeText,a))).map(({id,href,label})=>({id,href,label})):[];
 const journeys=q.length<=300?[...findDirect(safeText),...tools]:[];
 const separator=/\b(?:vs|versus|compare|or|and)\b|तुलना|फरक|\s(?:किंवा|आणि|या|और)\s|[?;,]/;
 if(journeys.length){
  const parts=safeText.split(separator).filter(x=>x.trim()&&!findDirect(x).length&&!DIRECT_TOOLS.some(t=>t.aliases.some(a=>match(x,a))));
  const matches=[...new Map(parts.flatMap(searchProfiles).filter(p=>p.id!=='engineer').map(p=>[p.id,p])).values()].slice(0,3);
  if(journeys.length>1||matches.length)return {mode:'direct-options',flags:[],matches,journeys};
  return {mode:'direct',flags:[],matches:[],journey:journeys[0]};
 }
 const matches=searchProfiles(q);
 return {mode:matches.length?'select':'clarify',flags:[],matches};
}
