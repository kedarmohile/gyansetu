import test from 'node:test';
import assert from 'node:assert/strict';
import {NATIONAL_FEE_QUOTES,NATIONAL_COST_RECORDS} from '../institutions/national-fee-evidence-2027.mjs';
import {FEE_QUOTES,combineFeeQuotes,filterFeeQuotes} from '../institutions/fee-evidence.mjs';
test('FRA health rows complete, unique, verified components',()=>{
 const r=NATIONAL_FEE_QUOTES.filter(x=>x.id.startsWith('fra-health-'));
 assert.equal(r.length,202);
 assert.deepEqual(Object.fromEntries(['MBBS','BDS','BAMS','BHMS'].map(p=>[p,r.filter(x=>x.program===p).length])),{MBBS:21,BDS:24,BAMS:100,BHMS:57});
 assert.equal(new Set(r.map(x=>x.id)).size,202);
 for(const x of r){assert.equal(x.amount,x.tuition+x.other);assert.match(x.decisionDate,/^\d{2}-\d{2}-202[56]$/);assert.ok(x.source.includes('sub_type='+x.program));assert.equal(x.year,'2026-27');assert.equal(x.state,'Maharashtra');assert.ok(x.district);assert.ok(x.amount>0)}
});
test('scope and annual quotes are distinct; nothing contaminates annual budget',()=>{
 assert.equal(NATIONAL_FEE_QUOTES.length,230);assert.equal(NATIONAL_COST_RECORDS.length,19);
 const combined=combineFeeQuotes(), ids=new Set(combined.map(r=>r.id));
 assert.equal(ids.size,combined.length);
 for(const r of NATIONAL_FEE_QUOTES){assert.ok(ids.has(r.id));assert.equal(r.period,'year');assert.equal(r.currency,'INR');assert.ok(Number.isSafeInteger(r.amount)&&r.amount>0);assert.match(r.source,/^https:\/\//)}
 for(const r of NATIONAL_COST_RECORDS){assert.ok(!ids.has(r.id));assert.notEqual(r.period,'year');assert.match(r.source,/^https:\/\//)}
});
test('official known fee arithmetic and route separation',()=>{
 const m=Object.fromEntries(NATIONAL_FEE_QUOTES.map(r=>[r.id,r]));
 assert.equal(m['national-nalsar-26'].amount,180000);
 const c=m['national-nalsar-26'].components;assert.equal(c.tuition+c.academicFees+c.oneTimeAdmissionAndCampus+c.roomUtilities+c.messAdvance+c.refundableDeposit,c.firstYearCashTotal);
 assert.equal(m['national-ramaiah-mbbs-private-26'].amount,2500000);assert.equal(m['national-ramaiah-mbbs-nri-26'].amount,4500000);
 assert.ok(filterFeeQuotes({year:'2026-27',query:'Darwha'},FEE_QUOTES).some(x=>x.amount===68000));
});
test('hospitality deposits and hostel are not counted in academic budget; IMU combined programme fees not treated as tuition',()=>{
 const m=Object.fromEntries(NATIONAL_FEE_QUOTES.map(r=>[r.id,r]));
 for(const id of ['national-ihm-goa-bsc-26','national-ihm-pusa-bsc-26']){
  const r=m[id];const c=r.components;
  assert.equal(r.amount+c.refundableDeposit,c.firstYearAcademicCash);
  assert.equal(c.firstYearAcademicCash+(c.optionalHostelNonACCash??(c.optionalHostel+c.hostelDeposit)),c.firstYearCashWithHostel);
  assert.ok(r.streams.includes('hospitality'));assert.match(r.sources.hostel,/^https:\/\//)
 }
 const imu=NATIONAL_COST_RECORDS.filter(r=>r.id.startsWith('national-imu-'));assert.equal(imu.length,7);
 for(const r of imu)assert.equal(r.amount,r.components.programmeFee+r.components.oddSemester+r.components.evenSemester);
 for(const r of NATIONAL_COST_RECORDS.filter(r=>r.id.includes('diploma-')))assert.equal(r.amount,r.components.term1+r.components.term2)
});
