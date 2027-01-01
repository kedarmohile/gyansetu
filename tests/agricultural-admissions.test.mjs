import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AGRICULTURAL_ADMISSIONS as batch} from '../institutions/agricultural-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
import {programmeContact,details} from '../institutions/institution-contacts.mjs';
const byId=id=>batch.find(r=>r.id===id);
test('all forty published fees use unique IDs, provider links and prior-cycle scope',()=>{
 assert.equal(batch.length,40);
 assert.equal(new Set(batch.map(r=>r.id)).size,40);
 assert.equal(new Set(batch.map(r=>r.institution)).size,7);
 assert.equal(new Set(DOMESTIC_ADMISSIONS.map(r=>r.state)).size,36);
 assert.equal(new Set(DOMESTIC_ADMISSIONS.map(r=>r.id)).size,DOMESTIC_ADMISSIONS.length);
 for(const r of batch){
  assert.ok(DOMESTIC_ADMISSIONS.some(x=>x.id===r.id));
  assert.match(r.year,/2026.*historical/);
  assert.match(r.source,/^https:/);
  assert.ok(r.additionalSources.length>=3);
  assert.ok(Number.isFinite(r.amount)&&r.amount>0);
  assert.ok(r.requirements.every(x=>x.priorCycle));
 }
});
test('PAU and AAU use published two-semester arithmetic without refundable security',()=>{
 const punjab=batch.filter(r=>r.state==='Punjab'),assam=batch.filter(r=>r.state==='Assam');
 assert.equal(punjab.length,20);assert.equal(assam.length,10);
 for(const r of punjab){
  const c=r.components;
  assert.equal(c.firstSemesterCash+c.secondSemesterCash-c.refundableLibraryBookBank,r.amount);
  assert.equal(c.oneTimeAdmission+c.annualTuition+c.annualOtherAcademic,r.amount);
  assert.equal(c.firstYearAcademicCash-r.amount,10600);
 }
 for(const r of assam){
  const c=r.components;assert.equal(c.firstSemesterCash+c.secondSemesterCash-c.refundableCaution,r.amount);
  assert.equal(c.firstYearAcademicCash-r.amount,c.refundableCaution);
 }
 assert.equal(byId('pau-ludhiana-2026-agriculture').amount,77740);
 assert.equal(byId('pau-ludhiana-2026-biotech').amount,207140);
 assert.equal(byId('aau-2026-jorhat-agri').amount,35040);
 assert.equal(byId('aau-2026-nalbari-hort-hfc').amount,206070);
 assert.equal(byId('aau-2026-jorhat-biotech').amount,71080);
});
test('Pantnagar separately charges route surcharge and excludes hostel, caution and food',()=>{
 const group=batch.filter(r=>r.state==='Uttarakhand');
 assert.equal(group.length,10);
 for(const r of group){const c=r.components;
  assert.equal(c.oneTimeAcademic+c.annualOtherInstitutional+c.annualTuition+c.annualAcademicOther+c.annualProgrammeSurcharge,r.amount);
  assert.equal(c.firstYearScheduledCashBeforeFood,r.amount+c.cautionMoney+c.annualHostelMaintenance+c.annualTripleRoomUtilities);
  assert.equal(c.foodAdvancePerSemester,20000);
 }
 assert.equal(byId('pantnagar-2026-veterinary-payment').amount-byId('pantnagar-2026-veterinary-domicile').amount,500000);
 assert.equal(byId('pantnagar-2026-agriculture-payment').amount-byId('pantnagar-2026-agriculture-domicile').amount,100000);
 assert.equal(byId('pantnagar-2026-food-self-financing').components.annualProgrammeSurcharge,100000);
 assert.equal(byId('pantnagar-2026-biotech-self-financing').components.annualProgrammeSurcharge,90000);
 assert.equal(scoreStatus(byId('pantnagar-2026-veterinary-payment'),{exam:'pcb',score:70}),'unknown');
});
test('marks and budget filtering distinguishes old qualifications, unknown scores and seat fees',()=>{
 const p=byId('pau-ludhiana-2026-agriculture');
 assert.equal(scoreStatus(p,{exam:'board',score:50}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(p,{exam:'board',score:49}),'prior-cycle-below');
 assert.equal(scoreStatus(byId('pau-ludhiana-2026-integrated-physics'),{exam:'board',score:90}),'unknown');
 const rows=filterRows(batch,{state:'Assam',stream:'agriculture',budget:50000,includeUnknownFee:false});
 assert.ok(rows.length>1);assert.ok(rows.every(r=>r.amount<=50000));
 const pant=filterRows(batch,{query:'Pantnagar',state:'Uttarakhand',budget:80000,includeUnknownFee:false});
 assert.equal(pant.length,3);
 assert.ok(pant.every(r=>/domicile/.test(r.id)));
});
test('all rows resolve campus-specific official links and maps; unknown contact fields stay blank',()=>{
 for(const r of batch){const c=programmeContact(r);
  assert.ok(c.address&&c.website&&c.source);
  assert.match(new URL(c.map).searchParams.get('query'),/Ludhiana|Jorhat|Biswanath|Rangamati|Nalbari|Titabar|Pantnagar/);
 }
 assert.equal(details('PAU','Punjab').phone,'+911612400955');
 assert.equal(details('AAU Jorhat','Assam').phone,'+919387466592');
 assert.equal(details('BNCA','Assam').email,'assoc_dean.bnca@aau.ac.in');
 assert.equal(details('College of Sericulture','Assam').email,'');
 assert.equal(details('GBPUAT','Uttarakhand').email,'registrar@gbpuat.ac.in');
 assert.equal(details('PAU','Assam').phone,'');
});
