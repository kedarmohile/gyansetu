import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TRIPURA_KASHMIR_ADMISSIONS,TRIPURA_ADMISSIONS,SRINAGAR_ADMISSIONS} from '../institutions/tripura-kashmir-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {assembleRows,filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
import {programmeContact,details} from '../institutions/institution-contacts.mjs';
test('25 official campus/programme observations in Tripura and Jammu and Kashmir with scoped historical totals',()=>{
 assert.equal(TRIPURA_KASHMIR_ADMISSIONS.length,25);
 assert.equal(TRIPURA_ADMISSIONS.length,17);
 assert.equal(SRINAGAR_ADMISSIONS.length,8);
 assert.equal(new Set(TRIPURA_KASHMIR_ADMISSIONS.map(r=>r.id)).size,25);
 assert.ok(TRIPURA_KASHMIR_ADMISSIONS.every(r=>DOMESTIC_ADMISSIONS.some(d=>d.id===r.id)&&r.year.includes('historical')&&r.source.startsWith('https://')&&r.additionalSources.length>=2));
 for(const r of SRINAGAR_ADMISSIONS){
   assert.equal(r.amount,152500);
   assert.equal(r.components.firstYearAcademicCash,164500);
   assert.equal(r.components.refundableInstitute,12000);
   assert.equal(r.components.firstYearHostelCash,58000);
   assert.equal(r.components.standardFirstYearCombinedCash,222500);
   assert.equal(r.components.partialTuitionRemissionFirstYearCombinedCash,139166);
   assert.equal(r.components.fullTuitionRemissionFirstYearCombinedCash,97500);
   assert.equal(r.requirements.length,0);
 }
 const expected={'mba':97300,'mpharm':59300,'mca':45300,'llm':45300,'mped':29300,'mcom':11400,'msc-maths':12800,'bba':65500,'bvoc-film':13000,'bvoc-rubber':13000,'imd-english':10400};
 for(const r of TRIPURA_ADMISSIONS){
   assert.equal(r.amount,r.id.includes('mtech')?61300:expected[r.id.replace('tripura-university-2026-','')]);
   assert.equal(r.amount,r.components.firstSemesterAcademic+r.components.secondSemesterAcademicBeforeExam+r.components.secondSemesterExam+r.components.oneTimeAlumni+(r.components.annualMandatorySupplement||0));
   assert.ok(r.note.includes('ID card')&&r.note.includes('hostel'));
 }
 const rows=assembleRows([],[],[],TRIPURA_KASHMIR_ADMISSIONS);
 assert.equal(filterRows(rows,{state:'Tripura'}).length,17);
 assert.equal(filterRows(rows,{state:'Jammu and Kashmir'}).length,8);
 assert.equal(filterRows(rows,{state:'Tripura',budget:'15000',includeUnknownFee:false}).length,5);
 const bba=TRIPURA_ADMISSIONS.find(r=>r.id.endsWith('-bba'));
 assert.equal(scoreStatus(bba,{exam:'board',score:49}),'prior-cycle-below');
 assert.equal(scoreStatus(bba,{exam:'board',score:50}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(SRINAGAR_ADMISSIONS[0],{exam:'jeeMain',score:98}),'unknown');
});
test('verified campus contact roles and location-aware maps',()=>{
 for(const r of SRINAGAR_ADMISSIONS){
   const c=programmeContact(r);
   assert.equal(c.phone,'+911942421347');
   assert.equal(c.email,'registrar@nitsri.ac.in');
   assert.match(c.address,/Hazratbal.*190006/);
   assert.match(new URL(c.map).searchParams.get('query'),/Hazratbal/);
 }
 for(const r of TRIPURA_ADMISSIONS){
   const c=programmeContact(r);
   assert.equal(c.phone,'+913812379003');
   assert.equal(c.email,'registrar@tripurauniv.ac.in');
   assert.match(c.address,/Suryamaninagar.*799022/);
   assert.match(new URL(c.map).searchParams.get('query'),/Suryamaninagar/);
 }
 assert.equal(details('Tripura University','Tripura').phone,'+913812379003');
 assert.equal(details('Tripura University','Gujarat').phone,'');
});
