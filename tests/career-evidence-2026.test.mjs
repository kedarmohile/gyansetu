import test from 'node:test';
import assert from 'node:assert/strict';
import {CAREER_EVIDENCE_2026 as E,addCareerEvidenceToPhase} from '../journeys/career-evidence-2026.mjs';
import {PHASE_ACTIONS} from '../journeys/phase-deliverables.mjs';
test('all additional examples are rooted in official sources and translated',()=>{
 const ids=Object.keys(E);assert.equal(ids.length,74);assert.deepEqual(ids.sort(),Object.keys(PHASE_ACTIONS).sort());
 for(const id of ids){
  assert.equal(PHASE_ACTIONS[id].length,6,id);
  for(const r of E[id]){
   assert.ok(['scheme','outcome'].includes(r.kind));
   const url=new URL(r.url);
   assert.equal(url.protocol,'https:');
   assert.ok(['dte.maharashtra.gov.in','www.online-inspire.gov.in','www.barti.in','ssc.gov.in','www.ibps.in','data.tourism.gov.in','nats.education.gov.in','www.msde.gov.in','dgt.gov.in','indiannursingcouncil.org','coa.gov.in','icai-call-sahayata.icai.org','www.allindiabarexamination.com','ctet.nic.in','vci.dahd.gov.in','sdmis.nios.ac.in','www.nisd.gov.in','udyamregistration.gov.in','www.startupindia.gov.in','www.fssai.gov.in','www.pib.gov.in','www.tourism.gov.in','content.dgft.gov.in','www.manage.gov.in','soilhealth.dac.gov.in','www.nddb.coop','www.dgshipping.gov.in','www.nielit.gov.in','www.skillindiadigital.gov.in','ncs.gov.in','www.swayam.gov.in','www.nimindia.net','www.dgca.gov.in','www.ugc.gov.in','www.kys.udiseplus.gov.in','www.rrbcdg.gov.in','www.mahapolice.gov.in','acad.iitb.ac.in','iima.ac.in','www.nqr.gov.in','mahafyjcadmissions.in','www.education.gov.in','josaa.nic.in','nta.gov.in','fe2026.mahacet.org','www.nmc.org.in','www.pariksha.dgca.gov.in'].includes(url.hostname));
   for(const lang of ['en','mr','hi']){assert.ok(r.title[lang].length>10);assert.ok(r.body[lang].length>100);}
   const idx=r.stage??(r.kind==='scheme'?2:4);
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


test('stage-directed additions retain prior sources and cover the intended next action',()=>{
 assert.match(E.nurse.find(r=>r.stage===1).body.en,/PCB.*45%/);
 assert.match(E.nurse.find(r=>r.stage===5).body.en,/registration.*one-year/);
 assert.match(E.iti.find(r=>r.kind==='scheme').body.en,/not the full employer stipend/);
 assert.match(E.iti.find(r=>r.stage===5).body.en,/CITS/);
 assert.match(E.food.find(r=>r.stage===1).body.en,/obsolete ₹12 lakh/);
 assert.match(E.adult.find(r=>r.kind==='scheme').body.en,/deadline has passed/);
 assert.equal(addCareerEvidenceToPhase('nurse',2,PHASE_ACTIONS.nurse[2]),PHASE_ACTIONS.nurse[2]);
});

test('new evidence has action-oriented, scoped training and cost claims',()=>{
 assert.match(E.export.find(r=>r.stage===1).body.en,/₹500.*confirm the current amount/);
 assert.match(E.dairy.find(r=>r.stage===3).body.en,/historical.*not a forecast/);
 assert.match(E['merchant-navy'].find(r=>r.stage===1).body.en,/2024.*six-month.*current|2024.*six-month.*latest/);
 assert.match(E['cabin-crew'].find(r=>r.stage===1).body.en,/at least 18.*10\+2/);
 assert.match(E.digital.find(r=>r.stage===1).body.en,/90 hours.*60 hours/);
 assert.match(E.parent.find(r=>r.stage===2).body.en,/PIN code.*UDISE code/);
});

test('advanced evidence is historically scoped, conditional and avoids placement promises',()=>{
 assert.match(E.railway[0].body.en,/prior recruitment example.*not a currently open window/);
 assert.match(E.defence[0].body.en,/4 November 2026.*optional additional two-year.*selection criteria/);
 assert.match(E.phd[0].body.en,/₹37,000.*₹42,000.*NET without JRF/);
 assert.match(E.iit[0].body.en,/tuition-only rules, not total cost/);
 assert.match(E.iim[0].body.en,/₹34.59 lakh.*MEP.*not CTC/);
 assert.match(E.events[0].body.en,/510 hours.*90 hours/);
});

test('admission evidence includes verifiable processes, actual aid limits and cost pitfalls',()=>{
 assert.match(E['fyjc-admission'][0].body.en,/1–10.*₹100.*allotment alone/);
 assert.match(E.after12[0].body.en,/80th percentile.*not 80% marks/);
 assert.match(E.jee[0].body.en,/Freeze, Float and Slide/);
 assert.match(E.neet[0].body.en,/confirmation page, not just a bank debit/);
 assert.match(E.cuet[0].body.en,/university handles its own admissions/);
 assert.match(E.doctor[0].body.en,/hostel, caution deposits/);
 assert.match(E.pilot[0].body.en,/₹2,500 per paper/);
 assert.match(E.funding[0].body.en,/₹10 lakh limit is for this interest benefit/);
 assert.match(E.abroad[0].body.en,/not assume.*work rights/);
});
