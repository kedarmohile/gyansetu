import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const target=resolve(process.argv[2]||'journeys');
const {PROFILES,GROUPS}=await import(pathToFileURL(resolve(target,'../knowledge/catalog.mjs')));
const {buildTree}=await import(pathToFileURL(resolve(target,'../knowledge/tree.mjs')));
const {walk,calculateCosts,safeUrl,getLang,hrefFor}=await import(pathToFileURL(resolve(target,'journey-core.mjs')));
assert.deepEqual(calculateCosts(['500',300,200],600,200),{total:1000,grant:600,contribution:200,shortfall:200,surplus:0});
assert.equal(safeUrl('javascript:alert(1)'),null);assert.equal(getLang('xx','hi'),'hi');assert.equal(hrefFor('a/b','en'),'./index.html?path=a%2Fb&lang=en');
class E {
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.events={};this.textContent='';this._value='';}
 set value(v){this._value=String(v)}
 get value(){return this._value||this.children.find(e=>e.tagName==='option')?._value||''}
 setAttribute(k,v){this.attrs[k]=String(v)}
 append(...n){this.children.push(...n)}
 replaceChildren(...n){this.children=n}
 addEventListener(k,f){this.events[k]=f}
 querySelectorAll(tag){const result=[];function go(n){if(n.tagName===tag)result.push(n);n.children?.forEach(go)} this.children.forEach(go);return result}
 remove(){}
}
const values=new Map();
let ids=Object.fromEntries(['app','skip','all-paths','old-guide','footer','loading'].map(n=>[n,new E('div')]));
let langs=['mr','hi','en'].map(l=>Object.assign(new E('button'),{dataset:{lang:l}}));
globalThis.localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
globalThis.history={replaceState(){}};
globalThis.document={documentElement:new E('html'),getElementById:id=>ids[id],createElement:t=>new E(t),querySelectorAll:()=>langs};
const paths=[null,'nonexistent'];
walk(buildTree(GROUPS,PROFILES),n=>paths.push(n.profileId||n.id));
const a=(await import(pathToFileURL(resolve(target,'content-a.mjs')))).default;
const b=(await import(pathToFileURL(resolve(target,'content-b.mjs')))).default;
const records=new Map([...a,...b].map(r=>[r.id,r]));
for(const p of PROFILES){const r=records.get(p.id);assert.ok(r,p.id);assert.equal(r.phases.length,6,p.id);for(const phase of r.phases)for(const l of ['mr','hi','en'])assert.ok(phase.title[l]&&phase.body[l],p.id+':'+l)}
for(const r of [...a,...b])if(!paths.includes(r.id))paths.push(r.id);
const {PHASE_ACTIONS}=await import(pathToFileURL(resolve(target,'phase-actions.mjs')));
assert.equal(Object.keys(PHASE_ACTIONS).length,17);
let actionCount=0;
for(const [id,phases] of Object.entries(PHASE_ACTIONS)){
 assert.ok(records.has(id),id);
 assert.equal(phases.length,6,id);
 for(const step of phases){
  assert.ok(step.steps.length>=2,id+' tasks');
  for(const l of ['en','mr','hi']){
   assert.ok(step.when[l]&&step.done[l],id+' timing/outcome');
   for(const task of step.steps)assert.ok(task[l]?.trim().length>20,id+' task '+l);
  }
  for(const link of step.links)assert.ok(safeUrl(link.url),id+' source');
  for(const route of step.routes)assert.ok(records.has(route),id+' next route '+route);
  actionCount+=step.steps.length;
 }
}
console.log('Action checklist coverage:',Object.keys(PHASE_ACTIONS).length,'pathways,',Object.keys(PHASE_ACTIONS).length*6,'phases,',actionCount,'actions');
const {EDUCATION_EVIDENCE}=await import(pathToFileURL(resolve(target,'enrichment-education.mjs')));
const {LIVELIHOOD_EVIDENCE}=await import(pathToFileURL(resolve(target,'enrichment-livelihood.mjs')));
const {LIVELIHOOD_GAP}=await import(pathToFileURL(resolve(target,'livelihood-gap.mjs')));
const {EDUCATION_GAP}=await import(pathToFileURL(resolve(target,'education-gap.mjs')));
const {preparationBudget}=await import(pathToFileURL(resolve(target,'path-economics.mjs')));
const profileIds=new Set([...PROFILES.map(p=>p.id),...[...a,...b].filter(p=>!p.id.startsWith('group-')).map(p=>p.id)]);
assert.equal(profileIds.size,74);
const coverage={case:0,scheme:0,cost:0,outcome:0};
for(const id of profileIds){
 const items=[...(EDUCATION_EVIDENCE[id]||[]),...(LIVELIHOOD_EVIDENCE[id]||[]),...(LIVELIHOOD_GAP[id]||[]),...(EDUCATION_GAP[id]||[])];
 assert.ok(items.length,id+' source evidence');
 for(const r of items){assert.ok(Object.hasOwn(coverage,r.kind));assert.ok(safeUrl(r.url),id+' URL');for(const l of ['en','mr','hi'])assert.ok(r.title[l]?.trim()&&r.body[l]?.trim(),id+' '+l)}
 for(const k of Object.keys(coverage))if(items.some(r=>r.kind===k))coverage[k]++;
 const budget=preparationBudget(id,PROFILES.find(p=>p.id===id)?.group);
 assert.ok(budget.total.every((n,i)=>Number.isFinite(n)&&n>=0&&(!i||n>=budget.total[i-1])));
 for(let i=0;i<3;i++)assert.equal(budget.total[i],budget.items.reduce((sum,entry)=>sum+entry[1][i],0)+budget.reserve[i]);
}
for(const k of Object.keys(coverage))assert.equal(coverage[k],74,k+' coverage');
console.log('Evidence references by kind:',coverage,'budget coverage:',profileIds.size);
let count=0;let interactions=0;
for (const route of paths) {
 globalThis.location={search:'?'+new URLSearchParams(route?{path:route,lang:'en'}:{lang:'en'}).toString()};
 await import(pathToFileURL(resolve(target,'journey.mjs')).href+'?smoke='+count);
 const assertPage=()=>{assert.equal(ids.app.querySelectorAll('h1').length,1,route);assert.ok(ids.app.querySelectorAll('a').length>0,route);assert.ok(ids.app.querySelectorAll('p').length>0,route);if(profileIds.has(route)){const sections=ids.app.querySelectorAll('section');assert.ok(sections.some(n=>n.id==='evidence'),route+' evidence');assert.ok(sections.some(n=>n.id==='preparation-budget'),route+' budget');}if(route&&route!=='nonexistent'){assert.ok(ids.app.querySelectorAll('details').length>=3,route);assert.ok(ids.app.querySelectorAll('h2').length>=3,route)}};
 assertPage();
 if(PHASE_ACTIONS[route])assert.equal(ids.app.querySelectorAll('div').filter(e=>e.className==='phase-checklist').length,6,route+' concrete phases');
 for(const button of langs){button.events.click();assertPage();assert.equal(document.documentElement.lang,button.dataset.lang);interactions++;}
 for(const select of ids.app.querySelectorAll('select'))if(select.events.change){select.value=select.children.at(-1).value;select.events.change();interactions++}
 count++;
}
console.log('DOM shim routes:',count,'interactions:',interactions,'catalog leaves:',PROFILES.length);
