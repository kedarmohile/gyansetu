// React presentation for the existing official-reference study and funding models.
// State changes are owned by the same navigation controller as the legacy guide.
export function SpecializedGuide({React,view,c}){
 const {createElement:h,Fragment,useState,useRef}=React;
 const {lang,selected,S,STUDY_UI,EVIDENCE,REGIONAL_UI,SUPPORT_UI,REGIONS,FIELDS,LEVELS,ROUTES,PORTALS,TYPES,STAGES,DESTINATIONS,SECURITY,GOV_FUNDING,WMS,PROFILES}=c;
 const [marks,setMarks]=useState(''),[invalid,setInvalid]=useState(false);
 const fieldRef=useRef(null);
 const u=(dict,k)=>dict[k][lang];const tr=d=>d[lang];
 const p=(v,cls)=>h('p',{className:cls},v),head=v=>h('h3',null,v),button=(v,fn,cls='small',key)=>h('button',{type:'button',className:cls,onClick:fn,key},v);
 const link=(v,url,cls='action')=>h('a',{href:url,className:cls,...(url.startsWith('https://')?{target:'_blank',rel:'noopener noreferrer'}:{})},v);
 const group=children=>h('div',{className:'stage-list'},children);
 const set=(updates,focus)=>c.change(updates,focus);
 const help=c.help();
 const filter=(id,label,options,value,change)=>h(Fragment,{key:id},h('label',{htmlFor:id},label),h('select',{id,'aria-label':label,value,onChange:e=>change(e.target.value)},...Object.entries(options).map(([k,v])=>h('option',{key:k,value:k},tr(v)))));
 const ui=k=>u(SUPPORT_UI,k);
 const cite=e=>h(Fragment,null,p(ui('cycle')+': '+e.cycle+' · '+e.checked,'smallprint'),link(e.label,e.url,'action small'));
 const support=(k,value)=>h(Fragment,null,head(ui(k)),p(tr(value)));
 const shell=(title,...children)=>h(Fragment,null,c.top(title),...children);
 if(view==='study'){
  const t=k=>u(STUDY_UI,k);
  const ask=c.nextQuestion(selected,S.studyAnswers);
  const go=(key,value)=>{const updated=c.setAnswer(selected,S.studyAnswers,key,value);if(!updated)return false;set({studyAnswers:updated,studyShown:3});return true};
  const back=c.priorQuestion(selected,S.studyAnswers);
  const controls=h('div',{className:'row'},back?button(t('back'),()=>set({studyAnswers:c.clearAnswerFrom(selected,S.studyAnswers,back),studyShown:3})):null,button(t('restart'),()=>set({studyAnswers:{},studyShown:3})));
  const submit=e=>{e.preventDefault();if(!marks.trim()||!fieldRef.current?.validity.valid||!go(ask.id,Number(marks))){setInvalid(true);fieldRef.current?.focus()}};
  if(ask)return shell(t('title'),p(t('localData'),'smallprint'),head(tr(ask.label)),ask.kind==='number'?h('form',{onSubmit:submit,noValidate:true},p(t('marksNote'),'smallprint'),h('input',{ref:fieldRef,type:'number',min:0,max:100,step:'any',inputMode:'decimal',placeholder:'0 – 100','aria-label':t('marks'),value:marks,onChange:e=>setMarks(e.target.value)}),invalid?h('p',{className:'notice',role:'alert'},t('invalid')):null,h('div',{className:'row'},h('button',{type:'submit',className:'primary'},t('continue')),button(t('skip'),()=>go(ask.id,'skip')))):group(ask.options.map(o=>button(tr(o.label),()=>go(ask.id,o.id),'stage-link',o.id))),controls);
  const result=c.studyResults(selected,S.studyAnswers);
  if(!result)return shell(t('title'),p(t('localData'),'smallprint'),controls,help);
  const cards=result.cards.slice(0,S.studyShown).map((card,i)=>h('article',{className:'doc-preview study-card',key:i},head(tr(card.title)),p(tr(card.detail)),h('strong',null,t('next')),p(tr(card.action)),...card.sources.map(id=>{const e=EVIDENCE[id];return h(Fragment,{key:id},link((e.kind==='external'?t('external')+': ':'')+e.label,e.url,'action small'),p(t('cycle')+': '+e.cycle+' • '+t('checked')+': '+e.checked,'smallprint'))}),card.related&&card.related!==selected&&PROFILES.find(x=>x.id===card.related)?button(tr(PROFILES.find(x=>x.id===card.related).label)+' ›',()=>c.navigate(card.related,'overview')):null));
  const launch=(next,updates)=>c.change(updates,null,next);
  return shell(t('title'),p(t('localData'),'smallprint'),head(t('compare')),p(t('caution'),'notice'),...result.notes.map((n,i)=>h('p',{className:'notice',key:i},tr(n))),...cards,result.cards.length>S.studyShown?button(t('more'),()=>set({studyShown:S.studyShown+3}),'primary'):null,selected==='college'?button(tr(REGIONAL_UI.title),()=>launch('regional',{regionalFilters:c.regionalPrefill(S.studyAnswers),regionalCollege:null,regionalCutoffs:false}),'primary'):null,selected==='scholarship'?button(ui('scholarships'),()=>launch('scholarships',{scholarshipFilters:c.scholarshipPrefill(S.studyAnswers),scholarshipId:null}),'primary'):null,['funding','abroad'].includes(selected)?button(ui('funding'),()=>launch('fundcompare',{loanFilters:c.fundingPrefill(selected==='abroad'?{where:'abroad'}:S.studyAnswers),fundId:null,loanCompare:false,loanCompareIds:[]}),'primary'):null,controls,help)
 }
 if(view==='regional'){
  const t=k=>u(REGIONAL_UI,k),list=c.findColleges(S.regionalFilters),college=list.find(x=>x.id===S.regionalCollege);
  const backToList=()=>set({regionalCollege:null,regionalCutoffs:false});
  const filters=[['region',REGIONS],['field',FIELDS],['level',LEVELS]].map(([key,options])=>filter('regional-'+key,t(key),options,S.regionalFilters[key],v=>set({regionalFilters:{...S.regionalFilters,[key]:v},regionalCollege:null,regionalCutoffs:false},'regional-'+key)));
  if(!college)return shell(t('title'),p(t('intro')),p(t('privacy'),'smallprint'),...filters,list.length?h(Fragment,null,head(t('choose')+' ('+list.length+')'),group(list.map(x=>button(x.name+' — '+x.area,()=>set({regionalCollege:x.id,regionalCutoffs:false}),'stage-link',x.id)))):h(Fragment,null,p(t('no'),'notice'),c.vb('sources')),c.vb('study','small'),help);
  const route=ROUTES[college.route],cutoffs=c.cutoffsFor(college.id);
  return shell(t('title'),button(t('back'),backToList),head(college.name),p(college.area+' · '+tr(route.label)),p(t('old'),'notice'),head(t('courses')),h('ul',null,...college.programs.map((x,i)=>h('li',{key:i},x.name+' — '+tr(FIELDS[x.field])))),p(t('evidence')+': '+college.evidence.cycle+' · '+college.evidence.reviewed,'smallprint'),link(t('source')+' — '+college.evidence.name,college.evidence.url,'action small'),p(t('unknown'),'notice'),college.phone?p(t('phone')+': '+college.phone):null,head(t('next')),p(tr(route.action)),link(t('source'),route.url,'action primary'),cutoffs.length?h(Fragment,null,head(t('cutoff')),p(t('cutoffNote'),'notice'),S.regionalCutoffs?cutoffs.map((item,i)=>h('article',{className:'doc-preview study-card',key:i},head(item.program+' · '+item.seat),p(item.percentile.toFixed(2)+' '+t('percentile')+' · '+t('merit')+' '+item.rank+' · '+item.year+' · '+item.round+' · Stage '+item.stage),p(t('code')+': '+item.choiceCode,'smallprint'),link(t('source'),item.evidence.url,'action small'))):button(t('reveal'),()=>set({regionalCutoffs:true}),'stage-link')):p(t('noCut'),'smallprint'),c.vb('study','small'),help)
 }
 if(view==='scholarships'){
  const list=c.findScholarships(S.scholarshipFilters),scheme=list.find(s=>s.id===S.scholarshipId);
  if(!scheme)return shell(ui('scholarships'),p(ui('intro')),p(ui('private'),'smallprint'),filter('support-stage',ui('stage'),STAGES,S.scholarshipFilters.stage,v=>set({scholarshipFilters:{...S.scholarshipFilters,stage:v},scholarshipId:null},'support-stage')),filter('support-type',ui('type'),TYPES,S.scholarshipFilters.type,v=>set({scholarshipFilters:{...S.scholarshipFilters,type:v},scholarshipId:null},'support-type')),list.length?h(Fragment,null,head(ui('results')+' ('+list.length+')'),group(list.map(s=>button(tr(s.title),()=>set({scholarshipId:s.id}),'stage-link',s.id)))):h(Fragment,null,p(ui('no'),'notice'),link(PORTALS.mh.label,PORTALS.mh.url),link(PORTALS.nsp.label,PORTALS.nsp.url)),help);
  return shell(ui('scholarships'),button(ui('back'),()=>set({scholarshipId:null})),head(tr(scheme.title)),p(ui('notGuarantee'),'notice'),support('benefit',scheme.benefit),support('conditions',scheme.check),support('documents',scheme.docs),support('renew',scheme.renew),head(ui('source')),cite(scheme.source),head(ui('next')),p(ui('deadline'),'notice'),scheme.portal==='mh'?h(Fragment,null,p(ui('dbt')),link(PORTALS.legacy.label,PORTALS.legacy.url,'action small')):null,link(ui('apply')+' — '+PORTALS[scheme.portal].label,PORTALS[scheme.portal].url,'action primary'),p(ui('noemail'),'smallprint'),help)
 }
 if(view==='fundcompare'){
  const gov=GOV_FUNDING.find(x=>x.id===S.fundId),banks=c.findLoans(S.loanFilters),bank=banks.find(x=>x.id===S.fundId);
  if(gov||bank||S.fundId==='wms'){
   const detail=gov?h(Fragment,null,head(tr(gov.title)),p(ui('notGuarantee'),'notice'),p(tr(gov.detail)),support('next',gov.action),cite(gov.source),link(ui('apply')+' — '+PORTALS.pmv.label,PORTALS.pmv.url,'action primary')):bank?h(Fragment,null,head(bank.name),p(tr(bank.summary)),support('conditions',bank.condition),p(ui('unknown'),'notice'),support('next',bank.check),cite(bank.source),bank.partnerStatus==='provider-listed'?h(Fragment,null,p(ui('listed'),'notice'),cite(WMS.roster)):null):h(Fragment,null,head(tr(WMS.title)),p(tr(WMS.detail)),support('next',WMS.action),head(ui('roster')),p(WMS.named.join(' · ')),cite(WMS.roster),cite(WMS.intake),cite(WMS.contact));
   return shell(ui('funding'),button(ui('back'),()=>set({fundId:null})),detail,p(ui('private'),'smallprint'),help)
  }
  const launch=(id,title)=>button(title,()=>set({fundId:id}),'stage-link',id);
  const loanFilter=(key,value)=>set({loanFilters:{...S.loanFilters,[key]:value},fundId:null,loanCompare:false,loanCompareIds:[]},'support-'+key);
  const options=Object.fromEntries(banks.map(b=>[b.id,{en:b.name,mr:b.name,hi:b.name}]));
  const compareSelect=(index,key)=>filter('support-'+key,ui(key),options,S.loanCompareIds[index],v=>set({loanCompareIds:S.loanCompareIds.map((x,i)=>i===index?v:x)},'support-'+key));
  const comparison=S.loanCompare?h(Fragment,null,compareSelect(0,'first'),compareSelect(1,'second'),S.loanCompareIds[0]===S.loanCompareIds[1]?p(ui('same'),'notice'):h(Fragment,null,h('div',{className:'loan-compare'},...S.loanCompareIds.map(id=>{const b=banks.find(x=>x.id===id);return b?h('article',{className:'doc-preview study-card',key:id},head(b.name),p(tr(b.summary)),h('strong',null,ui('conditions')),p(tr(b.condition)),p(ui('cycle')+': '+b.source.cycle,'smallprint'),link(b.source.label,b.source.url,'action small'),launch(b.id,ui('next'))):null})),p(ui('unknown'),'notice'))):null;
  return shell(ui('funding'),p(ui('fundIntro')),p(ui('private'),'smallprint'),filter('support-where',ui('where'),DESTINATIONS,S.loanFilters.where,v=>loanFilter('where',v)),filter('support-security',ui('security'),SECURITY,S.loanFilters.security,v=>loanFilter('security',v)),S.loanFilters.where!=='abroad'?h(Fragment,null,head(ui('gov')),group(GOV_FUNDING.map(g=>launch(g.id,tr(g.title))))):null,S.loanFilters.where!=='india'?launch('wms',ui('wms')):null,banks.length>1?h(Fragment,null,button(ui('compareTwo'),()=>set({loanCompare:!S.loanCompare,loanCompareIds:S.loanCompare?S.loanCompareIds:banks.slice(0,2).map(b=>b.id)}),'stage-link'),comparison):null,head(ui('compare')+' ('+banks.length+')'),banks.length?group(banks.map(b=>launch(b.id,b.name))):p(ui('no'),'notice'),p(ui('unknown'),'smallprint'),help)
 }
 return null;
}
