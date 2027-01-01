import {loadStateContacts,directoryContact,programmeContact,contactName,contactBlock} from './institution-contacts.mjs?v=23';
import {EXAMS,STREAMS,examsFor,streamFor,assembleRows,filterRows,scoreStatus,validScore,MATCHES,COMPONENT_FIELDS,componentRange} from './explorer-core.mjs?v=9-distance10-jnc1';
import {combineFeeQuotes,fetchFRAFees,fetchCOMEDKFees,NATIONAL_COST_RECORDS} from './fee-evidence.mjs?v=20261227-fee2';
import {RANKS} from './comedk-ranks.mjs?v=1';
import {INTERNATIONAL} from './international-programmes.mjs?v=1';
import {DOMESTIC_ADMISSIONS} from './domestic-admissions.mjs?v=31';
import {nationalManifest,districtRecords,official} from './national-directory.mjs';
import {lookupPin,matchPinDistricts,validPin,pinRouteUrl} from './pin-directory.mjs?v=20261231-fallback1';
import {campusPoint,pinReference,coarseOrigin,distanceToRow,distanceLabel} from './campus-distance.mjs?v=10';
import {React, createRoot} from "../assets/react-runtime.mjs";
const {createElement:h,useEffect,useRef,useState}=React;
const fields=['listening','reading','speaking','writing','physics','chemistry','mathematics','biology'];
const statuses={'historical-match':'Within 2026 closing rank','outside-historical':'Outside 2026 closing rank','minimum-met':'Published score minimum met','below-minimum':'Below published score minimum','prior-cycle-minimum-met':'Prior-cycle minimum met — reconfirm','prior-cycle-below':'Below prior-cycle minimum','unknown':'No comparable score evidence','incomplete':'More eligibility information needed','invalid':'Invalid score','not-entered':'Score not entered'};
const selected=streamFor(new URLSearchParams(location.search).get('path')||'');
const defaults=()=>({stream:selected,query:'',country:'',state:'',exam:'',score:'',result:'Expected',category:'GM',components:Object.fromEntries(fields.map(k=>[k,''])),budget:'',includeUnknownFee:true,onlyMatches:false,includeBelow:true,sort:'name',origin:null,radius:'',includeUnknownDistance:true});
const initialRows=()=>assembleRows(combineFeeQuotes(),RANKS,INTERNATIONAL,DOMESTIC_ADMISSIONS);
function SafeLink({url,children}){let href;try{const u=new URL(url,location.href);if(u.protocol==='https:'||u.origin===location.origin)href=u.href}catch{}return h('a',{href},children)}
const link=(url,label,key)=>h(SafeLink,{key,url},label);
const meta=(txt)=>h('div',{className:'meta'},txt);
const observationKey=r=>JSON.stringify([r.country,r.state,r.institution,r.program,r.year,r.amount,r.route,r.source,r.kind]);
function DistanceEvidence({r,origin}){if(!origin||r.country!=='India')return null;const p=campusPoint(r);return h('div',{className:'meta'},distanceLabel(distanceToRow(r,origin)),p? h(React.Fragment,null,' · ',link(p.source,'Published campus point'),p.programmeScope?h(React.Fragment,null,' · ',p.name,' · ',link(p.programmeScope.source,'Programme campus assignment')):null,p.postalSource?h(React.Fragment,null,' · ',link(p.postalSource,'Campus postal address')):null):null)}
function DirectionsLink({pin,contact,state,country='India',row}){if(contact.map==='')return null;const point=campusPoint(row),destination=point?.programmeScope?{name:point.name,address:point.pin}:contact;const url=pinRouteUrl(pin,destination,state,country);return url?h('button',{type:'button',className:'subtle',onClick:()=>window.open(url,'_blank','noopener,noreferrer')},'Get travel distance & directions (Maps)'):null}
const moneyINR=n=>'₹'+n.toLocaleString('en-IN');
const componentLabel=k=>k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,x=>x.toUpperCase());
function FeeComponents({components}){
 const entries=Object.entries(components||{}).filter(([,v])=>Number.isFinite(v)&&v>=0);
 return entries.length?h('div',{className:'info'},h('strong',null,'Published cost components'),h('p',{className:'small'},'Some amounts are deposits, alternative quotas or recurring charges; do not add blindly.'),h('dl',null,...entries.map(([k,v])=>h('div',{key:k},h('dt',null,componentLabel(k)),h('dd',null,moneyINR(v)))))):null
}
function ScopedCosts({f}){
 if(f.country&&f.country!=='India')return null;
 const records=filterRows(NATIONAL_COST_RECORDS.map(r=>({...r,country:'India',streams:r.id.includes('igrua')?['aviation']:undefined})),{...f,budget:'',exam:'',score:'',onlyMatches:false,includeBelow:true,sort:'name',origin:null});
 if(!records.length)return null;
 return h('section',{id:'scoped-costs',className:'directory'},h('h2',null,'Other published cost schedules'),h('p',null,'Admission cash, combined fees and full-course charges are not annual tuition. These figures are not filtered by the annual fee budget or by marks or distance. Verify dates, selection rules and additional charges.'),
 ...records.map(r=>h('details',{key:r.id,className:'college'},h('summary',null,r.institution+' · '+r.program+' · '+moneyINR(r.amount)+' ('+r.period+')'),h('p',null,r.year+' · '+r.route),h('p',null,r.note),h(FeeComponents,{components:r.components}),link(r.source,'Official published cost schedule'))))
}
function ProgrammeCard({r,f,chosen,full,onCompare,contacts,routePin}){
 const contact=programmeContact(r,contacts);

 const s=scoreStatus(r,f);
 return h('article',{className:'college'},h('div',null,meta([r.country,r.state].filter(Boolean).join(' · ')),h('h3',null,contactName(h,contact)),h('p',{className:'program'},r.program),contactBlock(h,contact),h(DistanceEvidence,{r,origin:f.origin}),h(DirectionsLink,{pin:routePin,contact,state:r.state,country:r.country,row:r}),
   h('span',{className:'tag '+(MATCHES.has(s)?'match':s.includes('below')||s.includes('outside')?'below':'')},statuses[s]),r.route?h('p',{className:'meta'},r.route+' · '+r.year):null),
  h('div',{className:'money'},r.amount!=null&&r.country==='India'?h(React.Fragment,null,h('div',{className:'amount'},'₹'+r.amount.toLocaleString('en-IN')),meta('Annual academic fee')):meta('Fee not verified'),h('button',{type:'button',className:'compare-toggle','aria-pressed':chosen,disabled:!chosen&&full,onClick:onCompare},chosen?'Remove from comparison':'Compare')),
  h('details',null,h('summary',null,'Evidence & next steps'),
   r.amount!=null?h('p',null,'Fee observation: '+(r.kind||'published academic fee')+' · '+r.year+'. Hostel, food, transport and other charges may be extra.'):null,
   ...(r.ranks||[]).map((rank,i)=>h(React.Fragment,{key:'rank'+i},h('p',null,'COMEDK '+rank.year+' · Round '+rank.round+' · '+rank.category+' closing rank: '+rank.rank.toLocaleString('en-IN')),link(rank.source,'Official closing-rank report'))),
   ...(r.requirements||[]).map((rule,i)=>h('p',{key:'rule'+i},(EXAMS[rule.exam]?.label||rule.exam)+': '+(rule.historicalRank?'2026 closing rank '+rule.max:rule.min)+(rule.components?' · '+Object.entries(rule.components).map(([k,v])=>k+' '+v).join(', '):'')+(rule.qualifier?' · '+rule.qualifier:'')+(rule.priorCycle?' · Prior cycle only':''))),
   h(FeeComponents,{components:r.components}),r.note?h('p',null,r.note):null,link(r.source,r.country==='India'?(r.amount==null?'Official admission evidence':'Official fee / programme evidence'):'Official programme & admissions'),
   ...(r.additionalSources||[]).map((extra,i)=>typeof extra==='string'?link(extra,'Additional official source',i):extra.url?link(extra.url,extra.label||'Additional official source',i):null),
   r.country==='India'?h(React.Fragment,null,link(official.college,'Verify in AISHE'),link('../fees.html','Estimate total cost')):null))
}
const option=(value,label)=>h('option',{key:value,value},label);
const label=(text,control)=>h('label',null,text,control);
const select=(id,value,onChange,options)=>h('select',{id,value,onChange},options);
const asOptions=(xs)=>xs.map(x=>option(x,x));
const labels={listening:'Listening',reading:'Reading',speaking:'Speaking',writing:'Writing',physics:'Physics (%)',chemistry:'Chemistry (%)',mathematics:'Mathematics (%)',biology:'Biology (%)'};
function Explorer(){
 useEffect(()=>{document.querySelector('main')?.setAttribute?.('data-react-app','programmes')},[]);
 const [f,setF]=useState(defaults),[rows,setRows]=useState(initialRows),[manifest,setManifest]=useState(null),[loadNote,setLoadNote]=useState('Loading fee snapshots…'),[limit,setLimit]=useState(24);
 const [contacts,setContacts]=useState({});
 const [comparison,setComparison]=useState([]); 
 const toggleComparison=r=>setComparison(prev=>prev.some(x=>observationKey(x)===observationKey(r))?prev.filter(x=>observationKey(x)!==observationKey(r)):prev.length<3?[...prev,r]:prev);
 const [district,setDistrict]=useState(''),[directoryResults,setDirectoryResults]=useState([]),[districtStatus,setDistrictStatus]=useState('');
 const [pin,setPin]=useState(''),[pinStatus,setPinStatus]=useState(''),[pinBusy,setPinBusy]=useState(false),[routePin,setRoutePin]=useState('');
 const request=useRef(0),pinRequest=useRef(0),locationRequest=useRef(0);
 const [originStatus,setOriginStatus]=useState('');
 useEffect(()=>{let active=true;Promise.allSettled([fetchFRAFees(),fetchCOMEDKFees(),nationalManifest()]).then(settled=>{
  if(!active)return;
  const fra=settled[0].status==='fulfilled'?settled[0].value.rows:[],comedk=settled[1].status==='fulfilled'?settled[1].value.records:[];
  setManifest(settled[2].status==='fulfilled'?settled[2].value:null);
  setRows(assembleRows(combineFeeQuotes({fra,comedk}),RANKS,INTERNATIONAL,DOMESTIC_ADMISSIONS));
  setLoadNote((fra.length&&comedk.length?'Published fee snapshots loaded':'Some fee snapshots unavailable')+' · '+(RANKS.length+DOMESTIC_ADMISSIONS.flatMap(r=>r.requirements).filter(q=>q.historicalRank).length)+' rank observations · '+DOMESTIC_ADMISSIONS.length+' domestic admission observations')
 });return()=>{active=false}},[]);
 const countries=[...new Set(rows.map(r=>r.country))].sort();
 const states=[...new Set([...rows.filter(x=>!f.country||x.country===f.country).map(r=>r.state).filter(Boolean),...(!f.country||f.country==='India'?(manifest?.kinds.college.states||[]).map(s=>s.name):[])])].sort();
 const stateRecord=manifest?.kinds.college.states.find(x=>x.name===f.state);
 const districts=stateRecord?.districts||[];
 const exams=examsFor(f.stream),e=EXAMS[f.exam],active=COMPONENT_FIELDS[f.exam]||[],range=componentRange(f.exam),subjects=f.exam==='pcm'||f.exam==='pcb';
 const scoreHelp=e?(subjects?'Use the exact aggregate for the selected three subjects and individual marks including practicals, not your all-subject percentage. Convert marks to percentages using the marksheet maximum.':e.rank?'Enter the rank in the selected exam; lower is better. No marks-to-rank conversion.':'Enter the result in the published scale. Unknown requirements are not assumed to match.'):'Choose the exam relevant to your intended programme.';
 const invalid=f.score!==''&&!validScore(f.exam,f.score),budgetInvalid=f.budget!==''&&(!Number.isFinite(+f.budget)||+f.budget<0);
 const hits=invalid||budgetInvalid?[]:filterRows(rows,f),matches=hits.filter(r=>MATCHES.has(scoreStatus(r,f))).length;
 const visibleStates=[...new Set([...hits.slice(0,limit),...comparison].filter(r=>r.country==='India').map(r=>r.state).concat(f.state&&f.country!=='USA'?[f.state]:[]).filter(Boolean))].sort().join('|');
 useEffect(()=>{let active=true;for(const state of visibleStates.split('|').filter(Boolean)){loadStateContacts(state).then(index=>{if(active)setContacts(prev=>({...prev,[state]:index}))})}return()=>{active=false}},[visibleStates]);
 const distanceCount=f.origin?hits.filter(r=>distanceToRow(r,f.origin)!==null).length:null;
 const status=invalid?'Enter a valid score for the selected exam.':budgetInvalid?'Enter a non-negative annual fee budget.':hits.length.toLocaleString('en-IN')+' programme / fee observations · '+(f.score!==''?matches+' evidence matches · ':'')+loadNote+(distanceCount!==null?' · '+distanceCount+' with published campus point; '+(hits.length-distanceCount)+' without comparable distance':'');
 function change(patch){setF(prev=>({...prev,...patch}));setLimit(24)}
 function clearDirectory(){request.current++;setDirectoryResults([]);setDistrictStatus('')}
 function changeState(value){clearDirectory();setDistrict('');change({state:value})}
 function changeCountry(value){clearDirectory();setDistrict('');if(value!=='India')clearOrigin();change({country:value,state:''})}
 function changeStream(value){const next=examsFor(value);change(next.includes(f.exam)?{stream:value}:{stream:value,exam:'',score:'',components:defaults().components})}
 function clearOrigin(){locationRequest.current++;setOriginStatus('');setF(prev=>({...prev,origin:null,radius:'',includeUnknownDistance:true,sort:prev.sort==='distance'?'name':prev.sort}));setLimit(24)}
 function resetPin(){pinRequest.current++;setPinStatus('');setPinBusy(false);setRoutePin('');clearOrigin()}
 function useOrigin(origin){clearDirectory();setDistrict('');setOriginStatus('');change({origin,radius:'',includeUnknownDistance:true,sort:'distance',country:'India',state:''})}
 function useDevice(){const id=++locationRequest.current,geo=globalThis.navigator?.geolocation;if(!geo){setOriginStatus('Device location unavailable. Try a supported PIN reference.');return}setOriginStatus('Waiting for device location permission…');geo.getCurrentPosition(position=>{if(id!==locationRequest.current)return;const origin=coarseOrigin(position);if(origin)useOrigin(origin);else setOriginStatus('Approximate device location must be in the India search area.')},()=>{if(id===locationRequest.current)setOriginStatus('Device location unavailable or permission not granted.')},{enableHighAccuracy:false,timeout:10000,maximumAge:0})}
 function reset(){setComparison([]);setF(defaults());setLimit(24);setPin('');resetPin();clearDirectory();setDistrict('')}
 async function loadDistrict(d){if(!d)return;const id=++request.current;setDirectoryResults([]);setDistrictStatus('Loading district…');try{const data=await districtRecords('college',d);if(id!==request.current)return;setDirectoryResults(data.slice(0,100));setDistrictStatus(data.length+' college directory records · first 100 shown. Programme, fee and admission evidence not verified.')}catch{if(id===request.current)setDistrictStatus('Directory snapshot unavailable. Use the official directory.')}}
 async function findPin(){const value=pin.trim(),id=++pinRequest.current;if(!validPin(value)){setRoutePin('');setPinStatus('Enter a valid six-digit Indian PIN.');return}setRoutePin('');setPinBusy(true);setPinStatus('Finding postal district…');try{const data=await lookupPin(value);if(id!==pinRequest.current)return;setRoutePin(value);const m=matchPinDistricts(manifest,'college',data);setPinStatus([...new Set(data.map(r=>r.district+', '+r.state))].join(' · ')+'. '+(m.length===1?'District selected.':'Choose the appropriate district manually.')+(data.some(x=>x.provenance==='district-snapshot')?' Government district snapshot (not current postal validation): '+data.map(x=>x.district+' '+x.published+' '+x.source).join(' · ')+'.':'')+' Use the Maps directions button to check road distance and travel time.');if(m.length===1){clearDirectory();change({country:'India',state:m[0].state});setDistrict(String(m[0].districtIndex));const d=manifest?.kinds.college.states.find(x=>x.name===m[0].state)?.districts[m[0].districtIndex];loadDistrict(d)}}catch{if(id===pinRequest.current){setRoutePin(value);setPinStatus('Postal lookup unavailable; PIN not verified. Choose state and district manually. Maps directions can still try the entered PIN: confirm the starting area before travelling.')}}finally{if(id===pinRequest.current)setPinBusy(false)}}
 function field(id,key,props){return h('input',{id,value:f[key],onChange:event=>change({[key]:event.target.value}),...props})}
 function check(id,key,caption){return h('label',{className:'check'},h('input',{type:'checkbox',id,checked:f[key],onChange:event=>change({[key]:event.target.checked})}),' '+caption)}
 return h(React.Fragment,null,h('aside',{'aria-label':'Programme filters'},h('div',{className:'filter-head'},h('h2',null,'Refine results'),h('button',{id:'reset',type:'button',className:'subtle',onClick:reset},'Reset')),
 label('Stream',select('stream',f.stream,event=>changeStream(event.target.value),Object.entries(STREAMS).map(([k,v])=>option(k,v)))),
 label('Search institution or programme',field('query','query',{type:'search',placeholder:'e.g. Computer Science, Belagavi'})),
 label('Country',select('country',f.country,event=>changeCountry(event.target.value),[option('','All countries'),...asOptions(countries)])),
 label('State / region',select('state',f.state,event=>changeState(event.target.value),[option('','All regions'),...asOptions(states)])),
 h('fieldset',null,h('legend',null,'Your academic results'),
 label('Exam / score system',select('exam',f.exam,event=>change({exam:event.target.value,score:'',components:defaults().components}),[option('','Choose an exam'),...exams.map(x=>option(x,EXAMS[x].label))])),
 label('Score, rank or aggregate',field('score','score',{type:'number',placeholder:'Enter actual or expected result',disabled:!e,min:e?.min??undefined,max:e?.max??undefined,step:e?.rank?1:'any','aria-invalid':invalid})),
 label('Result status',select('result',f.result,event=>change({result:event.target.value}),asOptions(['Expected','Actual']))),
 h('div',{id:'category-wrap',hidden:f.exam!=='comedk'},label('COMEDK seat category',select('category',f.category,event=>change({category:event.target.value}),[option('GM','GM — General Merit'),option('KKR','KKR — eligible region quota')]))),
 h('div',{id:'bands',hidden:active.length===0},h('p',null,subjects?'Individual subject percentages (where required)':f.exam==='ielts'?'IELTS individual bands (0–9)':f.exam==='toefl'?'TOEFL individual scores (1–6)':'TOEFL legacy section scores (0–30)'),
 h('div',{className:'band-grid'},...fields.map(k=>h('label',{key:k,hidden:!active.includes(k)},labels[k],h('input',{id:k,type:'number',min:range.min,max:range.max,step:range.step,value:f.components[k],onChange:event=>change({components:{...f.components,[k]:event.target.value}})}))))),
 h('p',{id:'score-help',className:'small'},scoreHelp),check('matches','onlyMatches','Only evidence matches'),check('below','includeBelow','Show below-threshold results')),
 label('Annual academic fee budget (₹)',field('budget','budget',{type:'number',min:'0',step:'1000',placeholder:'No maximum','aria-invalid':budgetInvalid})),
 check('unknown-fee','includeUnknownFee','Include unknown fees'),
 h('label',null,'PIN code ',h('small',null,'India only'),h('div',{className:'inline'},h('input',{id:'pin',maxLength:6,inputMode:'numeric',autoComplete:'off',placeholder:'e.g. 416509',value:pin,onChange:event=>{resetPin();setPin(event.target.value)}}),h('button',{id:'pin-find',type:'button',disabled:pinBusy,onClick:findPin},'Find'))),
 h('p',{className:'small'},'PIN lookup uses the public India Post repository only when you press Find. If unavailable, selected government district snapshots are used. No scores or PINs are saved. After Find, the Maps directions button opens the route from the entered postal area only when clicked, even if the postal service is unavailable. When lookup fails, the PIN is unverified. Google receives the PIN and institution destination, never your scores. Confirm the campus and actual starting point.'),h('p',{id:'pin-status',role:'status',className:'small'},pinStatus),
 h('fieldset',null,h('legend',null,'Distance & radius (India)'),h('p',{className:'small'},'Only a limited set of published campus/site points is supported. PINs are not geocoded to a home or centroid. Distances are straight-line estimates, not road distance or time. Unknown points are retained by default.'),
 routePin?pinReference(routePin)?h('div',null,h('button',{id:'pin-reference',type:'button',className:'subtle',onClick:()=>{locationRequest.current++;useOrigin({...pinReference(routePin),kind:'pin-reference'})}},'Use '+pinReference(routePin).name+' as PIN reference'),link(pinReference(routePin).source,'Published reference point')):h('p',{className:'small'},'No published reference point for this PIN. Use approximate device location or Maps directions.'):null,
 h('button',{id:'device-location',type:'button',className:'subtle',onClick:useDevice},'Use approximate device location'),
 h('p',{className:'small'},'Only on request. Coordinates rounded locally to two decimals; never saved or sent.'),
 h('p',{id:'origin-status',role:'status',className:'small'},originStatus||(f.origin?(f.origin.kind==='device'?'Using approximate device location (rounded locally).':'Using published campus reference: '+f.origin.name+' · '+f.origin.pin+'.'):'')),
 f.origin?h('button',{id:'clear-origin',type:'button',className:'subtle',onClick:clearOrigin},'Clear distance origin'):null,
 label('Straight-line radius',h('select',{id:'radius',value:f.radius,disabled:!f.origin,onChange:event=>change({radius:event.target.value})},[option('','No maximum'),...[25,50,100,250,500,1000,2000].map(x=>option(String(x),x+' km'))])),
 h('label',{className:'check'},h('input',{type:'checkbox',id:'unknown-distance',checked:f.includeUnknownDistance,disabled:!f.origin,onChange:event=>change({includeUnknownDistance:event.target.checked})}),' Include campuses with unknown distance'))),
 h('section',{className:'results'},h('div',{className:'result-head'},h('div',null,h('h2',null,'Explore programmes'),h('p',{id:'status',role:'status'},status)),
 label('Sort',select('sort',f.sort,event=>change({sort:event.target.value}),[option('name','Evidence / name'),option('fee','Annual fee'),h('option',{value:'distance',key:'distance',disabled:!f.origin},'Straight-line distance')]))),
 h('div',{className:'info'},'A historic closing rank is not an admission offer. A published minimum only tests that requirement. Prior-cycle marks requirements are historical, not current eligibility. The institution decides eligibility; confirm fees, seats and deadlines before applying.'),
 h('section',{id:'programme-compare',className:'compare-workspace','aria-labelledby':'compare-title'},
 h('div',{className:'compare-heading'},h('h2',{id:'compare-title'},'Compare programmes'),h('span',{role:'status'},comparison.length+' / 3 selected'),comparison.length?h('button',{id:'compare-clear',type:'button',className:'subtle',onClick:()=>setComparison([])},'Clear comparison'):null),
 h('p',{className:'small'},'Select up to three published observations. Your shortlist stays visible as filters change. No selection is saved or transmitted.'),
 comparison.length?h('div',{className:'compare-scroller',tabIndex:0,role:'region','aria-label':'Programme comparison table'},h('table',{className:'compare-table'},
 h('caption',null,'Compare dated evidence; not an admission promise or a complete cost estimate.'),
 h('thead',null,h('tr',null,h('th',{scope:'col'},'Evidence'),...comparison.map((r,i)=>h('th',{scope:'col',key:observationKey(r)},h('strong',null,r.institution),h('div',null,r.program),h('button',{type:'button',id:'compare-remove-'+i,className:'subtle',onClick:()=>toggleComparison(r),'aria-label':'Remove '+r.institution+' '+r.program},'Remove'))))),
 h('tbody',null,...[
 ['Location',r=>[r.state,r.country].filter(Boolean).join(' · ')],
 ['Annual academic fee',r=>r.amount!=null&&r.country==='India'?'₹'+r.amount.toLocaleString('en-IN'):'Not verified'],
 ['Admission evidence',r=>statuses[scoreStatus(r,f)]],
 ['Evidence period',r=>[r.year,r.route].filter(Boolean).join(' · ')||'Not specified'],
 ['Straight-line distance',r=>f.origin?(r.country==='India'?h(DistanceEvidence,{r,origin:f.origin}):'Not verified'):'Choose a distance origin'],
 ['Distance from PIN',r=>r.country==='India'&&routePin?h(DirectionsLink,{pin:routePin,contact:programmeContact(r,contacts[r.state]),state:r.state,country:r.country,row:r}):'Not verified'], 
 ['Institution contacts',r=>contactBlock(h,programmeContact(r,contacts[r.state]))],
 ['Official source',r=>link(r.source,'Open published evidence')]
 ].map(([name,render])=>h('tr',{key:name},h('th',{scope:'row'},name),...comparison.map(r=>h('td',{key:observationKey(r)},render(r)))))))):null),
 h('div',{id:'results'},hits.length?hits.slice(0,limit).map((r,i)=>h(ProgrammeCard,{key:[r.country,r.state,r.institution,r.program,r.year,r.amount,i].join('|'),r,f,routePin,contacts:contacts[r.state],chosen:comparison.some(x=>observationKey(x)===observationKey(r)),full:comparison.length>=3,onCompare:()=>toggleComparison(r)})):h('p',{className:'info'},invalid||budgetInvalid?'Correct the filters to see results.':'No published observations match these filters. Broaden your search or use the nationwide directory.')),
 h('button',{id:'more',type:'button',hidden:hits.length<=limit,onClick:()=>setLimit(n=>n+24)},'Show more programmes'),
 h(ScopedCosts,{f}),h('section',{className:'directory'},h('h2',null,'Explore the nationwide directory'),h('p',null,'These institutions have directory records, not verified programme eligibility. Use state, district or PIN to browse colleges and schools independently.'),
 label('District',select('district',district,event=>{clearDirectory();setDistrict(event.target.value)},[option('',stateRecord?'Choose district':'Choose a state first'),...districts.map((d,i)=>option(String(i),d.name+' ('+d.count+')'))])),
 h('button',{id:'load-district',type:'button',disabled:!stateRecord,onClick:()=>loadDistrict(district===''?null:districts[Number(district)])},'Load college records'),h('p',{id:'district-status',role:'status'},districtStatus),
 h('ul',{id:'directory-results'},...directoryResults.map((x,i)=>h('li',{key:x[0]+':'+i},contactName(h,directoryContact(x,f.state,districts[Number(district)]?.name,contacts[f.state])),' · '+x[0]+(x[2]?' · '+x[2]:''),contactBlock(h,directoryContact(x,f.state,districts[Number(district)]?.name,contacts[f.state])),h(DirectionsLink,{pin:routePin,contact:directoryContact(x,f.state,districts[Number(district)]?.name,contacts[f.state]),state:f.state})))),h('a',{href:'directory.html'},'Open full college and school directory'))))
}
createRoot(document.querySelector('main')).render(h(Explorer));
