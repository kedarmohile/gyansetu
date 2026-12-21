// Read-only public source availability check. No scraping, signing in, or rewriting facts.
// Use exact curated HTTPS destinations. No requests to applicants, form or WhatsApp.
import {SOURCES,DIRECTORY_REVIEWED} from '../knowledge/sources.mjs';
import {NOTICES} from '../knowledge/notices.mjs';
import {COLLEGES,CUTOFFS,ROUTES} from '../knowledge/enrichment/study/regional.mjs';
import {SCHOLARSHIPS,LOANS,GOV_FUNDING,WMS,PORTALS} from '../knowledge/enrichment/study/support.mjs';
const checkedAt=new Date().toISOString();
const mode=process.argv.includes('--weekly')?'weekly':'daily';
const chosen=Object.entries(SOURCES).filter(([,s])=>s.kind==='official'&&(s.cadence==='daily'||mode==='weekly'&&s.cadence==='weekly'));
// Deduplicate PDF page anchors and route directory URLs. Do not download or republish documents.
if(mode==='weekly'){
 const urls=new Set(chosen.map(([,s])=>s.url.split('#')[0]));
 for(const [id,url] of [...COLLEGES.map(c=>['regional-'+c.id,c.evidence.url]),...CUTOFFS.map(c=>['regional-cap-'+c.college,c.evidence.url]),...Object.entries(ROUTES).map(([id,r])=>['regional-route-'+id,r.url]),...SCHOLARSHIPS.map(x=>['scheme-'+x.id,x.source.url]),...LOANS.map(x=>['loan-'+x.id,x.source.url]),...GOV_FUNDING.map(x=>['government-'+x.id,x.source.url]),...Object.entries(PORTALS).map(([id,x])=>['support-portal-'+id,x.url]),['wms-roster',WMS.roster.url],['wms-intake',WMS.intake.url]]){
  const base=url.split('#')[0];if(urls.has(base))continue;urls.add(base);chosen.push([id,{url:base}]);
 }
}
async function check([id,s]){
 if(!s.url.startsWith('https://'))return {id,state:'unsupported'};
 try {
  // HEAD only, no redirect following: redirects require manual source revalidation.
  const response=await fetch(s.url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'GyanSetuSourceCheck/1.0 (public link availability; no scraping)'}});
  const state=response.ok?'reachable':response.status>=300&&response.status<400?'redirect-review':response.status===405||response.status===403||response.status===429?'manual-check':'unavailable';
  return {id,state,status:response.status,lastModified:response.headers.get('last-modified')||null};
 }catch{return {id,state:'manual-check'};}
}
let out=[];
for(let i=0;i<chosen.length;i+=3)out.push(...await Promise.all(chosen.slice(i,i+3).map(check)));
console.log(JSON.stringify({checkedAt,directoryReviewed:DIRECTORY_REVIEWED,mode,sourceChecks:out,expiredNoticeIds:NOTICES.filter(n=>Date.parse(n.expires)<=Date.now()).map(n=>n.id),note:'Reachability is not evidence verification. Do not refresh dates or declare an opening automatically.'},null,2));
