import test from 'node:test';
import assert from 'node:assert/strict';
import {ARUNACHAL_ADMISSIONS as rows} from '../institutions/arunachal-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
test('five independently confirmed NIT Arunachal Pradesh programmes are in the public admissions dataset',()=>{
 assert.deepEqual(rows.map(r=>r.id),['cse','ce','ee','ece','me'].map(b=>'nit-ap-2026-onward-btech-'+b));
 assert.equal(new Set(rows.map(r=>r.program)).size,5);
 for(const r of rows){
  assert.ok(DOMESTIC_ADMISSIONS.some(x=>x.id===r.id));
  assert.equal(r.state,'Arunachal Pradesh');
  assert.deepEqual(r.requirements,[]);
  assert.match(r.year,/2026 batch onward/);
  assert.match(r.route,/JEE Main \/ JoSAA/);
  assert.equal(new URL(r.source).hostname,'api.nitap.ac.in');
  assert.equal(r.additionalSources.length,4);
  assert.ok(r.additionalSources.some(x=>new URL(x.url).hostname==='josaa.nic.in'));
 }
});
test('fee components reconcile academic charges, removable deposits and conditional remission separately',()=>{
 for(const r of rows){
  const f=r.components;
  assert.equal(r.amount,143600);
  assert.equal(r.amount,f.standardAnnualTuition+f.annualInstitutionCharges+f.oneTimeNonrefundableAcademicCharges);
  assert.equal(f.standardFirstYearAcademicCash,r.amount+f.refundableInstituteCaution);
  assert.equal(f.standardFirstYearAcademicCash,148600);
  assert.equal(f.fullTuitionRemissionFirstYearAcademicCash,23600);
  assert.equal(f.partialTuitionRemissionFirstYearAcademicCash,65266);
  assert.equal(f.firstYearHostelCash,12000);
  assert.equal(f.firstYearHostelCash,f.annualHostelEstablishmentCharge+f.oneTimeHostelAdmissionCharge+f.refundableHostelCaution);
  assert.equal(f.standardFirstYearCashWithHostel,160600);
  assert.equal(f.fullTuitionRemissionFirstYearCashWithHostel,35600);
  assert.equal(f.partialTuitionRemissionFirstYearCashWithHostel,77266);
  assert.match(r.note,/SC\/ST\/PwD and GEN\/OBC with parental annual income below ₹1 lakh/);
  assert.match(r.note,/₹1–5 lakh income band/);
  assert.match(r.note,/three-month mess advance is additional, with no amount published/);
  assert.match(r.note,/not tuition/);
 }
});
