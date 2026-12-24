// Admission evidence is scoped to an exam, category, programme, year and route.
export const EXAMS={
 board:{label:'Class 10 / 12 percentage',max:100,min:0},gpa:{label:'GPA (4-point scale)',max:4,min:0},cgpa:{label:'CGPA (10-point scale)',max:10,min:0},
 comedk:{label:'COMEDK rank',max:10000000,min:1,rank:true},jeeMain:{label:'JEE Main rank',max:10000000,min:1,rank:true},jeeAdvanced:{label:'JEE Advanced rank',max:10000000,min:1,rank:true},kcet:{label:'KCET rank',max:10000000,min:1,rank:true},mhtcet:{label:'MHT-CET percentile',max:100,min:0},neetRank:{label:'NEET UG rank',max:10000000,min:1,rank:true},neet:{label:'NEET UG marks',max:720,min:0},cuet:{label:'CUET score (subject-specific)',max:null,min:0},cat:{label:'CAT percentile',max:100,min:0},mat:{label:'MAT composite score',max:800,min:200},clat:{label:'CLAT rank',max:10000000,min:1,rank:true},nata:{label:'NATA score',max:200,min:0},gate:{label:'GATE score',max:1000,min:0},ielts:{label:'IELTS Academic overall band',max:9,min:0},toefl:{label:'TOEFL iBT (1–6 scale)',max:6,min:1},toeflLegacy:{label:'TOEFL iBT (0–120 legacy scale)',max:120,min:0},gmat:{label:'GMAT (current 205–805 scale)',max:805,min:205},greQuant:{label:'GRE quantitative score',max:170,min:130},gre:{label:'GRE combined verbal + quantitative',max:340,min:260},sat:{label:'SAT total score',max:1600,min:400},mcat:{label:'MCAT total score',max:528,min:472},pte:{label:'PTE Academic score',max:90,min:10},act:{label:'ACT composite score',max:36,min:1}
};
const sets={
 engineering:/engineer|computer.science|artificial.intelligence|data.science|technology|b\.?(?:e|tech)\b|robotics/i,
 medical:/mbbs|bds|medicine|medical|dentistry|ayush|bams|bhms/i,
 nursing:/nurs|physiotherap|pharmacy|paramedic|allied.health/i,
 business:/mba|management|commerce|b\.?(?:com|ba)\b|account|finance|business/i,
 sciences:/b\.?\s*sc|science|mathematics|physics|chemistry|biology/i,
 arts:/humanities|arts|social.science|psychology|history|language|bachelor.of.arts/i,
 law:/law|llb|llm|legal/i, agriculture:/agri|veterinary|horticulture|soil|dairy/i,
 architecture:/architecture|design|planning/i, skills:/diploma|vocational|industrial.training|iti\b|apprentice/i,
 hospitality:/hotel|hospitality|tourism|culinary|chef/i, aviation:/aviation|pilot|aerospace|aeronautic|merchant.navy|marine/i,
 research:/phd|doctorate|research|m\.?(?:sc|tech)|master/i,
 school:/class.1[012]|junior.college|secondary|school/i
};
export const STREAMS={all:'All programmes',engineering:'Engineering & technology',medical:'Medicine & dentistry',nursing:'Nursing & allied health',business:'Commerce & management',sciences:'Science',arts:'Arts & humanities',law:'Law',agriculture:'Agriculture & veterinary',architecture:'Architecture & design',skills:'Diploma & vocational',hospitality:'Hospitality & tourism',aviation:'Aviation & maritime',research:'Postgraduate & research',school:'School & junior college',international:'International study'};
const byStream={all:Object.keys(EXAMS),engineering:['board','comedk','jeeMain','jeeAdvanced','kcet','mhtcet','gate'],medical:['board','neet','neetRank','mcat'],nursing:['board','neet','neetRank','cuet'],business:['board','gpa','cgpa','cat','mat','cuet','gmat','gre','greQuant'],sciences:['board','cuet','gpa','cgpa','gate'],arts:['board','cuet','gpa','cgpa'],law:['board','clat','cuet'],agriculture:['board','kcet','mhtcet','cuet','neetRank'],architecture:['board','nata','jeeMain','comedk'],skills:['board'],hospitality:['board','cuet'],aviation:['board','ielts'],research:['gpa','cgpa','gate','gre','ielts'],school:['board'],international:['board','gpa','cgpa','ielts','toefl','toeflLegacy','pte','gmat','gre','greQuant','sat','act','mcat']};
export const examsFor=stream=>byStream[stream]||byStream.all;
export function streamFor(id=''){
 const rules=[['international',/abroad|international|overseas/],['engineering',/engineer|jee|iit|computer-science|ai-data|genai|mhtcet/],['medical',/doctor|neet|dentist/],['nursing',/nurs|pharma|physio/],['business',/commerce|iim|\bca\b|account|mba|business|startup|export/],['agriculture',/agri|farm|soil|dairy|veterinary/],['architecture',/architecture|design/],['law',/law/],['hospitality',/hotel|tourism|chef|events/],['aviation',/pilot|merchant-navy|cabin-crew/],['research',/phd|professor|scientist|\bnet\b/],['skills',/polytechnic|iti|machinery|apprentice/],['school',/after10|fyjc|school/],['sciences',/science/],['arts',/arts/]];
 return rules.find(([,r])=>r.test(id))?.[0]||'all';
}
export const numeric=v=>v===null||v===undefined||String(v).trim()===''?null:Number(v);
export function validScore(exam,v){const e=EXAMS[exam],x=numeric(v);return !!e&&x!==null&&Number.isFinite(x)&&x>=e.min&&(e.max===null||x<=e.max)&&(!e.rank||Number.isInteger(x))}
export function scoreStatus(row,f){
 if(!f.exam||numeric(f.score)===null)return 'not-entered';
 if(!validScore(f.exam,f.score))return 'invalid';
 const val=Number(f.score);
 if(f.exam==='comedk'){
  const r=row.ranks?.find(x=>x.category===f.category);
  return r?val<=r.rank?'historical-match':'outside-historical':'unknown';
 }
 const rule=row.requirements?.find(r=>r.exam===f.exam);
 if(!rule)return 'unknown';
 if(val<rule.min)return 'below-minimum';
 if(rule.partial)return 'incomplete';
 if(rule.components){
  for(const [k,min] of Object.entries(rule.components)){
   const v=numeric(f.components?.[k]);
   if(v!==null&&Number.isFinite(v)&&v<min)return 'below-minimum';
  }
  if(Object.keys(rule.components).some(k=>{const v=numeric(f.components?.[k]);const max=f.exam==='toeflLegacy'?30:f.exam==='toefl'?6:9;return v===null||!Number.isFinite(v)||v<(f.exam==='toefl'?1:0)||v>max}))return 'incomplete';
 }
 return 'minimum-met';
}
export const MATCHES=new Set(['historical-match','minimum-met']);
export function filterRows(rows,f){
 const q=(f.query||'').trim().toLowerCase();const budget=numeric(f.budget);
 return rows.filter(r=>{
  if(f.country&&r.country!==f.country)return false;
  if(f.state&&r.state!==f.state)return false;
  if(f.stream&&f.stream!=='all'&&(f.stream==='international'?r.country==='India':!sets[f.stream]?.test(r.program)))return false;
  if(q&&!([r.institution,r.program,r.route,r.state,r.country].join(' ').toLowerCase().includes(q)))return false;
  if(budget!==null&&Number.isFinite(budget)){
   if(r.country!=='India'||!Number.isFinite(r.amount)){if(!f.includeUnknownFee)return false}
   else if(r.amount>budget)return false;
  }
  const s=scoreStatus(r,f);
  if(f.onlyMatches&&!MATCHES.has(s))return false;
  if(!f.includeBelow&&['below-minimum','outside-historical'].includes(s))return false;
  return true;
 }).sort((a,b)=>Number(MATCHES.has(scoreStatus(b,f)))-Number(MATCHES.has(scoreStatus(a,f)))||(f.sort==='fee'?(a.amount??Infinity)-(b.amount??Infinity):a.institution.localeCompare(b.institution)));
}
export function assembleRows(fees,ranks=[],international=[]){
 const index=new Map();
 for(const rank of ranks){const key=rank.code+'|'+rank.courseCode;const arr=index.get(key)||[];arr.push(rank);index.set(key,arr)}
 return [...fees.map(r=>({...r,country:'India',ranks:r.code&&r.courseCode?index.get(r.code+'|'+r.courseCode)||[]:[]})),...international];
}
