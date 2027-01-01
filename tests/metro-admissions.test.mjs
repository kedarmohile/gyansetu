import {test} from 'node:test';
import assert from 'node:assert/strict';
import {METRO_ADMISSIONS} from '../institutions/metro-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {assembleRows,filterRows,scoreStatus,STREAMS} from '../institutions/explorer-core.mjs';
const lookup=id=>METRO_ADMISSIONS.find(r=>r.id===id);
test('metro fee observations are integrated, unique and explicitly prior-cycle',()=>{
 assert.equal(METRO_ADMISSIONS.length,79);
 assert.equal(new Set(METRO_ADMISSIONS.map(r=>r.id)).size,79);
 assert.ok(METRO_ADMISSIONS.every(r=>r.amount>0&&r.year.includes('historical')&&r.requirements.length===0&&r.streams.every(s=>s in STREAMS)&&r.additionalSources.length&&r.source.startsWith('https://')&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.deepEqual(Object.fromEntries(['Delhi','Karnataka','Maharashtra'].map(s=>[s,METRO_ADMISSIONS.filter(r=>r.state===s).length])),{Delhi:38,Karnataka:7,Maharashtra:34});
});
test('DU fees preserve women’s eligibility, examination cost caveats, and unknown cutoffs',()=>{
 assert.equal(lookup('knc-delhi-2026-journalism').amount,29670);
 assert.match(lookup('knc-delhi-2026-journalism').note,/Women’s college/);
 assert.equal(lookup('dsc-delhi-2026-cs').amount,19500);
 assert.match(lookup('dsc-delhi-2026-cs').kind,/excludes semester I and II exam fees/);
 assert.equal(scoreStatus(lookup('knc-delhi-2026-journalism'),{exam:'board',score:99}),'unknown');
});
test('college cost additions and missing years are not invented',()=>{
 const ba=lookup('sadc-bengaluru-2026-ba-psych');
 assert.equal(ba.amount,62000);
 assert.equal(ba.amount,ba.components.firstYearProgrammeFee+ba.components.applicationFee+ba.components.annualAlumniFee+ba.components.annualNccNssSocialServiceFee);
 assert.equal(ba.components.conditionalNonKarnatakaBoard,6000);
 assert.equal(lookup('sadc-bengaluru-2026-bsc').components.thirdYearProgrammeFee,undefined);
 assert.equal(lookup('hsnc-mumbai-2026-ba-llb').components.fifthYearAcademic,undefined);
 assert.equal(lookup('hsnc-mumbai-2026-btech-ai').components.thirdYearAcademic,undefined);
 assert.equal(lookup('hsnc-mumbai-2026-bcom-aided').amount,26100);
});
test('metro programme stream, state, budget and eligibility filters remain honest',()=>{
 const rows=assembleRows([],[],[],METRO_ADMISSIONS);
 const matches=filterRows(rows,{stream:'business',country:'India',state:'Delhi',budget:'20000',includeUnknownFee:false});
 assert.equal(matches.some(r=>r.id==='dsc-delhi-2026-bcom'),true);
 assert.equal(matches.some(r=>r.id==='knc-delhi-2026-bcom'),false);
 assert.equal(filterRows(rows,{exam:'board',score:99,onlyMatches:true}).length,0);
});
