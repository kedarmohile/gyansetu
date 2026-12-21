// Read-only public source availability check. No scraping, signing in, or rewriting facts.
// Use exact curated HTTPS destinations. No requests to applicants, form or WhatsApp.
import {SOURCES,DIRECTORY_REVIEWED} from '../knowledge/sources.mjs';
import {NOTICES} from '../knowledge/notices.mjs';
const checkedAt=new Date().toISOString();
const mode=process.argv.includes('--weekly')?'weekly':'daily';
const chosen=Object.entries(SOURCES).filter(([,s])=>s.kind==='official'&&(s.cadence==='daily'||mode==='weekly'&&s.cadence==='weekly'));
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
