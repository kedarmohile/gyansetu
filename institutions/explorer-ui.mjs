import {loadStateContacts,directoryContact,programmeContact,contactDOM} from './institution-contacts.mjs?v=13';
import {EXAMS,STREAMS,examsFor,streamFor,assembleRows,filterRows,scoreStatus,validScore,MATCHES,COMPONENT_FIELDS,componentRange} from './explorer-core.mjs?v=6';
import {combineFeeQuotes,fetchFRAFees,fetchCOMEDKFees} from './fee-evidence.mjs?v=20261227-fee2';
import {RANKS} from './comedk-ranks.mjs?v=1';
import {INTERNATIONAL} from './international-programmes.mjs?v=1';
import {DOMESTIC_ADMISSIONS} from './domestic-admissions.mjs?v=17';
import {nationalManifest,districtRecords,official} from './national-directory.mjs';
import {lookupPin,matchPinDistricts,validPin} from './pin-directory.mjs?v=20261231-fallback1';
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const link=(url,label)=>{const n=el('a',label);try{const u=new URL(url,location.href);if(u.protocol==='https:'||u.origin===location.origin)n.href=u.href}catch{}return n};
const opt=(v,t)=>{const o=el('option',t);o.value=v;return o};
const fields=['listening','reading','speaking','writing','physics','chemistry','mathematics','biology'];
let rows=assembleRows(combineFeeQuotes(),RANKS,INTERNATIONAL,DOMESTIC_ADMISSIONS),manifest=null,limit=24,request=0,pinRequest=0,loadNote='Loading fee snapshots…';
const path=new URLSearchParams(location.search).get('path')||'';
const selected=streamFor(path);
for(const [k,v] of Object.entries(STREAMS))$('stream').append(opt(k,v));$('stream').value=selected;
const statuses={'historical-match':'Within 2026 closing rank','outside-historical':'Outside 2026 closing rank','minimum-met':'Published score minimum met','below-minimum':'Below published score minimum','prior-cycle-minimum-met':'Prior-cycle minimum met — reconfirm','prior-cycle-below':'Below prior-cycle minimum','unknown':'No comparable score evidence','incomplete':'More component scores needed','invalid':'Invalid score','not-entered':'Score not entered'};
function updateLists(){
 const country=$('country').value,state=$('state').value;
 const countries=[...new Set(rows.map(r=>r.country))].sort();
 $('country').replaceChildren(opt('','All countries'),...countries.map(x=>opt(x,x)));$('country').value=countries.includes(country)?country:'';
 const states=[...new Set([...rows.filter(x=>!country||x.country===country).map(r=>r.state).filter(Boolean),...(!country||country==='India'?(manifest?.kinds.college.states||[]).map(s=>s.name):[])])].sort();
 $('state').replaceChildren(opt('','All regions'),...states.map(x=>opt(x,x)));$('state').value=states.includes(state)?state:'';
}
function examOptions(){
 const prev=$('exam').value;const list=examsFor($('stream').value);
 $('exam').replaceChildren(opt('','Choose an exam'),...list.map(x=>opt(x,EXAMS[x].label)));$('exam').value=list.includes(prev)?prev:'';
 if(!list.includes(prev))$('score').value='';examChange(false);
}
function examChange(clear=true){const key=$('exam').value,e=EXAMS[key];if(clear){$('score').value='';for(const k of fields)$(k).value=''}
 const active=COMPONENT_FIELDS[key]||[],range=componentRange(key),subjects=key==='pcm'||key==='pcb';
 $('score').disabled=!e;$('score').min=e?.min??'';$('score').max=e?.max??'';$('score').step=e?.rank?1:'any';$('bands').hidden=active.length===0;$('category-wrap').hidden=key!=='comedk';
 for(const k of fields){$(k).closest('label').hidden=!active.includes(k);$(k).max=range.max;$(k).min=range.min;$(k).step=range.step}
 $('bands').querySelector('p').textContent=subjects?'Individual subject percentages (where required)':key==='ielts'?'IELTS individual bands (0–9)':key==='toefl'?'TOEFL individual scores (1–6)':'TOEFL legacy section scores (0–30)';
 $('score-help').textContent=e?(subjects?'Use the exact aggregate for the selected three subjects and individual marks including practicals, not your all-subject percentage. Convert marks to percentages using the marksheet maximum.':e.rank?'Enter the rank in the selected exam; lower is better. No marks-to-rank conversion.':'Enter the result in the published scale. Unknown requirements are not assumed to match.'):'Choose the exam relevant to your intended programme.';render()}
