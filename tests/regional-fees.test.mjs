import {test} from 'node:test';
import assert from 'node:assert/strict';
import {REGIONAL_FEE_ADMISSIONS as rows} from '../institutions/regional-fees-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {filterRows,scoreStatus} from '../institutions/explorer-core.mjs';
import {details} from '../institutions/institution-contacts.mjs';
const get=id=>rows.find(r=>r.id===id);
test('118 official regional rows preserve cycle, amount, sources and exact institution identity',()=>{
 assert.equal(rows.length,118);
 assert.equal(new Set(rows.map(r=>r.id)).size,118);
 assert.equal(rows.filter(r=>r.year.startsWith('2027')).length,46);
 assert.ok(rows.every(r=>r.amount>0&&Number.isInteger(r.amount)&&r.components.firstYearAcademic===r.amount&&r.source.startsWith('https://')&&r.additionalSources.every(x=>x.url.startsWith('https://'))&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.deepEqual(Object.fromEntries(['Delhi','Maharashtra','Karnataka','Goa'].map(s=>[s,rows.filter(r=>r.state===s).length])),{Delhi:32,Maharashtra:34,Karnataka:46,Goa:6});
 assert.equal(rows.filter(r=>r.year.includes('historical')).length,72);
});
test('published local/non-local schedules, concessions and application charges stay distinct',()=>{
 assert.equal(get('drc-delhi-2026-physics').amount,38400);
 assert.equal(get('ddu-delhi-2026-cs').amount,53755);
 assert.equal(get('sp-pune-2026-bcom-unaided').components.nonMaharashtraFirstYearAcademic,38140);
 assert.equal(get('jedhe-pune-2026-cs').components.publishedThirdYearAcademic,36780);
 assert.equal(get('mdshah-mumbai-2026-ai').amount,71000);
 assert.equal(get('xaviers-mapusa-2026-cs').components.publishedFeeWaiverSchedule,4780);
 assert.equal(DOMESTIC_ADMISSIONS.find(r=>r.id==='xaviers-goa-2026-bca').amount,57494);
 assert.equal(get('ramaiah-asc-2027-bca-ai').components.nonKarnatakaFirstYearAcademic,215000);
 assert.equal(get('ramaiah-asc-2027-bca-ai').components.applicationProcessingFee,1200);
});
test('marks filter cannot mistake subject conditions or historical fee proof for eligibility',()=>{
 const b=get('ramaiah-asc-2027-bcom');
 assert.equal(scoreStatus(b,{exam:'board',score:80}),'incomplete');
 assert.equal(scoreStatus(b,{exam:'board',score:49}),'below-minimum');
 assert.equal(scoreStatus(get('ramaiah-asc-2027-bcom-fintech'),{exam:'board',score:99}),'unknown');
 assert.equal(scoreStatus(get('ramaiah-asc-2027-bca-data'),{exam:'board',score:99}),'unknown');
 assert.equal(scoreStatus(get('ramaiah-asc-2027-bca'),{exam:'board',score:50}),'minimum-met');
 assert.equal(scoreStatus(get('ddu-delhi-2026-cs'),{exam:'board',score:99}),'unknown');
 assert.ok(filterRows(rows,{state:'Karnataka',exam:'board',score:80,onlyMatches:true}).every(r=>!r.requirements[0].partial));
 assert.ok(filterRows(rows,{state:'Maharashtra',budget:10000,includeUnknownFee:false}).every(r=>r.amount<=10000));
});
test('all eight new-fee campuses have exact scoped, clickable public contact evidence',()=>{
 const unique=new Map(rows.map(r=>[r.institution,r]));
 assert.equal(unique.size,8);
 for(const [name,r] of unique){
  const d=details(name,r.state);
  assert.ok(d.website.startsWith('https://')&&d.phone.startsWith('+91')&&d.email.includes('@')&&d.address&&d.source.startsWith('https://')&&d.map.startsWith('https://www.google.com/maps/'),name);
 }
});

test('Jyoti Nivas first-year rates respect women’s institution and alternate board routes',()=>{
 const j=rows.filter(r=>r.id.startsWith('jnc-bengaluru-2027-'));
 assert.equal(j.length,32);
 assert.equal(new Set(j.map(r=>r.additionalSources.find(x=>x.url.includes('/programme-')).url)).size,32);
 assert.ok(j.every(r=>r.note.includes('Women’s college')&&r.amount===r.components.firstYearAcademic&&r.components.karnatakaPuFirstYearAcademic<r.components.karnatakaOtherBoardFirstYearAcademic&&r.components.karnatakaOtherBoardFirstYearAcademic<r.amount));
 const a=get('jnc-bengaluru-2027-bca');
 assert.equal(a.amount,206420);
 assert.equal(a.components.karnatakaPuFirstYearAcademic,178830);
 assert.equal(a.components.karnatakaOtherBoardFirstYearAcademic,196420);
 assert.equal(a.components.nriFirstYearAcademic,291070);
 assert.equal(a.components.foreignFirstYearAcademic,313300);
 assert.equal(scoreStatus(a,{exam:'board',score:80}),'incomplete');
 assert.equal(scoreStatus(get('jnc-bengaluru-2027-bba'),{exam:'board',score:80}),'incomplete');
 assert.equal(scoreStatus(get('jnc-bengaluru-2027-bsc-pcm'),{exam:'board',score:95}),'unknown');
 const d=details(a.institution,a.state);
 assert.equal(d.phone,'+918025530137');assert.equal(d.email,'info@jyotinivas.org');assert.match(d.address,/560095/);
 assert.equal(details('Jyoti Nivas College Autonomous','Maharashtra').phone,'');
 assert.equal(filterRows(j,{query:'JNC Bengaluru'}).length,32);
});
