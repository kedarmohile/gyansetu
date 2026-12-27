import {visualComponents,connectionModel} from '../assets/visual-experience.mjs?v=20261225-visual1';
import {calculatorComponents} from './react-calculators.mjs?v=20261226-1';
import {practicalComponents} from './react-practical.mjs?v=20261227-quotes1';
// React-owned journey presentation. Runtime is shared with other website pages;
// pure models, links and text come from the existing multilingual catalog.
import {actionPlanView,downloadActionChecklist} from './first-job.mjs?v=20261225-3';
export function createJourneyReact(React,createRoot,flushSync){
 const h=React.createElement, Fragment=React.Fragment;
 const {Timeline,Connections,ProgressSummary,ProgressCheck}=visualComponents(React);
 const {AuditIntro,Progression,PilotDetail}=practicalComponents(React);
 const {CareerEconomics,HourBuilding}=calculatorComponents(React);
 function Sources({items}){
  return items.length?h('ul',{className:'source-list'},...items.map((s,i)=>h('li',{key:i},h('a',{href:s.url,...(s.external?{target:'_blank',rel:'noopener noreferrer'}:{})},s.label),s.period?h('small',{className:'reference'},s.period):null))):null;
 }
 function PhaseChecklist({step,labels}){
  return h('div',{className:'phase-checklist'},
   h('p',{className:'phase-when'},labels.when+': '+step.when),h('h3',null,labels.tasks),
   h('ol',{className:'phase-task-list'},...step.tasks.map((task,i)=>h('li',{key:i},task))),
   h('div',{className:'phase-done'},h('h3',null,labels.done),h('p',null,step.done)),
   step.hasLinks?h(Fragment,null,h('h3',null,labels.sources),h(Sources,{items:step.links})):null,
   step.routes.length?h(Fragment,null,h('h3',null,labels.next),h(Sources,{items:step.routes})):null);
 }
 function PhaseList({model}){
  const list=React.useRef(null);
  // Native details retains keyboard/accessibility behavior and requires no
  // synthetic disclosure state. React handles the controls and the markup.
  function setExpanded(open){for(const d of list.current?.querySelectorAll('details')||[])d.open=open}
  function jump(i){const target=list.current?.querySelectorAll('details')?.[i];if(!target)return;target.open=true;const summary=target.querySelector('summary');summary?.focus();summary?.scrollIntoView?.({block:'nearest'})}
  const connections=connectionModel(model.tree||[],model.pathId,model.lang,model.phases);
  return h(Fragment,null,h('h2',{id:'phases-title',className:'section-title'},model.title),
   h('div',{className:'phase-actions'},h('button',{type:'button',className:'secondary',onClick:()=>setExpanded(true)},model.expand),h('button',{type:'button',className:'secondary',onClick:()=>setExpanded(false)},model.collapse)),
   h(Timeline,{phases:model.phases,lang:model.lang,onJump:jump}),
   model.notice?h('p',{className:'muted'},model.notice):null,
   h('ol',{className:'journey-list',ref:list},...model.phases.map((p,i)=>h('li',{className:'phase',key:i},
    h('span',{className:'phase-num','aria-hidden':'true'},String(i+1)),
    h('details',{open:i===0},h('summary',null,p.title),h('div',{className:'phase-body'},p.step?h(PhaseChecklist,{step:p.step,labels:model.labels}):h('p',null,p.body)))))),h(Connections,{model:connections}));
 }
 function ActionPlan({profileId,lang}){
  const [done,setDone]=React.useState(()=>new Set());
  const view=actionPlanView(profileId,lang);if(!view)return null;
  function toggle(i,checked){setDone(old=>{const next=new Set(old);checked?next.add(i):next.delete(i);return next})}
  return h(Fragment,null,h('h3',null,view.title),h('p',null,view.note),
   h(ProgressSummary,{lang,done:done.size,total:view.steps.length}),
   h('div',{className:'progression-grid'},...view.steps.map((step,i)=>h('article',{key:i,className:'progression-card'},h('h4',null,step.label),h('p',null,step.text),h(ProgressCheck,{lang,checked:done.has(i),onChange:v=>toggle(i,v),label:step.label})))),
   h('div',{className:'actions'},h('a',{href:view.sourceUrl,target:'_blank',rel:'noopener noreferrer'},view.sourceLabel),h('button',{type:'button',className:'action alt',onClick:()=>downloadActionChecklist(profileId,lang)},view.downloadLabel)));
 }
 function BranchCards({model}){
  const Heading=model.cards.length>1?'h2':'h3';
  return h(Fragment,null,...model.cards.map((card,i)=>h('article',{className:'group-card','data-journey-group':card.group,key:i},
   card.photo?h('figure',{className:'journey-photo'},h('div',{className:'journey-photo-image','data-photo':card.group,role:'img','aria-label':model.photoLabel}),h('figcaption',null,model.photoCaption)):null,
   h(Heading,null,h('a',{href:card.href},card.label)),
   card.children?h('ul',null,...card.children.map((node,i)=>h('li',{key:i},h('a',{href:node.href},node.label)))):card.description?h('p',{className:'muted'},card.description):null,
   h('a',{className:'action alt',href:card.href},model.open))));
 }
 function JourneySearch({model}){
  const [query,setQuery]=React.useState('');
  const results=query.trim()?model.search(query):null;
  return h(Fragment,null,
   h('div',{className:'search-wrap'},h('label',{htmlFor:'journey-search'},model.label),h('input',{id:'journey-search',type:'search',maxLength:120,autoComplete:'off',value:query,onChange:e=>setQuery(e.target.value)})),
   h('div',{className:'search-results','aria-live':'polite'},results?(results.length?h('ul',null,...results.map((item,i)=>h('li',{key:i},h('a',{href:item.href},item.label)))):h('p',null,model.noResults)):null));
 }
 const roots=[];
 function mount(node,component,props){
  if(!node)return false;
  // Complete synchronously so the pre-existing hash links and tests see the
  // finished page immediately, not transient empty React containers.
  const root=createRoot(node);
  try{
   const render=()=>root.render(h(component,props));flushSync?flushSync(render):render();
   roots.push({root,node});node.dataset.reactOwned='true';return true;
  }catch(error){root.unmount();throw error}

 }
 function unmountAll(){for(const {root,node} of roots.splice(0)){root.unmount();delete node.dataset.reactOwned}}
 function mountPractical(audit,profileId,lang){
  if(!audit)return;
  function hostFor(parent,children){
   if(!children.length)return null;
   const host=document.createElement('div');host.style.display='contents';parent.insertBefore(host,children[0]);
   for(const child of children)host.append(child);
   return host;
  }
  const intro=[...audit.children].filter(e=>['H2','P','DL'].includes(e.tagName));
  mount(hostFor(audit,intro),AuditIntro,{profileId,lang});
  if(profileId==='pilot'){
   mount(audit.querySelector('#pilot-hour-building'),HourBuilding,{});
   const detail=[...audit.children].find(e=>e.classList.contains('record-body'));
   mount(detail,PilotDetail,{});
  }else{
   mount(audit.querySelector('#career-economics'),CareerEconomics,{profileId,lang});
   const progression=audit.querySelector('#career-progression');
   if(progression){const content=[...progression.children].filter(e=>e.id!=='first-job-plan');mount(hostFor(progression,content),Progression,{profileId,lang})}
  }
 }
 return {mountPractical,mountBranches:(node,model)=>mount(node,BranchCards,{model}),mountSearch:(node,model)=>mount(node,JourneySearch,{model}),mountPhases:(node,model)=>mount(node,PhaseList,{model}),mountActionPlan:(node,profileId,lang)=>mount(node,ActionPlan,{profileId,lang}),unmountAll};
}

