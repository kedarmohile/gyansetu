import test from 'node:test';
import assert from 'node:assert/strict';
import {SCHOLARSHIPS,LOANS,GOV_FUNDING,WMS,PORTALS,TYPES,STAGES,DESTINATIONS,SECURITY,SUPPORT_UI,findScholarships,findLoans,scholarshipPrefill,fundingPrefill} from './support.mjs';
import {buildPreviewTree,pathForNode,contentId} from '../../tree.mjs';
const langs=['en','mr','hi'];
function translation(x){for(const l of langs)assert.ok(x[l]?.trim())}
function source(x){assert.ok(x.url.startsWith('https://'));assert.ok(x.cycle);assert.match(x.checked,/^2026-12-(21|27)$/)}
test('20 scheme records have unique IDs, scope, primary sources and explicitly unknown deadline',()=>{
 assert.equal(SCHOLARSHIPS.length,20);assert.equal(new Set(SCHOLARSHIPS.map(s=>s.id)).size,20);
 for(const s of SCHOLARSHIPS){
  assert.ok(s.stages.length&&s.types.length);assert.ok(s.stages.every(k=>STAGES[k]));assert.ok(s.types.every(k=>TYPES[k]));assert.ok(PORTALS[s.portal]);
  assert.equal(s.source.kind,'official');source(s.source);assert.equal(s.deadline,null);
  for(const k of ['title','benefit','check','docs','renew'])translation(s[k]);
 }
});
test('junior merit seeker sees junior/post-matric records; degree merit seeker sees CSSS and state open merit',()=>{
 assert.deepEqual(findScholarships({stage:'junior',type:'merit'}).map(x=>x.id),['junior-merit','nmms']);
 assert.deepEqual(findScholarships({stage:'degree',type:'merit'}).map(x=>x.id),['csss','state-merit','aicte-pragati']);
 assert.ok(findScholarships({stage:'junior'}).some(x=>x.id==='sc-post'));
 assert.ok(!findScholarships({stage:'diploma'}).some(x=>x.id==='csss'));
});
test('hostel, technical fee support, post-matric and ITI paths are distinguishable',()=>{
 assert.ok(findScholarships({stage:'degree',type:'living'}).some(x=>x.id==='hostel-agri'));
 assert.ok(findScholarships({stage:'diploma',type:'fees'}).some(x=>x.id==='dte-fee'));
 assert.deepEqual(findScholarships({stage:'diploma',type:'stipend'}).map(x=>x.id),['iti-stipend']);
 assert.deepEqual(findScholarships({stage:'junior',type:'stipend'}),[]);
});
test('marks, income and sensitive attributes never decide award eligibility or hide scheme',()=>{
 assert.deepEqual(scholarshipPrefill({level:'xii',grant:'merit',marks:20}),scholarshipPrefill({level:'xii',grant:'merit',marks:99}));
 assert.deepEqual(findScholarships({stage:'degree',type:'merit',income:900000,caste:'example'}),findScholarships({stage:'degree',type:'merit'}));
 assert.match(SCHOLARSHIPS.find(x=>x.id==='csss').check.en,/NOT 80% marks/);
 assert.match(SCHOLARSHIPS.find(x=>x.id==='csss').renew.en,/50%.*75%/);
});
test('legacy scheme metadata distinguishes Maharashtra current cycle from source period',()=>{
 assert.equal(PORTALS.mh.url,'https://mahadbt2.maharashtra.gov.in/');
 assert.ok(SUPPORT_UI.dbt.en.includes('2026–27'));
 assert.ok(SCHOLARSHIPS.filter(s=>s.portal==='mh').every(s=>s.source.cycle.includes('Legacy')));
});
test('13 unique loan-product records: rates/fees are unknown, no personal quote or confirmed referral',()=>{
 assert.equal(LOANS.length,13);assert.equal(new Set(LOANS.map(b=>b.id)).size,13);
 for(const b of LOANS){source(b.source);assert.equal(b.rate,null);assert.equal(b.fee,null);assert.ok(['provider-listed','unconfirmed'].includes(b.partnerStatus));assert.ok(b.security.every(s=>SECURITY[s]));assert.ok(b.where.every(w=>DESTINATIONS[w]));for(const k of ['summary','condition','check'])translation(b[k])}
});
test('destination and security exploration never treats unverified security exemptions as collateral-free',()=>{
 assert.ok(findLoans({where:'india'}).some(x=>x.id==='sbi-student'));assert.ok(!findLoans({where:'india'}).some(x=>x.id==='pnb'));
 const unsecured=findLoans({where:'abroad',security:'unsecured'});assert.ok(unsecured.some(x=>x.id==='pnb'));assert.ok(unsecured.some(x=>x.id==='avanse'));assert.ok(!unsecured.some(x=>['bob','union'].includes(x.id)));
 assert.ok(findLoans({where:'abroad',security:'secured'}).some(x=>x.id==='bob'));
 assert.deepEqual(findLoans({where:'unknown'}),[]);
 assert.deepEqual(fundingPrefill({where:'abroad',security:'unsecured'}),{where:'abroad',security:'unsecured'});
});
test('government lending and interest subsidy are separate and repayable, not grant records',()=>{
 assert.deepEqual(GOV_FUNDING.map(x=>x.id),['pmv','csis']);
 for(const g of GOV_FUNDING){source(g.source);translation(g.title);translation(g.action);translation(g.detail);assert.ok(!SCHOLARSHIPS.some(s=>s.id===g.id))}
 assert.match(GOV_FUNDING[0].detail.en,/repayable/);assert.match(GOV_FUNDING[1].detail.en,/Principal and later interest remain payable/);
});
test('WeMakeScholars remains optional, no domestic intake assumption, eight provider-listed names, no API integration',()=>{
 for(const e of [WMS.roster,WMS.intake,WMS.contact]){source(e);assert.equal(e.kind,'external')}
 assert.equal(WMS.named.length,8);assert.equal(LOANS.filter(x=>x.partnerStatus==='provider-listed').length,9); // SBI appears as two products
 assert.match(WMS.detail.en,/new Study in India applications are paused/);assert.match(WMS.detail.en,/no confirmed partnership/);
 assert.match(WMS.action.en,/WhatsApp.*93933 44424/);
});
test('all support UI labels are localized, view routes are confined to Channel 1',()=>{
 for(const group of [TYPES,STAGES,DESTINATIONS,SECURITY,SUPPORT_UI])for(const value of Object.values(group))translation(value);
 const tree=buildPreviewTree();for(const [id,view] of [['scholarship','scholarships'],['abroad','fundcompare'],['funding','fundcompare']])assert.ok(pathForNode(tree,contentId(id,view)).length);
 assert.equal(pathForNode(tree,contentId('pilot','fundcompare')).length,0);
});

test('new state and national programs expose action-oriented records without personal attribute filtering',()=>{
 assert.deepEqual(findScholarships({stage:'school'}).map(s=>s.id),['nmms']);
 for(const id of ['aicte-pragati','aicte-saksham','aicte-swanath','goa-bursary'])assert.ok(findScholarships({stage:'diploma',type:'fees'}).some(s=>s.id===id));
 assert.ok(findScholarships({stage:'pg',type:'merit'}).some(s=>s.id==='ugc-pg'));
 for(const id of ['ka-postmatric','ka-vidyasiri'])assert.ok(findScholarships({stage:'degree',type:'living'}).some(s=>s.id===id));
 assert.equal(SCHOLARSHIPS.filter(s=>s.source.checked==='2026-12-27').length,8);
 assert.match(SCHOLARSHIPS.find(s=>s.id==='goa-bursary').benefit.en,/Pay fees first/);
});
