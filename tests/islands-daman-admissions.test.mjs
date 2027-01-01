import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ISLANDS_DAMAN_ADMISSIONS as batch} from '../institutions/islands-daman-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {assembleRows,filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
import {programmeContact,details} from '../institutions/institution-contacts.mjs';
const islands='Andaman and Nicobar Islands',daman='Dadra and Nagar Haveli and Daman and Diu';
test('20 scoped historical programme rows from exact official schedules, all integrated',()=>{
 assert.equal(batch.length,20);
 assert.equal(new Set(batch.map(r=>r.id)).size,20);
 for(const row of batch){
  assert.ok(row.year.includes('historical'));
  assert.ok(row.amount>0&&row.source.startsWith('https://'));
  assert.ok(row.additionalSources.length>=3);
  assert.ok(DOMESTIC_ADMISSIONS.some(r=>r.id===row.id));
  if(row.id.startsWith('dbrait-2026-')){
   const btech=row.id.includes('btech');
   assert.equal(row.amount,btech?11150:5320);
   assert.equal(row.components.firstYearAcademicCash,btech?11650:5520);
   assert.equal(row.amount,row.components.firstYearAcademicCash-row.components.refundableInstitute);
   assert.match(row.note,/residency\/schooling/);
  }else if(row.id.startsWith('mggcm')){
   const geo=row.id.endsWith('geography');
   assert.equal(row.amount,geo?1187:1091);
   assert.equal(row.components.firstYearNonrefundableAcademicGirls,geo?1103:1007);
   assert.equal(row.amount-row.components.firstYearNonrefundableAcademicGirls,84);
   assert.match(row.note,/do not add twice/);
   assert.equal(scoreStatus(row,{exam:'board',score:90}),'unknown');
  }else{
   assert.equal(row.amount,329100);
   assert.equal(row.components.firstYearAcademicCash,341700);
   assert.equal(row.amount,row.components.firstYearAcademicCash-row.components.refundableInstitute);
   assert.equal(row.requirements.length,0);
  }
 }
});
test('budget, exact campus aliases, geographic filters and score evidence avoid false current admission claims',()=>{
 const rows=assembleRows([],[],[],DOMESTIC_ADMISSIONS);
 assert.equal(filterRows(rows,{state:islands}).length,17);
 assert.equal(filterRows(rows,{state:daman}).length,3);
 assert.equal(filterRows(rows,{state:islands,budget:5500,includeUnknownFee:false}).length,14);
 assert.equal(filterRows(rows,{state:daman,budget:300000,includeUnknownFee:false}).length,0);
 for(const [query,state,count] of [['DBRAIT',islands,10],['MGGCM',islands,7],['NIFT Daman',daman,3]]){
  assert.equal(filterRows(rows,{query,state}).length,count);
  assert.equal(filterRows(rows,{query,state:'Maharashtra'}).length,0);
 }
 const btech=batch.find(r=>r.id==='dbrait-2026-btech-cse');
 assert.equal(scoreStatus(btech,{exam:'pcm',score:45}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(btech,{exam:'pcm',score:44}),'prior-cycle-below');
 assert.equal(scoreStatus(btech,{exam:'board',score:90}),'unknown');
 const hotel=batch.find(r=>r.id==='dbrait-2026-diploma-hotel');
 assert.equal(scoreStatus(hotel,{exam:'board',score:35}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(batch.find(r=>r.id==='dbrait-2026-diploma-civil'),{exam:'board',score:95}),'unknown');
});
test('official campus contact links including original AISHE names preserve state scopes',()=>{
 for(const row of batch){
  const c=programmeContact(row);
  assert.ok(c.email&&c.phone&&c.website&&c.source);
  assert.match(c.address,/744103|744204|396210/);
  assert.match(new URL(c.map).searchParams.get('query'),/Sri Vijaya Puram|Mayabunder|Daman/);
 }
 assert.equal(details('Dr.B.R. Ambedkar Institute of Technology',islands).phone,'+919474279314');
 assert.equal(details('Mahatma Gandhi Govt. College',islands).email,'mggcollege.and@nic.in');
 assert.equal(details('NIFT Daman',daman).phone,'+912602994640');
 assert.equal(details('DBRAIT','Maharashtra').phone,'');
 assert.equal(details('NIFT Daman','Gujarat').phone,'');
});
