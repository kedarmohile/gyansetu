import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SOUTHERN_FEE_ADMISSIONS as rows} from '../institutions/southern-fees-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
import {details} from '../institutions/institution-contacts.mjs';
const get=id=>rows.find(r=>r.id===id);
test('all 113 fee observations preserve sources, applicant-category costs and unique ID',()=>{
 assert.equal(rows.length,113);
 assert.equal(new Set(rows.map(r=>r.id)).size,113);
 assert.equal(rows.filter(r=>r.state==='Karnataka'&&r.year==='2027–28').length,104);
 assert.equal(rows.filter(r=>r.state==='Delhi'&&r.year.includes('historical')).length,9);
 assert.ok(rows.every(r=>r.amount>0&&Number.isInteger(r.amount)&&r.components.firstYearAcademic===r.amount&&r.source.startsWith('https://')&&r.additionalSources.every(x=>x.url.startsWith('https://'))&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
});
test('category fees are alternatives; absent categories remain unknown',()=>{
 assert.equal(get('sau-mangalore-2027-ug-01').amount,26500);
 assert.equal(get('sau-mangalore-2027-ug-42').components.nonKarnatakaFirstYearAcademic,82500);
 assert.equal(get('sau-mangalore-2027-ug-68').components.nriFirstYearAcademic,undefined);
 assert.equal(get('sau-mangalore-2027-pg-11').amount,315000);
 assert.equal(get('sau-mangalore-2027-pg-28').components.saarcFirstYearAcademic,undefined);
 assert.equal(get('keshav-delhi-2026-cs').components.scStFirstYearAcademic,29270);
 assert.equal(get('keshav-delhi-2026-cs').components.pwbdFirstYearAcademic,350);
 assert.equal(get('keshav-delhi-2026-bms').amount,20030);
});
test('only published PCM standard route gets a score match; pending branch never claims eligibility',()=>{
 const row=get('sau-mangalore-2027-ug-68');
 assert.equal(scoreStatus(row,{exam:'pcm',score:45}),'minimum-met');
 assert.equal(scoreStatus(row,{exam:'pcm',score:44.9}),'below-minimum');
 assert.equal(scoreStatus(get('sau-mangalore-2027-ug-70'),{exam:'pcm',score:99}),'unknown');
 assert.match(get('sau-mangalore-2027-ug-70').note,/awaiting AICTE approval/);
 assert.equal(scoreStatus(get('keshav-delhi-2026-cs'),{exam:'board',score:99}),'unknown');
 assert.equal(filterRows(rows,{state:'Karnataka',exam:'pcm',score:50,onlyMatches:true}).length,4);
 assert.equal(filterRows(rows,{state:'Delhi',budget:15000,includeUnknownFee:false}).length,7);
});
test('contacts distinguish Beeri centre from central admissions and exact Delhi office',()=>{
 const main=details(get('sau-mangalore-2027-ug-01').institution,'Karnataka');
 const aimit=details(get('sau-mangalore-2027-pg-11').institution,'Karnataka');
 const delhi=details(get('keshav-delhi-2026-cs').institution,'Delhi');
 assert.match(main.address,/575003/);assert.match(aimit.address,/575022/);assert.match(delhi.address,/110034/);
 for(const d of [main,aimit,delhi])assert.ok(d.website.startsWith('https://')&&d.phone.startsWith('+91')&&d.map.startsWith('https://www.google.com/maps/')&&d.source.startsWith('https://'));
 assert.equal(aimit.email,'');assert.ok(main.email.includes('@')&&delhi.email.includes('@'));
});


import {campusPoint,distanceToRow,pinReference} from '../institutions/campus-distance.mjs';
test('verified campus geometry is exact by programme, excludes ambiguous schools, and distinguishes Beeri',()=>{
 const main=get('sau-mangalore-2027-ug-01'), engineering=get('sau-mangalore-2027-ug-68');
 const aimit=get('sau-mangalore-2027-pg-23'), delhi=get('keshav-delhi-2026-cs');
 assert.equal(campusPoint(main).pin,'575003');
 assert.equal(campusPoint(engineering).pin,'575003');
 assert.match(aimit.institution,/AIMIT Centre/);
 assert.equal(campusPoint(aimit).pin,'575022');
 assert.equal(campusPoint(delhi).pin,'110034');
 assert.equal(campusPoint(get('sau-mangalore-2027-ug-56')),null);
 assert.equal(campusPoint(get('sau-mangalore-2027-ug-70')),null);
 assert.equal(campusPoint({...main,program:'New unverified programme'}),null);
 assert.equal(campusPoint({...main,state:'Maharashtra'}),null);
 assert.equal(campusPoint({...aimit,institution:main.institution}),null);
 assert.ok(distanceToRow(aimit,campusPoint(main))>8);
 assert.equal(pinReference('575022').name,'St Aloysius Beeri AIMIT Campus, Mangaluru');
 assert.equal(rows.filter(r=>campusPoint(r)).length,94);
});
