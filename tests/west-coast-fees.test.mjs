import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WEST_COAST_FEE_ADMISSIONS as rows} from '../institutions/west-coast-fees-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
const get=id=>rows.find(r=>r.id===id);
test('38 programme-level observations: 16 Maharashtra, 12 Goa, 10 Karnataka; accurate years and unique IDs',()=>{
 assert.equal(rows.length,38);
 assert.equal(new Set(rows.map(r=>r.id)).size,38);
 assert.equal(rows.filter(r=>r.state==='Maharashtra').length,16);
 assert.equal(rows.filter(r=>r.state==='Goa').length,12);
 assert.equal(rows.filter(r=>r.state==='Karnataka'&&r.year==='2027–28').length,10);
 assert.ok(rows.every(r=>r.amount>0&&Number.isInteger(r.amount)&&r.amount===r.components.firstYearAcademic&&r.source.startsWith('https://')&&r.additionalSources.length===2&&r.additionalSources.every(x=>x.url.startsWith('https://'))&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.equal(new Set(DOMESTIC_ADMISSIONS.map(r=>r.id)).size,DOMESTIC_ADMISSIONS.length);
});
test('MIT distinguishes open category and approved fee concessions, not full attendance costs',()=>{
 const r=get('mitacsc-2026-bca');
 assert.equal(r.amount,86385); assert.equal(r.components.tuition+r.components.development+r.components.university,r.amount);
 assert.equal(r.components.tfwsFirstYearAcademic,13342);
 assert.equal(r.components.scStFirstYearAcademic,2385);
 assert.equal(r.components.obcEbcEwsSebcFirstYearAcademic,49864);
 assert.match(r.note,/approved scholarship/);
 assert.equal(get('mitacsc-2026-data').components.otherStateFirstYearAcademic,192000);
});
test('Goa totals preserve examination and other charges scope',()=>{
 assert.equal(get('dhempe-2026-ba').amount,8660);
 assert.equal(get('dhempe-2026-bsc-cs').amount,11530);
 assert.equal(get('dhempe-2026-biotech').amount,74969);
 assert.equal(get('dhempe-2026-biotech').components.refundableDeposits,240);
 assert.equal(get('chowgule-2026-double-practical-non-practical').amount,28695);
 assert.equal(get('chowgule-2026-double-non-practical').components.collegeDevelopmentFund,20000);
 assert.ok(rows.filter(r=>r.state==='Goa').every(r=>/examination|exam/i.test(r.kind)));
});
test('SJCC includes mandatory registration in base amount; other board fees and professional charges separate',()=>{
 assert.equal(get('sjcc-2027-bcom').amount,115000);
 assert.equal(get('sjcc-2027-bcom').components.otherBoardFirstYearAcademic,152000);
 assert.equal(get('sjcc-2027-bba-professional').amount,300000);
 assert.match(get('sjcc-2027-bba-professional').note,/₹90,000/);
 assert.match(get('sjcc-2027-bba').note,/21 December 2026/);
 assert.equal(get('sjcc-2027-ba-media').components.internationalBoardNriFirstYearAcademic,270000);
});
test('Explorer finds budget and geography, but no numeric merit cutoff is invented',()=>{
 assert.equal(filterRows(rows,{state:'Goa',budget:12000,includeUnknownFee:false}).length,5);
 assert.equal(filterRows(rows,{state:'Karnataka',budget:120000,includeUnknownFee:false}).length,2);
 assert.equal(filterRows(rows,{state:'Karnataka',exam:'board',score:98,onlyMatches:true}).length,0);
 assert.ok(rows.every(r=>scoreStatus(r,{exam:'board',score:100})==='unknown'));
});

import {details} from '../institutions/institution-contacts.mjs';
test('all four colleges resolve official campus website, public phone/email and map',()=>{
 const contacts=new Map();
 for(const r of rows){
  const d=details(r.institution,r.state);
  assert.ok(d.website.startsWith('https://')&&d.phone.startsWith('+91')&&d.email.includes('@')&&d.map.startsWith('https://www.google.com/maps/')&&d.source.startsWith('https://'));
  contacts.set(r.institution,d);
 }
 assert.equal(contacts.size,4);
 for(const [id,pin] of [['mitacsc-2026-bcom','412105'],['dhempe-2026-ba','403001'],['chowgule-2026-double-non-practical','403602'],['sjcc-2027-bcom','560025']]){
  const r=get(id); assert.match(contacts.get(r.institution).address,new RegExp(pin));
 }
});

import {campusPoint,pinReference,distanceToRow} from '../institutions/campus-distance.mjs';
test('four official campus points cover all 38 west coast programme rows; wrong geography and ambiguous postal reference remain unknown',()=>{
 const expected=[
  ['mitacsc-2026-bcom','412105',18.671869,73.889134,'MIT Arts Commerce and Science College, Alandi'],
  ['dhempe-2026-ba','403001',15+28/60+59.1276/3600,73+48/60+39.0384/3600,'Dhempe College of Arts and Science, Panaji'],
  ['chowgule-2026-double-non-practical','403602',15.290289,73.98043,'Parvatibai Chowgule College of Arts and Science'],
  ['sjcc-2027-bcom','560025',12.970344,77.607422,"St. Joseph's College of Commerce"]
 ];
 assert.equal(rows.filter(campusPoint).length,38);
 for(const [id,pin,lat,lon,alias] of expected){
  const r=get(id),p=campusPoint(r);
  assert.equal(p.pin,pin);
  assert.equal(p.lat,lat); assert.equal(p.lon,lon);
  assert.match(p.source,/^https:.*\.pdf#page=\d+$/i);
  assert.match(p.postalSource,/^https:/);
  assert.equal(campusPoint({...r,institution:alias}),p);
  assert.equal(campusPoint({...r,institution:'Unrelated college'}),null);
  assert.equal(campusPoint({...r,state:'Delhi'}),null);
  assert.equal(campusPoint({...r,country:'USA'}),null);
  assert.equal(distanceToRow(r,{lat,lon}),0);
 }
 // SJCC shares a PIN with another known campus, so never infer user's exact origin from that PIN.
 assert.equal(pinReference('560025'),null);
 assert.equal(pinReference('412105'),campusPoint(get('mitacsc-2026-bcom')));
 const panajiToMargao=distanceToRow(get('chowgule-2026-double-non-practical'),campusPoint(get('dhempe-2026-ba')));
 assert.ok(panajiToMargao>25&&panajiToMargao<40);
});
