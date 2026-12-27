import test from 'node:test';
import assert from 'node:assert/strict';
import {CAREER_EVIDENCE_2026 as E,addCareerEvidenceToPhase} from '../journeys/career-evidence-2026.mjs';
import {PHASE_ACTIONS} from '../journeys/phase-deliverables.mjs';
test('all additional examples are rooted in official sources and translated',()=>{
 const ids=Object.keys(E);assert.equal(ids.length,18);
 for(const id of ids){
  assert.equal(PHASE_ACTIONS[id].length,6,id);
  for(const r of E[id]){
   assert.ok(['scheme','outcome'].includes(r.kind));
   const url=new URL(r.url);
   assert.equal(url.protocol,'https:');
   assert.ok(['dte.maharashtra.gov.in','www.online-inspire.gov.in','www.barti.in','ssc.gov.in','www.ibps.in','data.tourism.gov.in'].includes(url.hostname));
   for(const lang of ['en','mr','hi']){assert.ok(r.title[lang].length>10);assert.ok(r.body[lang].length>100);}
   const idx=r.kind==='scheme'?2:4;
   const phase=addCareerEvidenceToPhase(id,idx,PHASE_ACTIONS[id][idx]);
   assert.ok(phase.steps.some(s=>s.en===r.body.en),id);
   assert.equal(phase.links.filter(l=>l.url===r.url).length,1,id);
  }
 }
});
test('historical aid is scoped; training count != placements and recommendations != joinings',()=>{
 assert.match(E.upsc[0].body.en,/2025–26.*235.*₹23,000/);
 assert.match(E.mpsc[0].body.en,/2025–26.*₹20,000/);
 assert.match(E.ssc[1].body.en,/18,174.*not confirmed joinings/);
 assert.match(E.bank[0].body.en,/not a count of bank jobs/);
 assert.match(E.bank[1].body.en,/not an appointment letter/);
 assert.match(E.scientist[0].body.en,/Do not assume a BTech/);
 assert.match(E.engineer[0].body.en,/eligible girls/);
 assert.match(E.hotel[0].body.en,/not confirmed jobs/);
});
test('new stages do not mutate original stage or unrelated pathways',()=>{
 const orig={steps:[],links:[]};
 assert.equal(addCareerEvidenceToPhase('pilot',2,orig),orig);
 assert.equal(addCareerEvidenceToPhase('bank',0,orig),orig);
 const augmented=addCareerEvidenceToPhase('bank',2,orig);
 assert.equal(augmented.steps.length,1);
 assert.equal(orig.steps.length,0);
 assert.equal(orig.links.length,0);
});
