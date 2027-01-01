// Read-only evidence inventory. Historical observations are not live eligibility.
// Never refresh a review date or overwrite source data from this report.
import { FEE_QUOTES, NATIONAL_COST_RECORDS } from '../institutions/fee-evidence.mjs';
import { DOMESTIC_ADMISSIONS } from '../institutions/domestic-admissions.mjs';
import { INTERNATIONAL } from '../institutions/international-programmes.mjs';
import { OFFICIAL_CONTACTS } from '../institutions/official-contacts.mjs';
import { RANKS } from '../institutions/comedk-ranks.mjs';
import { EDUCATION_EVIDENCE } from '../journeys/enrichment-education.mjs';
import { LIVELIHOOD_EVIDENCE } from '../journeys/enrichment-livelihood.mjs';
import { EDUCATION_GAP } from '../journeys/education-gap.mjs';
import { LIVELIHOOD_GAP } from '../journeys/livelihood-gap.mjs';
import { CAREER_EVIDENCE_2026 } from '../journeys/career-evidence-2026.mjs';
import { LOAN_TERMS } from '../journeys/loan-terms.mjs';
import { EXAM_PACKS, SCHOLARSHIP_ROUTES } from '../journeys/exam-scholarship.mjs';
import { pathToFileURL } from 'node:url';

export function cycle(date) {
  const year=date.getUTCFullYear()-(date.getUTCMonth()<6?1:0);
  return year+'-'+String(year+1).slice(-2);
}
export function classify(r, date, type) {
  const source=r.source??r.url;
  let validSource=false;
  try { const u=new URL(source);validSource=u.protocol==='https:'&&!u.username&&!u.password; } catch {}
  const current=cycle(date), year=String(r.year??'');
  const academic=/^\d{4}-\d{2}$/.test(year)?year:null;
  let review='not-dated';
  if(r.reviewed && /^\d{4}-\d{2}-\d{2}$/.test(r.reviewed)){
    const age=Math.floor((date-Date.parse(r.reviewed))/86400000);
    review=Number.isFinite(age)&&age>=0?(age>90?'review-due':'recent-review'):'invalid-review-date';
  }
  return {validSource,cycle:academic?academic<current?'prior-cycle':academic===current?'current-cycle':'future-cycle':'not-stated',review,
    action:!validSource?'fix-source':type==='historical'?'retain-historical-label':academic&&academic<current?'find-current-cycle':review==='review-due'||review==='not-dated'||review==='invalid-review-date'?'check-published-source':'no-review-flag'};
}
export function summarize(rows,date,type='live') {
  const result={records:rows.length,sourceCount:0,sourceMissing:0,cycle:{},review:{},actions:{},regions:{},sampleReviewQueue:[]};
  const sources=new Set();
  for(const r of rows){
    const c=classify(r,date,type==='mixed'&&['case','outcome'].includes(r.kind)?'historical':type==='mixed'?'live':type);
    const region=r.state||r.country||r.pathway||'not-stated';
    for(const [bucket,key] of [[result.cycle,c.cycle],[result.review,c.review],[result.actions,c.action],[result.regions,region]])bucket[key]=(bucket[key]||0)+1;
    if(c.validSource)sources.add((r.source??r.url).split('#')[0]);else result.sourceMissing++;
    if(c.action!=='no-review-flag'&&c.action!=='retain-historical-label'&&result.sampleReviewQueue.length<25)
      result.sampleReviewQueue.push({label:r.id||r.institution||r.name?.en||r.name||r.pathway||r.title?.en||'record',action:c.action,source:c.validSource?r.source??r.url:null});
  }
  result.sourceCount=sources.size;
  return result;
}
const pathways=(o)=>Object.entries(o).flatMap(([pathway,rows])=>rows.map(r=>({...r,pathway})));
export function buildReport(date=new Date()){
  const outcome=[...pathways(EDUCATION_EVIDENCE),...pathways(LIVELIHOOD_EVIDENCE),...pathways(EDUCATION_GAP),...pathways(LIVELIHOOD_GAP),...pathways(CAREER_EVIDENCE_2026)];
  const exams=Object.entries(EXAM_PACKS).flatMap(([id,p])=>p.links.map(r=>({...r,id})));
  const scholarships=SCHOLARSHIP_ROUTES.flatMap(s=>s.refs.map(r=>({...r,name:s.name})));
  return {generatedAt:date.toISOString(),referenceCycle:cycle(date),notes:[
    'Counts refer to repository-embedded observations, not unique institutions or national coverage; pathway evidence can repeat across routes.',
    'Bulk Maharashtra FRA and COMEDK remote snapshots are not included in this static report.',
    'A publication year is not a review date. Unknown dates are queued, never invented.',
    'Historical ranks/outcomes are retained with scope; no claim of future admission or employment.',
    'No network calls, applicant data, or automated content changes.'
  ],datasets:{
    embeddedFees:summarize(FEE_QUOTES,date),otherCostSchedules:summarize(NATIONAL_COST_RECORDS,date),domesticAdmissions:summarize(DOMESTIC_ADMISSIONS,date),internationalAdmissions:summarize(INTERNATIONAL,date),officialContacts:summarize(OFFICIAL_CONTACTS,date),
    comedkHistoricalRanks:summarize(RANKS,date,'historical'),pathwayEvidence:summarize(outcome,date,'mixed'),loanTerms:summarize(LOAN_TERMS,date),examReferences:summarize(exams,date),scholarshipReferences:summarize(scholarships,date)
  },pathwayEvidenceKeys:[...new Set(outcome.map(r=>r.pathway))].sort(),examPackCount:Object.keys(EXAM_PACKS).length,scholarshipRouteCount:SCHOLARSHIP_ROUTES.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(buildReport(),null,2));
