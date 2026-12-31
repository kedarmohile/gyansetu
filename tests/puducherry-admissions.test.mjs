import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PUDUCHERRY_ADMISSIONS} from '../institutions/puducherry-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {assembleRows,filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
import {programmeContact,details} from '../institutions/institution-contacts.mjs';
test('16 historically scoped NIT Puducherry degree observations with auditable costs',()=>{
 assert.equal(PUDUCHERRY_ADMISSIONS.length,16);
 assert.equal(new Set(PUDUCHERRY_ADMISSIONS.map(r=>r.id)).size,16);
 const expected={
 btech:[5,152450,157950,64800,222750,97750,36800],
 bed:[3,69450,74950,64400,139350,99350,36400],
 mtech:[5,97670,103170,65700,168870,98870,37700],
 msc:[3,42670,48170,65700,113870,98870,37700]};
 for(const [group,[count,amount,cash,hostel,combined,waived,mess]] of Object.entries(expected)){
  const rows=PUDUCHERRY_ADMISSIONS.filter(r=>r.id.startsWith('nit-puducherry-2026-'+group+'-'));
  assert.equal(rows.length,count);
  for(const r of rows){
   assert.equal(r.amount,amount);
   assert.equal(r.components.firstYearAcademicCash,cash);
   assert.equal(r.amount,r.components.firstYearAcademicCash-r.components.refundableInstitute);
   assert.equal(r.components.firstYearHostelCash,hostel);
   assert.equal(r.components.standardFirstYearCombinedCash,combined);
   assert.equal(r.components.fullTuitionRemissionFirstYearCombinedCash,waived);
   assert.equal(r.components.annualMessCharges,mess);
   assert.equal(r.components.refundableHostel,4000);
   assert.equal(r.components.refundableInstitute,5500);
   assert.equal(r.requirements.length,0);
   assert.ok(r.year.includes('historical')&&r.source.startsWith('https://')&&r.additionalSources.length>=3);
   assert.ok(DOMESTIC_ADMISSIONS.some(d=>d.id===r.id));
   if(group==='btech'){
     assert.equal(r.components.partialTuitionRemissionFirstYearCombinedCash,139416);
     assert.match(r.note,/separate new notice/);
     assert.match(r.kind,/original/);
   }
  }
 }
 const rows=assembleRows([],[],[],PUDUCHERRY_ADMISSIONS);
 assert.equal(filterRows(rows,{state:'Puducherry'}).length,16);
 assert.equal(filterRows(rows,{state:'Puducherry',budget:'100000',includeUnknownFee:false}).length,11);
 assert.equal(filterRows(rows,{state:'Puducherry',stream:'engineering'}).length,10);
 assert.equal(filterRows(rows,{state:'Puducherry',stream:'sciences'}).length,6);
 assert.equal(scoreStatus(PUDUCHERRY_ADMISSIONS[0],{exam:'jeeMain',score:100000}),'unknown');
});
test('Puducherry campus contact is state scoped and carries an exact map',()=>{
 for(const r of PUDUCHERRY_ADMISSIONS){
   const c=programmeContact(r);
   assert.equal(c.phone,'+914368265230');
   assert.equal(c.email,'registrar@nitpy.ac.in');
   assert.match(c.address,/Karaikal.*609609/);
   assert.match(new URL(c.map).searchParams.get('query'),/Thiruvettakudy/);
 }
 assert.equal(details('NIT Puducherry','Puducherry').phone,'+914368265230');
 assert.equal(details('NIT Puducherry','Andaman and Nicobar Islands').phone,'');
});

test('exact new campus aliases match their own programme rows without a false state match',()=>{
 const rows=assembleRows([],[],[],DOMESTIC_ADMISSIONS);
 for(const [query,state,count] of [['NIT Srinagar','Jammu and Kashmir',8],['NITPY','Puducherry',16],['NIT Karaikal','Puducherry',16],['NIT Puducherry','Puducherry',16]]){
   assert.equal(filterRows(rows,{query,state}).length,count);
   assert.equal(filterRows(rows,{query,state:'Maharashtra'}).length,0);
 }
 assert.equal(filterRows(rows,{query:'NIT Puducherry B.Tech',state:'Puducherry'}).length,5);
});
