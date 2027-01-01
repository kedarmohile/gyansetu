import {test} from 'node:test';
import assert from 'node:assert/strict';
import {METRO_ADMISSIONS} from '../institutions/metro-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {assembleRows,filterRows,scoreStatus,STREAMS} from '../institutions/explorer-core.mjs';
const lookup=id=>METRO_ADMISSIONS.find(r=>r.id===id);
test('metro fee observations are integrated, unique and explicitly prior-cycle',()=>{
 assert.equal(METRO_ADMISSIONS.length,79);
 assert.equal(new Set(METRO_ADMISSIONS.map(r=>r.id)).size,79);
 assert.ok(METRO_ADMISSIONS.every(r=>r.amount>0&&r.year.includes('historical')&&r.requirements.length===0&&r.streams.every(s=>s in STREAMS)&&r.additionalSources.length&&r.source.startsWith('https://')&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.deepEqual(Object.fromEntries(['Delhi','Karnataka','Maharashtra'].map(s=>[s,METRO_ADMISSIONS.filter(r=>r.state===s).length])),{Delhi:38,Karnataka:7,Maharashtra:34});
});
test('DU fees preserve women’s eligibility, examination cost caveats, and unknown cutoffs',()=>{
 assert.equal(lookup('knc-delhi-2026-journalism').amount,29670);
 assert.match(lookup('knc-delhi-2026-journalism').note,/Women’s college/);
 assert.equal(lookup('dsc-delhi-2026-cs').amount,19500);
 assert.match(lookup('dsc-delhi-2026-cs').kind,/excludes semester I and II exam fees/);
 assert.equal(scoreStatus(lookup('knc-delhi-2026-journalism'),{exam:'board',score:99}),'unknown');
});
test('college cost additions and missing years are not invented',()=>{
 const ba=lookup('sadc-bengaluru-2026-ba-psych');
 assert.equal(ba.amount,62000);
 assert.equal(ba.amount,ba.components.firstYearProgrammeFee+ba.components.applicationFee+ba.components.annualAlumniFee+ba.components.annualNccNssSocialServiceFee);
 assert.equal(ba.components.conditionalNonKarnatakaBoard,6000);
 assert.equal(lookup('sadc-bengaluru-2026-bsc').components.thirdYearProgrammeFee,undefined);
 assert.equal(lookup('hsnc-mumbai-2026-ba-llb').components.fifthYearAcademic,undefined);
 assert.equal(lookup('hsnc-mumbai-2026-btech-ai').components.thirdYearAcademic,undefined);
 assert.equal(lookup('hsnc-mumbai-2026-bcom-aided').amount,26100);
});
test('metro programme stream, state, budget and eligibility filters remain honest',()=>{
 const rows=assembleRows([],[],[],METRO_ADMISSIONS);
 const matches=filterRows(rows,{stream:'business',country:'India',state:'Delhi',budget:'20000',includeUnknownFee:false});
 assert.equal(matches.some(r=>r.id==='dsc-delhi-2026-bcom'),true);
 assert.equal(matches.some(r=>r.id==='knc-delhi-2026-bcom'),false);
 assert.equal(filterRows(rows,{exam:'board',score:99,onlyMatches:true}).length,0);
});

import {CAMPUS_POINTS,campusPoint,pinReference,distanceToRow} from '../institutions/campus-distance.mjs';
test('four additional institution-published physical campus points cover 25 programme observations',()=>{
 const groups=[
  ['Punjab Engineering College, Chandigarh','Chandigarh',12,'160012',30.7672804,76.7869835],
  ['National Institute of Technology Arunachal Pradesh, Jote','Arunachal Pradesh',5,'791113',27.14,93.61],
  ['Chitkara University, Himachal Pradesh','Himachal Pradesh',4,'174103',30.877723,76.87209],
  ['Amity University Bihar, Patna','Bihar',4,'801503',25.612223,85.054173]
 ];
 for(const [institution,state,count,pin,lat,lon] of groups){
  const matches=DOMESTIC_ADMISSIONS.filter(r=>r.institution===institution&&r.state===state);
  assert.equal(matches.length,count,institution);
  for(const row of matches){
   const point=campusPoint(row);assert(point,row.id);
   assert.equal(point.pin,pin);assert.equal(point.lat,lat);assert.equal(point.lon,lon);
   assert(point.source.startsWith('https://'));assert(point.postalSource.startsWith('https://'));
   assert.equal(distanceToRow(row,point),0);
   assert.equal(campusPoint({...row,country:'USA'}),null);
   assert.equal(campusPoint({...row,state:'Goa'}),null);
   assert.equal(campusPoint({...row,institution:institution+' other campus'}),null);
  }
  assert.equal(pinReference(pin)?.name,institution);
 }
 assert(CAMPUS_POINTS.length>=68);
 assert(DOMESTIC_ADMISSIONS.filter(campusPoint).length>=940);
 assert.equal(campusPoint({country:'India',state:'Punjab',institution:'Chitkara University, Punjab'}),null);
 assert.equal(campusPoint({country:'India',state:'Arunachal Pradesh',institution:'National Institute of Technology Arunachal Pradesh, Yupia'}),null);
 assert.equal(campusPoint({country:'India',state:'Bihar',institution:'Amity University Bihar, old city campus'}),null);
});

test('KIIT official Navigator school destinations attach only to explicitly published programmes',()=>{
 const rows=DOMESTIC_ADMISSIONS.filter(r=>r.institution==='KIIT Deemed to be University, Bhubaneswar');
 assert.equal(rows.length,87);
 const known=rows.filter(campusPoint);
 assert.equal(known.length,66);
 const names=new Set(known.map(r=>campusPoint(r).name));
 assert.equal(names.size,17);
 for(const row of known){
  const p=campusPoint(row);
  assert.equal(p.pin,'751024');
  assert.match(p.source,/^https:\/\/digital\.kiit\.ac\.in\/map\/map\.php\?lat=/);
  assert(p.programmeScope.programs.includes(row.program),row.program);
  assert(p.programmeScope.source.startsWith('https://'));
  assert.equal(distanceToRow(row,p),0);
  assert.equal(campusPoint({...row,program:'Unverified programme'}),null);
  assert.equal(campusPoint({...row,country:'USA'}),null);
 }
 const byId=id=>campusPoint(rows.find(r=>r.id===id));
 assert.equal(byId('kiit-2027-ba-llb').lat,20.362289);
 assert.equal(byId('kiit-2027-btech-cse').lat,20.349266);
 assert.notEqual(byId('kiit-2027-btech-cse'),byId('kiit-2027-bca'));
 assert.equal(byId('kiit-2027-mbbs'),null);
 assert.equal(byId('kiit-2027-mtech'),null);
 const nearLaw=filterRows(rows,{origin:byId('kiit-2027-ba-llb'),radius:0.2,includeUnknownDistance:false,sort:'distance'});
 assert(nearLaw.some(r=>r.id==='kiit-2027-ba-llb'));
 assert(!nearLaw.some(r=>r.id==='kiit-2027-btech-cse'));
 assert(!nearLaw.some(r=>r.id==='kiit-2027-mbbs'));
 assert(nearLaw.slice(0,4).every(r=>distanceToRow(r,byId('kiit-2027-ba-llb'))===0));
 assert.equal(pinReference('751024'),null,'university PIN has multiple destinations');
 assert.equal(campusPoint({country:'India',state:'Odisha',institution:'KIIT Deemed to be University, Bhubaneswar'}),null);
});
test('additional physical points use official published coordinates/PINs and match exact campuses',()=>{
 const groups=[
  ['Mahatma Gandhi Government College, Mayabunder','Andaman and Nicobar Islands',7,'744204',12.8756875,92.924453125],
  ['Cotton University, Guwahati','Assam',1,'781001',26.187401,91.746816],
  ['Lovely Professional University, Phagwara','Punjab',1,'144411',31.252824,75.70414],
  ['Manipal Institute of Technology, Bengaluru','Karnataka',1,'560063',13.125051,77.590305],
  ['Jyoti Nivas College Autonomous, Bengaluru','Karnataka',32,'560095',12.9335397,77.6166242]
 ];
 for(const [institution,state,count,pin,lat,lon] of groups){
  const rows=DOMESTIC_ADMISSIONS.filter(r=>r.institution===institution&&r.state===state);
  assert.equal(rows.length,count,institution);
  for(const row of rows){
   const p=campusPoint(row);assert(p,row.id);
   assert.equal(p.lat,lat);assert.equal(p.lon,lon);assert.equal(p.pin,pin);assert.equal(distanceToRow(row,p),0);
   assert.equal(campusPoint({...row,institution:institution+' other campus'}),null);
   assert.equal(campusPoint({...row,country:'USA'}),null);
  }
 }
 assert(CAMPUS_POINTS.length>=90);
 assert(DOMESTIC_ADMISSIONS.filter(campusPoint).length>=1066);
});
