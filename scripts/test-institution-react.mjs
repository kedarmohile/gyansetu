// Regression tests of React-owned component state and interactions, using the real
// admission and directory modules and deterministic network fixtures. This harness
// does not replace browser/device visual and event-dispatch acceptance checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
let harness,generation=0;
const shim=`export const React=globalThis.__gsReactHarness.React;
export const createRoot=globalThis.__gsReactHarness.createRoot;`;
const mockedURL='data:text/javascript,'+encodeURIComponent(shim);
registerHooks({resolve(specifier,context,next){if(specifier.endsWith('/assets/react-runtime.mjs'))return {url:mockedURL+"#"+generation,shortCircuit:true};return next(specifier,context)}});
function setup(search,hash=''){
 generation++;
 let component,state=[],index=0,tree,effects=[];
 const React={Fragment:Symbol('fragment'),createElement(type,props,...children){return {type,props:props||{},children}},useState(initial){let i=index++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return [state[i],next=>state[i]=typeof next==='function'?next(state[i]):next]},useRef(value){let i=index++;if(!(i in state))state[i]={current:value};return state[i]},useEffect(effect){let i=index++;if(!(i in state)){state[i]=true;effects.push(effect)}}};
 function draw(){index=0;tree=component.type(component.props);for(const effect of effects.splice(0))effect();return tree}
 function find(node,id){if(!node||typeof node!=='object')return null;if(Array.isArray(node)){for(const child of node){const x=find(child,id);if(x)return x}return null}if(node.props?.id===id)return node;return find(node.children,id)}
 function x(id){const node=find(draw(),id);assert.ok(node,'missing element '+id);return node}
 function rendered(node,predicate){if(!node||typeof node!=='object')return null;if(Array.isArray(node)){for(const child of node){const found=rendered(child,predicate);if(found)return found}return null}if(typeof node.type==='function')return rendered(node.type({...node.props,children:node.children.length===1?node.children[0]:node.children}),predicate);if(predicate(node))return node;return rendered(node.children,predicate)}
 function change(id,value){x(id).props.onChange({target:{value,checked:value}});draw()}
 async function click(id){await x(id).props.onClick();draw()}
 globalThis.document={documentElement:{},querySelector:()=>({})};
 globalThis.location={search,hash,href:'https://gyansetuindia.org/institutions/explore.html'+search,origin:'https://gyansetuindia.org'};
 globalThis.__gsReactHarness=harness={React,createRoot(){return {render(el){component=el;draw()}}},x,change,click,draw,rendered,text(node){if(node==null||typeof node==='boolean')return '';if(typeof node!=='object')return String(node);if(Array.isArray(node))return node.map(harness.text).join('');if(typeof node.type==='function')return harness.text(node.type({...node.props,children:node.children.length===1?node.children[0]:node.children}));return harness.text(node.children)}};
 return harness
}
const file=(kind)=>kind+'-01234567890123456789.json';
const fixtureSchools=[['GS-S1','Fixture School','590001','Karnataka'],['GS-S2','Other School','','Karnataka'],...Array.from({length:203},(_,i)=>['GS-X'+(i+3),'Campus '+(i+3),'590001','Karnataka'])];
const manifest={schema:1,built:'fixture',sources:{school:{edition:'School fixture'},college:{edition:'College fixture'}},kinds:Object.fromEntries(['school','college'].map(kind=>{const count=kind==='school'?fixtureSchools.length:2;return [kind,{count,states:[{name:'Karnataka',count,districts:[{name:'Belagavi',count,file:file(kind)}]}]}]}))};
const requests=[];
globalThis.fetch=async url=>{
 const u=String(url);requests.push(u);
 const json=u.endsWith('manifest.json')?manifest:u.endsWith(file('college'))?[['GS-1','Fixture College','','Karnataka'],['GS-2','Fixture Institute','','Karnataka']]:u.endsWith(file('school'))?fixtureSchools:u.endsWith('590001.json')?[{pincode:'590001',officename:'Belgaum',Districtname:'Belgaum',statename:'Karnataka'}]:null;
 return {ok:json!==null,json:async()=>json}
};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('directory: language, kind, district load, text search, explicit PIN lookup and result application',async()=>{
 const H=setup('?kind=school&lang=en','#pin=590001');
 await import('../institutions/directory-react.mjs?integration');
 await flush();
 assert.equal(H.x('kind').props.value,'school');
 assert.equal(H.x('language').props.value,'en');
 assert.equal(H.x('pin').props.value,'590001');
 assert.ok(!requests.some(x=>x.endsWith('590001.json')),'PIN never fetched before explicit click');
 H.change('state','0');H.change('district','0');await H.click('load');
 assert.match(H.text(H.x('records')),/Fixture School/);
 assert.equal(H.x('records').children.length,100);
 assert.equal(H.x('previous-page').props.disabled,true);
 assert.doesNotMatch(H.text(H.x('records')),/Get travel distance/);
 await H.click('next-page');assert.equal(H.x('records').props.start,101);
 await H.click('next-page');assert.equal(H.x('records').props.start,201);assert.equal(H.x('records').children.length,5);
 assert.equal(H.x('next-page').props.disabled,true);
 await H.click('previous-page');assert.equal(H.x('records').props.start,101);
 H.change('query','Other');assert.doesNotMatch(H.text(H.x('records')),/Fixture School/);assert.match(H.text(H.x('records')),/Other School/);
 assert.equal(H.x('records').props.start,1);
 H.change('query','Fixture');await H.click('pin-find');
 assert.match(H.text(H.x('records')),/Get travel distance & directions/);
 const link=H.x('records').children[0].children.find(x=>x?.props?.className==='directory-route');
 const url=new URL(link.props.href);
 assert.equal(url.searchParams.get('origin'),'590001, India');
 assert.match(url.searchParams.get('destination'),/Fixture School, Belagavi, 590001, Karnataka, India/);
 assert.equal(link.props.rel,'noopener noreferrer');
 assert.ok(!requests.some(x=>x.includes('google.com/maps/dir')));
 H.change('pin','590002');assert.doesNotMatch(H.text(H.x('records')),/Get travel distance/);
 await H.click('pin-find');assert.doesNotMatch(H.text(H.x('records')),/Get travel distance/);
 H.change('pin','590001');
 H.change('kind','college');assert.equal(H.x('state').props.value,'');
 await H.click('pin-find');const pinBox=H.x('pin-results');assert.match(H.text(pinBox),/Belgaum/);
 const apply=pinBox.children.flat(Infinity).find(x=>x?.type==='button');assert.ok(apply);await apply.props.onClick();await flush();
 assert.equal(H.x('state').props.value,'0');assert.equal(H.x('district').props.value,'0');assert.match(H.text(H.x('records')),/Fixture College/);
 H.change('language','mr');assert.match(H.text(H.x('title')),/भारत संस्था निर्देशिका/);assert.equal(H.x('state').props.value,'');
});
test('programme explorer: path preset, score validation, component requirements, filters, reset and directory lookup',async()=>{
 const H=setup('?path=doctor');
 await import('../institutions/explorer-react.mjs?integration');
 await flush();
 assert.equal(H.x('stream').props.value,'medical');
 H.change('stream','international');H.change('exam','ielts');
 assert.equal(H.x('bands').props.hidden,false);
 assert.equal(H.x('listening').props.max,9);
 H.change('score','10');assert.equal(H.x('score').props['aria-invalid'],true);
 assert.match(H.text(H.x('status')),/valid score/);
 H.change('score','7');for(const id of ['listening','reading','speaking','writing'])H.change(id,'7');
 assert.equal(H.x('score').props['aria-invalid'],false);
 H.change('matches',true);assert.match(H.text(H.x('status')),/evidence matches/);
 // Selection uses the same row and evidence model as search.
 H.change('matches',false);
 H.change('budget','-100');assert.equal(H.x('budget').props['aria-invalid'],true);
 await H.click('reset');assert.equal(H.x('stream').props.value,'medical');assert.equal(H.x('exam').props.value,'');
 H.change('stream','all');const cards=H.x('results').children.flat(Infinity).filter(x=>x?.props?.onCompare);
 assert.ok(cards.length>=3,'at least three comparison candidates');
 for(const card of cards.slice(0,3)){card.props.onCompare();H.draw()}
 assert.match(H.text(H.x('programme-compare')),/3 \/ 3 selected/);
 assert.match(H.text(H.x('programme-compare')),/Official source/);
 H.change('query','unmatched-query');assert.match(H.text(H.x('programme-compare')),/3 \/ 3 selected/);
 await H.click('compare-remove-0');assert.match(H.text(H.x('programme-compare')),/2 \/ 3 selected/);
 await H.click('compare-clear');assert.match(H.text(H.x('programme-compare')),/0 \/ 3 selected/);
 H.change('pin','590001');await H.click('pin-find');await flush();assert.equal(H.x('country').props.value,'India');assert.equal(H.x('state').props.value,'Karnataka');
 assert.match(H.text(H.x('directory-results')),/Fixture College/);
 assert.match(H.text(H.x('directory-results')),/Get travel distance & directions/);
 assert.ok(!requests.some(x=>x.includes('google.com/maps/dir')), 'Maps not contacted before click');
 H.change('pin','590002');assert.doesNotMatch(H.text(H.x('directory-results')),/Get travel distance & directions/);
 await H.click('pin-find');assert.match(H.text(H.x('pin-status')),/PIN not verified/);
 assert.match(H.text(H.x('directory-results')),/Get travel distance & directions/);
 H.change('pin','123');await H.click('pin-find');assert.doesNotMatch(H.text(H.x('directory-results')),/Get travel distance & directions/);
 await H.click('reset');H.change('stream','all');H.change('pin','403726');await H.click('pin-find');
 assert.equal(H.x('radius').props.disabled,true);
 await H.click('pin-reference');assert.match(H.text(H.x('origin-status')),/BITS Pilani/);
 assert.equal(H.x('radius').props.disabled,false);
 assert.equal(H.x('sort').props.value,'distance');
 H.change('radius','100');H.change('unknown-distance',false);
 assert.match(H.text(H.x('results')),/K K Birla Goa campus/);
 assert.match(H.text(H.x('results')),/straight-line distance/);
 assert.doesNotMatch(H.text(H.x('results')),/Campus coordinates unavailable/);
 await H.click('clear-origin'); assert.equal(H.x('radius').props.disabled,true);
 assert.equal(H.x('sort').props.value,'name');
 await H.click('reset');H.change('stream','all');H.change('query','Kristu Jayanti');H.change('pin','562149');await H.click('pin-find');
 await H.click('pin-reference');H.change('radius','100');H.change('unknown-distance',false);
 assert.match(H.text(H.x('results')),/Kristu Jayanti Airport Road Campus/);
 const airportCard=H.rendered(H.x('results'),node=>node.type==='article'&&H.text(node).includes('Kristu Jayanti Airport Road Campus'));
 const campusLink=H.rendered(airportCard,node=>node.type==='a'&&node.props.href?.includes('campus=arc'));
 assert.equal(campusLink?.props.href,'https://kristujayanti.edu.in/programmes/?campus=arc');
 const route=H.rendered(airportCard,node=>node.type==='button'&&H.text(node)==='Get travel distance & directions (Maps)');
 assert.ok(route);let opened=null;globalThis.window={open(...args){opened=args}};
 route.props.onClick();assert.match(new URL(opened[0]).searchParams.get('destination'),/Kristu Jayanti Airport Road Campus, Bengaluru, 562149/);
 assert.equal(opened[2],'noopener,noreferrer');delete globalThis.window;
 assert.match(H.text(H.x('results')),/straight-line distance/);
 assert.doesNotMatch(H.text(H.x('results')),/Campus coordinates unavailable/);
 await H.click('reset');H.change('stream','aviation');H.change('query','Indira Gandhi');H.change('budget','1000');
 assert.match(H.text(H.draw()),/Other published cost schedules/);
 assert.match(H.text(H.draw()),/55,00,000/);
 assert.match(H.text(H.draw()),/full course/);
 assert.match(H.text(H.draw()),/not filtered by the annual fee budget/);
});

