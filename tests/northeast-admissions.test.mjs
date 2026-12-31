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
