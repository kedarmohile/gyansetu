import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FINAL_UT_ADMISSIONS as batch} from '../institutions/final-ut-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {assembleRows,filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
import {programmeContact,details} from '../institutions/institution-contacts.mjs';
test('remaining three jurisdictions have 25 source-linked programme observations',()=>{
 assert.equal(batch.length,25);
 assert.equal(new Set(DOMESTIC_ADMISSIONS.map(r=>r.state)).size,36);
 assert.equal(new Set(batch.map(r=>r.id)).size,25);
 for(const r of batch){assert.ok(DOMESTIC_ADMISSIONS.some(x=>x.id===r.id));assert.match(r.source,/^https:\/\//);assert.ok(r.additionalSources.length>=2);}
 const all=assembleRows([],[],[],DOMESTIC_ADMISSIONS);
 assert.equal(filterRows(all,{query:'PEC Chandigarh'}).length,12);
 assert.equal(filterRows(all,{query:'SCU',state:'Ladakh'}).length,6);
 assert.equal(filterRows(all,{state:'Lakshadweep'}).length,7);
});
test('fee arithmetic preserves deposits, uncertainty, and historic scope',()=>{
 const pec=batch.filter(x=>x.state==='Chandigarh'),scu=batch.filter(x=>x.state==='Ladakh'),islands=batch.filter(x=>x.state==='Lakshadweep');
 for(const p of pec){assert.equal(p.amount,199000);assert.equal(p.components.firstYearAcademicCash-p.components.refundableInstitute,p.amount);assert.equal(p.components.annualHostelAndMessEstablishment+p.components.messAdvance+p.components.annualHostelMaintenance+p.components.refundableHostel,81500);assert.match(p.kind,/reserved-category/);assert.equal(p.requirements.length,0);}
 for(const p of scu){assert.equal(p.amount,p.components.firstSemesterUniversityFee+p.components.secondSemesterUniversityFee);assert.equal(p.amount,p.components.oneTimeAcademic+p.components.oneTimeNonrefundableDeposit+p.components.annualTuition+p.components.annualExam+p.components.annualRegistration+p.components.annualHealth+p.components.annualRentalUtilities);assert.ok(p.requirements.every(x=>x.priorCycle));}
 assert.equal(scu.filter(x=>x.amount===26100).length,3);assert.equal(scu.filter(x=>x.amount===22100).length,3);
 assert.ok(islands.every(x=>x.amount===null&&x.requirements.length===0&&/not verified/.test(x.note)));
 assert.equal(islands.filter(x=>/explicitly marked provisional/.test(x.note)).length,4);
 assert.equal(filterRows(batch,{state:'Lakshadweep',budget:100000,includeUnknownFee:false}).length,0);
 assert.equal(filterRows(batch,{state:'Lakshadweep',budget:100000,includeUnknownFee:true}).length,7);
});
test('official campus address, contact and maps are exact; unavailable data stays blank',()=>{
 for(const p of batch){const c=programmeContact(p);assert.ok(c.website&&c.source);assert.match(c.address,/160012|194106|682551|682556/);assert.match(new URL(c.map).searchParams.get('query'),/Chandigarh|Khaltse|Androth|Kadmat/);}
 assert.equal(details('PEC','Chandigarh').phone,'+911722753813');
 assert.equal(details('SCU','Ladakh').email,'');
 assert.equal(details('Government College Kadmat','Lakshadweep').phone,'+919447373303');
 assert.equal(details('PEC','Punjab').phone,'');
});