function filters(){return {stream:$('stream').value,query:$('query').value,country:$('country').value,state:$('state').value,exam:$('exam').value,score:$('score').value,category:$('category').value,components:Object.fromEntries(fields.map(k=>[k,$(k).value])),budget:$('budget').value,includeUnknownFee:$('unknown-fee').checked,onlyMatches:$('matches').checked,includeBelow:$('below').checked,sort:$('sort').value}}
const contacts=new Map();
function contactTitle(d){const a=el('a',d.name);a.href=d.website||d.search;a.target='_blank';a.rel='noopener noreferrer';return a}
function card(r,f){
 const c=programmeContact(r,contacts.get(r.state));const title=el('h3');title.append(contactTitle(c));
 const article=el('article',undefined,'college'),left=el('div'),right=el('div',undefined,'money'),s=scoreStatus(r,f);
 left.append(el('div',[r.country,r.state].filter(Boolean).join(' · '),'meta'),title,el('p',r.program,'program'),contactDOM(c),el('span',statuses[s], 'tag '+(MATCHES.has(s)?'match':s.includes('below')||s.includes('outside')?'below':'')));
 if(r.route)left.append(el('p',r.route+' · '+r.year,'meta'));
 if(r.amount!=null&&r.country==='India')right.append(el('div','₹'+r.amount.toLocaleString('en-IN'),'amount'),el('div','Annual academic fee','meta'));else right.append(el('div','Fee not verified','meta'));
 const details=el('details');details.append(el('summary','Evidence & next steps'));
 if(r.amount!=null)details.append(el('p','Fee observation: '+(r.kind||'published academic fee')+' · '+r.year+'. Hostel, food, transport and other charges may be extra.'));
 for(const rank of r.ranks||[])details.append(el('p','COMEDK '+rank.year+' · Round '+rank.round+' · '+rank.category+' closing rank: '+rank.rank.toLocaleString('en-IN')),link(rank.source,'Official closing-rank report'));
 for(const rule of r.requirements||[])details.append(el('p', (EXAMS[rule.exam]?.label||rule.exam)+': '+(rule.historicalRank?'2026 closing rank '+rule.max:rule.min)+(rule.components?' · '+Object.entries(rule.components).map(([k,v])=>k+' '+v).join(', '):'')+(rule.qualifier?' · '+rule.qualifier:'')+(rule.priorCycle?' · Prior cycle only':'')));
 if(r.note)details.append(el('p',r.note));details.append(link(r.source,r.country==='India'?(r.amount==null?'Official admission evidence':'Official fee / programme evidence'):'Official programme & admissions'));
 for(const extra of r.additionalSources||[]){if(typeof extra==='string')details.append(link(extra,'Additional official source'));else if(extra.url)details.append(link(extra.url,extra.label||'Additional official source'))}
 if(r.country==='India')details.append(link(official.college,'Verify in AISHE'),link('../fees.html','Estimate total cost'));
 article.append(left,right,details);return article
}
function render(){
 const f=filters(),invalid=f.score!==''&&!validScore(f.exam,f.score),budgetInvalid=f.budget!==''&&(!Number.isFinite(+f.budget)||+f.budget<0);
 $('score').setAttribute('aria-invalid',String(invalid));$('budget').setAttribute('aria-invalid',String(budgetInvalid));
 const hits=invalid||budgetInvalid?[]:filterRows(rows,f);
 const matches=hits.filter(r=>MATCHES.has(scoreStatus(r,f))).length;
 $('status').textContent=invalid?'Enter a valid score for the selected exam.':budgetInvalid?'Enter a non-negative annual fee budget.':hits.length.toLocaleString('en-IN')+' programme / fee observations · '+(f.score!==''?matches+' evidence matches · ':'')+loadNote;
 $('results').replaceChildren(...hits.slice(0,limit).map(r=>card(r,f)));
 if(!hits.length)$('results').append(el('p',invalid||budgetInvalid?'Correct the filters to see results.':'No published observations match these filters. Broaden your search or use the nationwide directory.','info'));
 $('more').hidden=hits.length<=limit;
 for(const state of new Set(hits.slice(0,limit).filter(r=>r.country==='India').map(r=>r.state))){if(!state||contacts.has(state))continue;contacts.set(state,null);loadStateContacts(state).then(index=>{contacts.set(state,index);render()})}
}
function resetRender(){limit=24;render()}
function districts(){
 request++;$('directory-results').replaceChildren();$('district-status').textContent='';
 const s=manifest?.kinds.college.states.find(x=>x.name===$('state').value);
 $('district').replaceChildren(opt('','Choose district'),...(s?.districts||[]).map((d,i)=>opt(String(i),d.name+' ('+d.count+')')));
 $('load-district').disabled=!s;
}
$('load-district').onclick=async()=>{const s=manifest?.kinds.college.states.find(x=>x.name===$('state').value),d=s?.districts[Number($('district').value)];if(!d||$('district').value==='')return;const id=++request;$('directory-results').replaceChildren();$('district-status').textContent='Loading district…';try{const data=await districtRecords('college',d);if(id!==request)return;$('district-status').textContent=data.length+' college directory records · first 100 shown. Programme, fee and admission evidence not verified.';const index=await loadStateContacts(s.name);if(id!==request)return;$('directory-results').replaceChildren(...data.slice(0,100).map(x=>{const c=directoryContact(x,s.name,d.name,index),li=el('li');li.append(contactTitle(c),document.createTextNode(' · '+x[0]+(x[2]?' · '+x[2]:'')),contactDOM(c));return li}))}catch{if(id===request)$('district-status').textContent='Directory snapshot unavailable. Use the official directory.'}};
$('pin').oninput=()=>{pinRequest++;$('pin-status').textContent='';$('pin-find').disabled=false};
$('pin-find').onclick=async()=>{const pin=$('pin').value.trim(),id=++pinRequest;if(!validPin(pin)){$('pin-status').textContent='Enter a valid six-digit Indian PIN.';return}$('pin-find').disabled=true;$('pin-status').textContent='Finding postal district…';try{const data=await lookupPin(pin);if(id!==pinRequest)return;const m=matchPinDistricts(manifest,'college',data);$('pin-status').textContent=[...new Set(data.map(r=>r.district+', '+r.state))].join(' · ')+'. '+(m.length===1?'District selected.':'Choose the appropriate district manually.')+(data.some(x=>x.provenance==='district-snapshot')?' Government district snapshot (not current postal validation): '+data.map(x=>x.district+' '+x.published+' '+x.source).join(' · ')+'.':'')+' Exact distance unavailable.';if(m.length===1){$('country').value='India';updateLists();$('state').value=m[0].state;districts();$('district').value=String(m[0].districtIndex);resetRender();$('load-district').click()}}catch{if(id===pinRequest)$('pin-status').textContent='PIN lookup unavailable; choose state and district manually.'}finally{if(id===pinRequest)$('pin-find').disabled=false}};
$('stream').onchange=()=>{examOptions();resetRender()};$('exam').onchange=()=>examChange();$('country').onchange=()=>{$('state').value='';updateLists();districts();resetRender()};$('state').onchange=()=>{districts();resetRender()};$('district').onchange=()=>{request++;$('directory-results').replaceChildren();$('district-status').textContent=''};for(const id of ['query','score','result','category','budget','unknown-fee','matches','below','sort',...fields])$(id).addEventListener('input',resetRender);
$('more').onclick=()=>{limit+=24;render()};$('reset').onclick=()=>{for(const id of ['query','score','budget','country','state','pin',...fields])$(id).value='';$('stream').value=selected;$('category').value='GM';$('matches').checked=false;$('below').checked=true;$('unknown-fee').checked=true;$('sort').value='name';$('exam').value='';$('result').value='Expected';$('pin').oninput();updateLists();districts();examOptions();resetRender()};
updateLists();districts();examOptions();render();
const settled=await Promise.allSettled([fetchFRAFees(),fetchCOMEDKFees(),nationalManifest()]);
const fra=settled[0].status==='fulfilled'?settled[0].value.rows:[],comedk=settled[1].status==='fulfilled'?settled[1].value.records:[];
manifest=settled[2].status==='fulfilled'?settled[2].value:null;
rows=assembleRows(combineFeeQuotes({fra,comedk}),RANKS,INTERNATIONAL,DOMESTIC_ADMISSIONS);loadNote=(fra.length&&comedk.length?'Published fee snapshots loaded':'Some fee snapshots unavailable')+' · '+(RANKS.length+DOMESTIC_ADMISSIONS.flatMap(r=>r.requirements).filter(q=>q.historicalRank).length)+' rank observations · '+DOMESTIC_ADMISSIONS.length+' domestic admission observations';updateLists();districts();render();