test('regional admissions: official published board minimum and annual fee filter; prior cycle and pass-only evidence stay distinct',async()=>{
 const {DOMESTIC_ADMISSIONS}=await import('../institutions/domestic-admissions.mjs');
 const {REGIONAL_ADMISSIONS}=await import('../institutions/region-admissions-2027.mjs');
 const {filterRows,scoreStatus}=await import('../institutions/explorer-core.mjs');
 assert.equal(REGIONAL_ADMISSIONS.length,12);
 assert.equal(new Set(DOMESTIC_ADMISSIONS.map(x=>x.id)).size,DOMESTIC_ADMISSIONS.length);
 assert.equal(REGIONAL_ADMISSIONS.filter(x=>Number.isFinite(x.amount)).length,9);
 for(const row of REGIONAL_ADMISSIONS){assert.match(row.source,/^https:\/\//);assert.ok(row.note.length>80);}
 const f={country:'India',state:'Maharashtra',stream:'law',exam:'board',score:'50',budget:'280000',onlyMatches:true,includeUnknownFee:false};
 assert.deepEqual(filterRows(REGIONAL_ADMISSIONS,f).map(x=>x.id),['mitwpu-2027-ba-llb']);
 const scms=REGIONAL_ADMISSIONS.find(x=>x.id==='scms-pune-2027-bba');
 assert.equal(scoreStatus(scms,{exam:'board',score:49}),'below-minimum');
 assert.equal(scoreStatus(scms,{exam:'board',score:50}),'minimum-met');
 const goa=REGIONAL_ADMISSIONS.find(x=>x.id==='goa-2026-ballb-vms');
 assert.equal(scoreStatus(goa,{exam:'board',score:60}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(goa,{exam:'board',score:44}),'prior-cycle-below');
 const christ=REGIONAL_ADMISSIONS.find(x=>x.id==='christ-2027-bba-karnataka');
 assert.equal(scoreStatus(christ,{exam:'board',score:95}),'unknown');
 const nls=REGIONAL_ADMISSIONS.find(x=>x.id==='nlsiu-2027-ballb');
 assert.equal(nls.amount,undefined,'published total including deposits must not become annual academic fee');
});


test('PIN route destination is encoded, India only, and never claims a numeric distance',async()=>{
 const {pinRouteUrl}=await import('../institutions/pin-directory.mjs?v=20261227-route1');
 const url=new URL(pinRouteUrl('590001',{name:'College & Science',address:'Campus, Belagavi'},'Karnataka'));
 assert.equal(url.origin,'https://www.google.com');
 assert.equal(url.pathname,'/maps/dir/');
 assert.equal(url.searchParams.get('origin'),'590001, India');
 assert.equal(url.searchParams.get('destination'),'College & Science, Campus, Belagavi, Karnataka, India');
 assert.equal(pinRouteUrl('590001',{name:'Oxford'},'England','United Kingdom'),null);
 assert.equal(pinRouteUrl('123',{name:'College'},'Karnataka'),null);
 assert.equal(pinRouteUrl('590001',{},'Karnataka'),null);
});



test('directory paging covers every filtered record; bounds and empty results are honest',async()=>{
 const {directoryPage,findRecords}=await import('../institutions/national-directory.mjs');
 const rows=fixtureSchools;
 const combined=[1,2,3].flatMap(p=>directoryPage(rows,'',p).rows);
 assert.deepEqual(combined,rows);assert.equal(new Set(combined.map(x=>x[0])).size,205);
 assert.equal(directoryPage(rows,'',999).page,3);assert.equal(directoryPage(rows,'',-1).page,1);
 assert.equal(directoryPage(rows,'',NaN).page,1);
 assert.deepEqual(directoryPage(rows,'unmatched',3),{count:0,pages:1,page:1,start:0,end:0,rows:[]});
 assert.equal(directoryPage(rows,'campus',3).rows.length,3);
 assert.equal(findRecords(rows,'campus').count,203);
 assert.equal(findRecords(rows,'campus').rows.length,100);
});

test('PIN fallback uses explicit source dates, preserves ambiguity and never invents coverage',async()=>{
 const {lookupPin}=await import('../institutions/pin-directory.mjs');
 const {DISTRICT_PIN_SNAPSHOTS}=await import('../institutions/pin-district-snapshot.mjs');
 const unavailable=async()=>({ok:false});
 assert.equal(new Set(DISTRICT_PIN_SNAPSHOTS.flatMap(x=>x.pins)).size,149);
 assert.equal((await lookupPin('416509',unavailable))[0].district,'Kolhapur');
 const bel=await lookupPin('590001',unavailable);
 assert.equal(bel[0].district,'Belagavi');assert.equal(bel[0].provenance,'district-snapshot');assert.match(bel[0].source,/belagavi.nic.in/);
 assert.equal((await lookupPin('411001',async()=>{throw Error('network')}))[0].district,'Pune');
 assert.deepEqual((await lookupPin('403401',unavailable)).map(x=>x.district),['North Goa','South Goa']);
 await assert.rejects(lookupPin('590002',unavailable));
 await assert.rejects(lookupPin('590002',async()=>({ok:true,json:async()=>[{}]})));
 let count=0;await assert.rejects(lookupPin('012345',async()=>{count++}));assert.equal(count,0);
 const remote=await lookupPin('590001',async()=>({ok:true,json:async()=>[{pincode:'590001',officename:'Belgaum',Districtname:'Belgaum',statename:'Karnataka'}]}));
 assert.deepEqual(remote,[{office:'Belgaum',district:'Belgaum',state:'Karnataka'}]);
});

test('published reference points and radius preserve unknown campuses by default',async()=>{
 const {campusPoint,pinReference,coarseOrigin,distanceToRow,distanceKm,distanceLabel}=await import('../institutions/campus-distance.mjs');
 const {filterRows}=await import('../institutions/explorer-core.mjs');
 const goa={institution:'BITS Pilani, K K Birla Goa campus',state:'Goa',country:'India',program:'Engineering'};
 const dtu={institution:'Delhi Technological University (DTU)',state:'Delhi',country:'India',program:'Engineering'};
 const unknown={...goa,institution:'BITS Pilani, unknown campus'};
 const origin=pinReference('403726');
 assert.ok(origin?.source.startsWith('https://'));
 assert.equal(pinReference('416509'),null);
 assert.equal(campusPoint({...goa,state:'Rajasthan'}),null);
 assert.equal(campusPoint({...goa,country:'USA'}),null);
 assert.equal(campusPoint(unknown),null);
 assert.equal(distanceToRow(goa,origin),0);
 assert.ok(distanceToRow(dtu,origin)>1000);
 assert.equal(distanceToRow(unknown,origin),null);
 assert.equal(distanceKm({lat:'0',lon:0},origin),null);
 assert.match(distanceLabel(0),/Less than 1/);
 assert.deepEqual(coarseOrigin({coords:{latitude:18.526,longitude:73.8451}}),{kind:'device',lat:18.53,lon:73.85});
 assert.equal(coarseOrigin({coords:{latitude:50,longitude:10}}),null);
 assert.deepEqual(filterRows([dtu,unknown,goa],{origin,radius:'100',sort:'distance'}),[goa,unknown]);
 assert.deepEqual(filterRows([dtu,unknown,goa],{origin,radius:'100',sort:'distance',includeUnknownDistance:false}),[goa]);
 assert.deepEqual(filterRows([unknown,dtu,goa],{origin,sort:'distance'}),[goa,dtu,unknown]);
});

test('campus evidence expands nationwide radius coverage while keeping separate campuses distinct',async()=>{
 const {CAMPUS_POINTS,campusPoint,pinReference,distanceToRow}=await import('../institutions/campus-distance.mjs');
 const {DOMESTIC_ADMISSIONS}=await import('../institutions/domestic-admissions.mjs');
 const {filterRows}=await import('../institutions/explorer-core.mjs');
 const scoped=(institution,state,program)=>({institution,state,program,country:'India'});
 const points=DOMESTIC_ADMISSIONS.filter(campusPoint);
 assert.ok(points.length>=478,'verified programme distance coverage must not regress');
 assert.ok(CAMPUS_POINTS.length>=35);
 for(const p of CAMPUS_POINTS){
  assert.match(p.pin,/^\d{6}$/);
  assert.ok(p.lat>=6&&p.lat<=38.5&&p.lon>=68&&p.lon<=98);
  assert.match(p.source,/^https:\/\//);
  if(p.programmeScope)assert.match(p.programmeScope.source,/^https:\/\//);
 }
 const states=new Set(points.map(r=>r.state));
 for(const state of ['Punjab','Madhya Pradesh','Maharashtra','Rajasthan','Kerala','Chhattisgarh','West Bengal','Haryana','Sikkim','Tripura','Puducherry','Jharkhand','Delhi','Gujarat','Telangana','Karnataka'])assert.ok(states.has(state),`missing ${state} coverage`);
 const kju='Kristu Jayanti (Deemed to be University), Bengaluru';
 const central=scoped(kju,'Karnataka','BCA Cyber Security');
 const airport=scoped(kju,'Karnataka','BBA Aviation Management');
 const ambiguous=scoped(kju,'Karnataka','B.Com.');
 assert.equal(campusPoint(central)?.pin,'560077');
 assert.equal(campusPoint(airport)?.pin,'562149');
 assert.equal(campusPoint(ambiguous),null);
 assert.equal(campusPoint(scoped(kju,'Karnataka','unlisted course')),null);
 assert.equal(campusPoint({...central,state:'Goa'}),null);
 assert.equal(campusPoint({...airport,country:'USA'}),null);
 assert.ok(distanceToRow(airport,pinReference('560077'))>6);
 assert.deepEqual(filterRows([airport,ambiguous,central],{origin:pinReference('560077'),radius:'5',sort:'distance',includeUnknownDistance:false}),[central]);
 assert.deepEqual(filterRows([airport,ambiguous,central],{origin:pinReference('560077'),radius:'5',sort:'distance'}),[central,ambiguous]);
 assert.equal(campusPoint(scoped('P P Savani University, Surat','Gujarat','BCA (Hons)'))?.pin,'394125');
 assert.equal(campusPoint(scoped('P P Savani University, Vesu, Surat','Gujarat','BCA (Hons)')),null);
 assert.equal(campusPoint(scoped('Netaji Subhas University of Technology (NSUT) — East campus','Delhi','B.Tech')),null);
 assert.equal(campusPoint(scoped('Netaji Subhas University of Technology (NSUT) — West campus','Delhi','B.Tech')),null);
 const ggv=points.find(r=>r.institution==='Guru Ghasidas Vishwavidyalaya, Bilaspur');
 assert.equal(distanceToRow(ggv,pinReference('495009')),0);
 const nitpy=points.find(r=>r.institution==='National Institute of Technology Puducherry, Karaikal');
 assert.equal(campusPoint(nitpy)?.pin,'609609');
 assert.equal(pinReference('609307'),null);
 assert.equal(distanceToRow(nitpy,pinReference('609609')),0);
});


test('new campus coordinates require exact city and state, and official postal references',async()=>{
 const {campusPoint,pinReference,distanceToRow}=await import('../institutions/campus-distance.mjs');
 const {DOMESTIC_ADMISSIONS}=await import('../institutions/domestic-admissions.mjs');
 const {filterRows}=await import('../institutions/explorer-core.mjs');
 const cases=[
  ['Vivekananda Global University, Jaipur','Rajasthan','303012',37],
  ['Punjab Agricultural University, Ludhiana','Punjab','141004',20],
  ['Symbiosis University of Applied Sciences, Indore','Madhya Pradesh','453112',12],
  ['MIT World Peace University, Pune','Maharashtra','411038',9],
  ['Jyothi Engineering College, Cheruthuruthy','Kerala','679531',8]
 ];
 for(const [institution,state,pin,count] of cases){
  const rows=DOMESTIC_ADMISSIONS.filter(r=>r.institution===institution&&r.state===state);
  assert.ok(rows.length>=count);
  for(const row of rows){
   assert.equal(campusPoint(row)?.pin,pin);
   assert.equal(distanceToRow(row,pinReference(pin)),0);
   assert.equal(campusPoint({...row,state:'Delhi'}),null);
   assert.equal(campusPoint({...row,institution:institution+' other campus'}),null);
  }
 }
 const pau=DOMESTIC_ADMISSIONS.find(r=>r.institution===cases[1][0]);
 const satellite={...pau,institution:'Punjab Agricultural University, Ballowal Saunkhri'};
 assert.equal(campusPoint(satellite),null);
 const mit=DOMESTIC_ADMISSIONS.find(r=>r.institution===cases[3][0]);
 const origin=pinReference('141004');
 assert.deepEqual(filterRows([mit,satellite,pau],{origin,radius:'5',includeUnknownDistance:false}),[pau]);
 assert.equal(pinReference('452005'),null,'camera reverse-geocode PIN is not a mailing PIN reference');
});

test('new metropolitan college contacts expose office details without similarly named campus collision',async()=>{
 const {programmeContact}=await import('../institutions/institution-contacts.mjs');
 const cases=[
  ['Kamala Nehru College, Delhi','Delhi','+911126494881','office@knc.du.ac.in','110049'],
  ['Dyal Singh College, Delhi','Delhi','+911124367819','principal@dsc.du.ac.in','110003'],
  ['St. Aloysius Degree College, Bengaluru','Karnataka','+918025460226','info@sadc.edu.in','560005']
 ];
 for(const [institution,state,phone,email,pin] of cases){
  const row={institution,state,country:'India'};
  const d=programmeContact(row);
  assert.equal(d.phone,phone);assert.equal(d.email,email);assert.ok(d.address.includes(pin));
  assert.match(d.website,/^https:\/\//);assert.match(d.source,/^https:\/\//);
  assert.ok(decodeURIComponent(d.map).includes(pin));
  assert.equal(programmeContact({...row,state:'Goa'}).phone,'');
  assert.equal(programmeContact({...row,country:'USA'}).email,'');
 }
 assert.equal(programmeContact({institution:'Dyal Singh Evening College',state:'Delhi',country:'India'}).email,'');
});

test('metro coordinates use exact independent campus evidence, not a multi-campus HQ',async()=>{
 const {campusPoint,pinReference,distanceToRow}=await import('../institutions/campus-distance.mjs');
 const row=(institution,state='Delhi')=>({institution,state,country:'India',program:'BA'});
 const knc=row('Kamala Nehru College, Delhi'),dsc=row('Dyal Singh College, Delhi');
 assert.equal(campusPoint(knc).pin,'110049');assert.equal(campusPoint(dsc).pin,'110003');
 assert.equal(distanceToRow(knc,pinReference('110049')),0);
 assert.ok(distanceToRow(knc,pinReference('110003'))>3);
 assert.equal(campusPoint(row('Dyal Singh Evening College, Delhi')),null);
 const hsnc=row('HSNC University, Mumbai (campus varies by programme)','Maharashtra');
 assert.equal(campusPoint(hsnc),null);
 const {programmeContact}=await import('../institutions/institution-contacts.mjs');
 const d=programmeContact(hsnc,{byName:new Map()});
 assert.equal(d.phone,'+918655962501');assert.equal(d.address,'');assert.equal(d.map,'');
 assert.equal(campusPoint(row('St. Aloysius Degree College, Bengaluru','Karnataka')),null);
});
