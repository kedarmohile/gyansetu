import {tr,safeUrl,calculateCosts,validCost} from './journey-core.mjs';
import {PORTALS,STAGES,TYPES,DESTINATIONS,SECURITY,findScholarships,findLoans,GOV_FUNDING,WMS,SUPPORT_UI} from '../knowledge/enrichment/study/support.mjs';
import {findColleges,REGIONS} from '../knowledge/enrichment/study/regional.mjs';
import {searchShortlist} from '../institutions/shortlist.mjs';
import {directorySources,SOURCE_REGIONS} from '../institutions/sources.mjs';
import {COST_ROWS,BUDGET_LABELS} from './budget.mjs';
import {loanTerms,LOAN_TITLE,LOAN_NOTE} from './loan-terms.mjs?v=20261227-loans1';

// Pure cost scenario conversion shared by every route; amounts remain local.
export function scenarioAmounts(b,index){
 const zero=Object.fromEntries([...COST_ROWS.map(([k])=>k),'once','reserve'].map(k=>[k,'0']));
 const s=b?.scenarios?.[Number(index)];
 if(index==='blank'||!s)return zero;
 const factor=s.years.reduce((n,y)=>n+(1+b.inflation/100)**(y.year-1),0);
 for(const [k] of COST_ROWS)zero[k]=String(Math.round(s.rows[k]*factor));
 zero.once=String(s.once);
 zero.reserve=String(Math.max(0,s.courseCash-Object.values(zero).reduce((sum,v)=>sum+Number(v),0)));
 return zero;
}
export const costKeys=[...COST_ROWS.map(([k])=>k),'once','reserve'];
export function costTotals(values){return calculateCosts(costKeys.map(k=>values[k]),values.grant,values.family)}
export function createStudyPanels(React,createRoot,flushSync){
 const h=React.createElement,F=React.Fragment,roots=[];
 const p=(text,cls)=>h('p',{className:cls},text);
 const heading=(id,title)=>h('h2',{id:id+'-title',className:'section-title'},title);
 const sourceOf=r=>r?.source?[r.source]:[];
 const external=(label,url)=>{const href=safeUrl(url);return href?h('a',{href,...href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{}},label):null};
 function Sources({entries,L}){
  const items=entries.filter(s=>safeUrl(s?.url));
  return items.length?h('ul',{className:'source-list'},...items.map((s,i)=>h('li',{key:i},external(L(s.label)||L(s.name)||s.url,s.url),[s.cycle,s.checked||s.reviewed].filter(Boolean).length?h('small',{className:'reference'},[s.cycle,s.checked||s.reviewed].filter(Boolean).join(' · ')):null))):null;
 }
 function Record({title,children}){return h('details',{className:'record'},h('summary',null,title),h('div',{className:'record-body'},children))}
 function Filter({id,label,options,value,setValue,L}){
  return h('div',null,h('label',{htmlFor:id},L(label)),h('select',{id,value,onChange:e=>setValue(e.target.value)},...Object.entries(options).map(([k,v])=>h('option',{key:k,value:k},L(v)))));
 }
 const results=(items,noMatch)=>h('div',{className:'cards-small'},items.length?items:p(noMatch));
 function Scholarships({L,t,T,ids,stage}){
  const [current,setStage]=React.useState(stage in STAGES?stage:Object.keys(STAGES)[0]),[type,setType]=React.useState('all');
  const labeled=(key,value)=>L(value)?h(F,{key},h('h3',null,L(SUPPORT_UI[key]||T[key]||key)),p(L(value))):null;
  const items=findScholarships({stage:current,type});
  return h(F,null,heading('scholarships',t('scholarships')),p(L(SUPPORT_UI.intro)),p(L(SUPPORT_UI.dbt),'smallprint'),
   h('div',{className:'filter-row'},h(Filter,{id:ids[0],label:SUPPORT_UI.stage,options:STAGES,value:current,setValue:setStage,L}),h(Filter,{id:ids[1],label:SUPPORT_UI.type,options:TYPES,value:type,setValue:setType,L})),
   results(items.map((s,i)=>h(Record,{key:i,title:L(s.title)},labeled('benefit',s.benefit),labeled('conditions',s.check),labeled('documents',s.docs),labeled('renew',s.renew),p(L(SUPPORT_UI.deadline),'smallprint'),h(Sources,{entries:[s.source,PORTALS[s.portal]].filter(Boolean),L}))),t('noMatch')));
 }
 function Funding({L,t,ids,dest}){
  const [where,setWhere]=React.useState(dest in DESTINATIONS?dest:Object.keys(DESTINATIONS)[0]),[security,setSecurity]=React.useState('all');
  const items=findLoans({where,security});
  return h(F,null,heading('funding',t('funding')),p(L(SUPPORT_UI.fundIntro)),h('h3',null,t('schemes')),
   ...GOV_FUNDING.map((g,i)=>h(Record,{key:'g'+i,title:L(g.title)},p(L(g.detail)),p(L(g.action)),h(Sources,{entries:sourceOf(g),L}))),
   h('h3',null,t('lenders')),h('div',{className:'filter-row'},h(Filter,{id:ids[0],label:SUPPORT_UI.where,options:DESTINATIONS,value:where,setValue:setWhere,L}),h(Filter,{id:ids[1],label:SUPPORT_UI.security,options:SECURITY,value:security,setValue:setSecurity,L})),
   results(items.map((l,i)=>h(Record,{key:i,title:l.name},p(L(l.summary)),p(L(l.condition)),p(L(l.check),'notice'),h(Sources,{entries:sourceOf(l),L}))),t('noMatch')),
   h(Record,{title:L(WMS.title)},p(L(WMS.detail)),p(L(WMS.action)),h(Sources,{entries:[WMS.contact,WMS.intake],L})),
   h('h3',null,L(LOAN_TITLE)),p(L(LOAN_NOTE),'smallprint'),
   ...loanTerms(where,security).map(item=>h(Record,{key:item.name,title:item.name},...item.terms.map((term,i)=>h('p',{key:i},L(term))),h(Sources,{entries:[{url:item.url,label:item.name,reviewed:item.reviewed}],L}))));
 }
 function InstitutionDirectory({L,t,ids,lang}){
  const [state,setState]=React.useState('all'),[query,setQuery]=React.useState('');
  const shortlist=searchShortlist(state,query);
  const loc=(...a)=>L(tr(...a));
  return h(F,null,h('h2',{className:'section-title'},loc('Find and verify schools and colleges','शाळा व महाविद्यालये शोधा आणि पडताळा','स्कूल और कॉलेज खोजें तथा सत्यापित करें')),
   p(loc('Search the official nationwide directories first, then confirm programme approval, admissions and fees. These are live official portals, not a copied complete local database.','प्रथम अधिकृत देशव्यापी निर्देशिका शोधा, नंतर अभ्यासक्रम मान्यता, प्रवेश व शुल्क पडताळा. हे अधिकृत पोर्टल आहेत, संपूर्ण स्थानिक डेटाबेस नाही.','पहले आधिकारिक देशव्यापी निर्देशिकाएँ खोजें, फिर पाठ्यक्रम मंजूरी, प्रवेश और फीस जाँचें। ये आधिकारिक पोर्टल हैं, पूरी स्थानीय डेटाबेस प्रति नहीं।')),
   h(Filter,{id:ids[0],label:tr('Select state','राज्य निवडा','राज्य चुनें'),options:SOURCE_REGIONS,value:state,setValue:setState,L}),
   h('div',{className:'cards-small'},...directorySources(state).map((s,i)=>h('div',{className:'notice',key:i},h('strong',null,s.name),p(L(s.purpose)),external(loc('Open official portal','अधिकृत पोर्टल उघडा','आधिकारिक पोर्टल खोलें'),s.url)))),
   h('a',{className:'action alt',href:'../institutions/directory.html?lang='+lang},loc('Search national school and college records','देशभरातील शाळा आणि महाविद्यालये शोधा','देशभर के स्कूल और कॉलेज खोजें')),
   h('h3',null,loc('Selected regional and metro institutions','निवडक प्रादेशिक व महानगरी संस्था','चुने क्षेत्रीय व महानगरी संस्थान')),
   p(loc('Published directory and 2025 ranking references, not current course/fee guarantees. Use the complete official directory above for other institutions.','प्रकाशित निर्देशिका आणि २०२५ क्रमवारी संदर्भ; चालू अभ्यासक्रम/शुल्क हमी नाही. इतर संस्थांसाठी वरील पूर्ण अधिकृत निर्देशिका पहा.','प्रकाशित निर्देशिका व 2025 रैंकिंग संदर्भ; वर्तमान पाठ्यक्रम/फीस की गारंटी नहीं। अन्य संस्थानों के लिए ऊपर पूरी आधिकारिक निर्देशिका देखें।')),
   h('label',{htmlFor:'institution-query'},loc('Search selected institutions by name or city (English names)','निवडक संस्थांचे नाव किंवा शहर शोधा (इंग्रजी नाव)','चुने संस्थान का नाम या शहर खोजें (अंग्रेज़ी नाम)')),
   h('input',{id:'institution-query',type:'search',value:query,onChange:e=>setQuery(e.target.value)}),
   results(shortlist.map((s,i)=>h(Record,{key:i,title:s.name+' · '+s.city},p(s.year,'smallprint'),external(loc('Verify source listing','यादी पडताळा','सूची सत्यापित करें'),s.source))),t('noMatch')));
 }
 function Regional({L,t,T,ids,field}){
  const [region,setRegion]=React.useState('all');
  const items=findColleges({region,field,level:'all'});
  return h(F,null,heading('regional',t('regional')),p(t('regionalNote')),h(Filter,{id:ids[0],label:T.region,options:REGIONS,value:region,setValue:setRegion,L}),
   results(items.map((c,i)=>h(Record,{key:i,title:c.name+' · '+c.area},h('ul',null,...c.programs.filter(q=>field==='all'||q.field===field).map((q,j)=>h('li',{key:j},q.name))),c.phone?p(c.phone,'smallprint'):null,h(Sources,{entries:[c.evidence],L}))),t('noMatch')));
 }
 function CostTable({L,t,money,record,b}){
  if(b?.quoteOnly)return p(t('quoteOnly'),'notice warning');
  if(b?.scenarios?.length===3){
   const rows=b.scenarios;
   const list=[...COST_ROWS.map(([k,label])=>[L(label),rows.map(s=>s.rows[k])]),[t('oneTime'),rows.map(s=>s.once)],[t('buffer'),rows.map(s=>s.first.reserve)],[t('deposit'),rows.map(s=>s.deposit)],[t('scenario'),rows.map(s=>s.courseCash)]];
   return h(F,null,p([b.yearCount+' '+t('year'),t('fee')+': '+money(b.fee),b.months+' '+t('months'),b.inflation+'% '+t('inflation'),b.buffer+'% '+t('buffer')].join(' · '),'notice'),
    h('div',{className:'table-scroll'},h('table',null,h('caption',{className:'smallprint'},t('firstYear')),h('thead',null,h('tr',null,h('th',null,t('costs')),...BUDGET_LABELS.map((v,i)=>h('th',{key:i,className:'numeric'},L(v))))),
    h('tbody',null,...list.map(([label,values],i)=>h('tr',{key:i},h('th',{scope:'row'},label),...values.map((v,j)=>h('td',{key:j,className:'numeric'},money(v)))))))),p(t('costNote'),'smallprint'));
  }
  if(validCost(record?.cost)){
   const c=record.cost;
   return h(F,null,p(L(c.unit)),h('div',{className:'table-scroll'},h('table',null,h('thead',null,h('tr',null,...BUDGET_LABELS.map((v,i)=>h('th',{key:i},L(v))))),h('tbody',null,h('tr',null,...[c.low,c.mid,c.high].map((v,i)=>h('td',{key:i},money(v))))))),p(L(c.note),'notice warning'),p(t('costNote'),'smallprint'));
  }
  return p(t('quoteOnly'),'notice warning');
 }
 function Costs({L,t,T,lang,ids,money,record,b}){
  const [scenario,setScenario]=React.useState('blank'),[values,setValues]=React.useState(()=>({...scenarioAmounts(b,'blank'),grant:'0',family:'0'}));
  const update=(key,value)=>setValues(v=>({...v,[key]:value}));
  const choose=index=>{setScenario(index);setValues(v=>({...v,...scenarioAmounts(b,index)}))};
  const result=costTotals(values);
  const fields=[...COST_ROWS,['once',T.oneTime],['reserve',T.reserve],['grant',T.grant],['family',T.family]];
  return h(F,null,heading('costs',t('costs')),h(CostTable,{L,t,money,record,b}),h('a',{className:'action alt',href:'../fees.html?lang='+lang},t('feeLink')),h('h3',null,t('calculator')),p(t('costIntro'),'smallprint'),
   b?.scenarios?h(Filter,{id:ids[0],label:tr('Load an estimated scenario','अंदाजाचा पर्याय निवडा','अनुमान का विकल्प चुनें'),options:Object.fromEntries([['blank',tr('Enter my own costs','स्वतःचा खर्च भरा','अपना खर्च भरें')],...BUDGET_LABELS.map((v,i)=>[String(i),v])]),value:scenario,setValue:choose,L}):null,
   h('div',{className:'cost-form'},...fields.map(([key,label])=>h('div',{key,className:'cost-row'},h('label',{htmlFor:'cost-'+key},L(label)),h('input',{id:'cost-'+key,type:'number',min:'0',max:'1000000000',step:'1',value:values[key],onChange:e=>update(key,e.target.value)})))),
   h('div',{className:'cost-totals','aria-live':'polite'},h('div',null,h('span',null,t('total')),h('output',null,money(result.total))),h('div',{className:'shortfall'},h('span',null,t('shortfall')),h('output',null,money(result.shortfall)))),p(t('costNote'),'smallprint'));
 }
 function mount(node,component,props){
  if(!node)return;
  // Preserve stable IDs already allocated by fallback for linked labels.
  const ids=[...node.querySelectorAll('select')].map(s=>s.id);
  const root=createRoot(node);
  try{const render=()=>root.render(h(component,{...props,ids}));flushSync?flushSync(render):render();roots.push({root,node});node.dataset.reactOwned='true'}
  catch(error){root.unmount();throw error}
 }
 function unmountAll(){for(const {root,node} of roots.splice(0)){root.unmount();delete node.dataset.reactOwned}}
 function mountAll(main,props){
  mount(main.querySelector('#costs'),Costs,props);
  mount(main.querySelector('#scholarships'),Scholarships,props);
  mount(main.querySelector('#funding'),Funding,props);
  mount(main.querySelector('#institution-directory'),InstitutionDirectory,props);
  mount(main.querySelector('#regional'),Regional,props);
 }
 return {mountAll,unmountAll}
}
