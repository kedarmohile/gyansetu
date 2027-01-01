import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NORTHEAST_ADMISSIONS, NAGALAND_ADMISSIONS, MANIPUR_ADMISSIONS} from '../institutions/northeast-admissions-2027.mjs';
import {assembleRows,filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
test('Nagaland and Manipur official programme rows, fees, scopes and evidence',()=>{
 assert.equal(NORTHEAST_ADMISSIONS.length,24);
 assert.equal(NAGALAND_ADMISSIONS.length,6);
 assert.equal(MANIPUR_ADMISSIONS.length,18);
 assert.equal(new Set(NORTHEAST_ADMISSIONS.map(r=>r.id)).size,24);
 assert.ok(NORTHEAST_ADMISSIONS.every(r=>r.source.startsWith('https://')&&r.year.includes('2026')&&r.kind.includes('nonrefundable')));
 for(const r of NAGALAND_ADMISSIONS){
  assert.equal(r.amount,156700);assert.equal(r.components.firstYearAcademicCash,160200);
  assert.equal(r.components.firstYearHostelCash,68000);assert.equal(r.components.standardFirstYearCombinedCash,228200);
  assert.equal(r.components.fullTuitionRemissionFirstYearCombinedCash,103200);
  assert.equal(r.requirements.length,0);assert.ok(r.note.includes('dining advances'));
 }
 const direct=MANIPUR_ADMISSIONS.filter(r=>r.id.includes('btech')&&!r.id.endsWith('lateral'));
 const lateral=MANIPUR_ADMISSIONS.filter(r=>r.id.endsWith('lateral'));
 const pg=MANIPUR_ADMISSIONS.filter(r=>r.id.includes('mtech'));
 assert.equal(direct.length,5);assert.equal(lateral.length,5);assert.equal(pg.length,8);
 assert.ok([...direct,...lateral].every(r=>r.amount===59750&&r.components.firstYearCombinedCash===80650));
 assert.ok(pg.every(r=>r.amount===63950&&r.components.firstYearCombinedCash===86350));
 assert.ok([...lateral,...pg].every(r=>r.requirements.length===0));
 assert.ok(direct.every(r=>r.requirements[0].priorCycle&&r.requirements[0].min===45));
 const rows=assembleRows([],[],[],NORTHEAST_ADMISSIONS);
 assert.equal(filterRows(rows,{state:'Nagaland'}).length,6);
 assert.equal(filterRows(rows,{state:'Manipur'}).length,18);
 assert.equal(filterRows(rows,{state:'Manipur',budget:'60000',includeUnknownFee:false}).length,10);
 assert.equal(scoreStatus(direct[0],{exam:'pcm',score:44}),'prior-cycle-below');
 assert.equal(scoreStatus(pg[0],{exam:'pcm',score:80}),'unknown');
});

import {details,programmeContact} from '../institutions/institution-contacts.mjs';
test('all Northeast programme rows have exact-campus official contact data and safe maps',()=>{
 for(const r of NAGALAND_ADMISSIONS){
  const d=programmeContact(r);
  assert.equal(d.website,'https://www.nitnagaland.ac.in/');
  assert.equal(d.phone,'+913862241821');
  assert.equal(d.email,'registrar@nitnagaland.ac.in');
  assert.match(d.address,/797103/);
  assert.match(new URL(d.map).searchParams.get('query'),/Chumukedima/);
  assert.match(d.source,/administration\/registrar/);
 }
 for(const r of MANIPUR_ADMISSIONS){
  const d=programmeContact(r);
  assert.equal(d.website,'https://mitimphal.manipuruniv.ac.in/');
  assert.equal(d.phone,'');
  assert.equal(d.email,'principal.mit@manipuruniv.ac.in');
  assert.match(d.address,/Canchipur.*795003/);
  assert.match(d.contactNote,/phone not confirmed/);
  assert.match(new URL(d.map).searchParams.get('query'),/Canchipur/);
  assert.ok(!d.address.includes('Takyelpat'));
 }
 assert.equal(details('NIT Nagaland','Nagaland').phone,'+913862241821');
 assert.equal(details('NIT Nagaland','Manipur').phone,'');
 assert.equal(details('MIT Manipur University Canchipur','Manipur').email,'principal.mit@manipuruniv.ac.in');
 assert.equal(details('MIT Manipur University Canchipur','Karnataka').email,'');
 assert.equal(details('Manipur Institute of Technology, Takyelpat','Manipur').email,'');
});
