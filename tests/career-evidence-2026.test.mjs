import test from 'node:test';
import assert from 'node:assert/strict';
import {CAREER_EVIDENCE_2026 as E,addCareerEvidenceToPhase} from '../journeys/career-evidence-2026.mjs';
import {CAREER_OUTCOMES_2026 as O} from '../journeys/career-outcomes-2026.mjs';
import {CAREER_FIRST_JOB_2026 as J} from '../journeys/career-first-job-2026.mjs';
import {CAREER_OPPORTUNITIES_2026 as X} from '../journeys/career-opportunities-2026.mjs';
import {CAREER_PROGRESSION_EVIDENCE_2027 as Y} from '../journeys/career-progression-evidence-2027.mjs';
import {CAREER_ACTION_EVIDENCE_2027 as A} from '../journeys/career-action-evidence-2027.mjs';
import {CAREER_EXAM_RESOURCES_2027 as B} from '../journeys/career-exam-resources-2027.mjs';
import {PHASE_ACTIONS} from '../journeys/phase-deliverables.mjs';
test('all additional examples are rooted in official sources and translated',()=>{
 const ids=Object.keys(E);assert.equal(ids.length,74);assert.deepEqual(ids.sort(),Object.keys(PHASE_ACTIONS).sort());
 for(const id of ids){
  assert.equal(PHASE_ACTIONS[id].length,6,id);
  for(const r of E[id]){
   assert.ok(['scheme','outcome'].includes(r.kind));
   const url=new URL(r.url);
   assert.equal(url.protocol,'https:');
   assert.ok(['icaiplacements.icai.org','www.icmai.in','seedfund.startupindia.gov.in','www.msmedi.dcmsme.gov.in','pmkisan.gov.in','csn.mahapolice.gov.in','www.mahadbt.maharashtra.gov.in','mahadbt.maharashtra.gov.in','bursary.dhe.goa.gov.in','negd.gov.in','dsel.education.gov.in','tribal.nic.in','www.upsc.gov.in','dte.maharashtra.gov.in','www.online-inspire.gov.in','www.barti.in','ssc.gov.in','www.ibps.in','data.tourism.gov.in','nats.education.gov.in','www.msde.gov.in','dgt.gov.in','indiannursingcouncil.org','coa.gov.in','icai-call-sahayata.icai.org','www.allindiabarexamination.com','ctet.nic.in','vci.dahd.gov.in','sdmis.nios.ac.in','www.nisd.gov.in','udyamregistration.gov.in','www.startupindia.gov.in','www.fssai.gov.in','www.pib.gov.in','www.tourism.gov.in','content.dgft.gov.in','www.manage.gov.in','www.nitiforstates.gov.in','soilhealth.dac.gov.in','www.nddb.coop','www.dgshipping.gov.in','www.nielit.gov.in','www.skillindiadigital.gov.in','ncs.gov.in','www.swayam.gov.in','www.nimindia.net','www.dgca.gov.in','www.ugc.gov.in','www.kys.udiseplus.gov.in','www.rrbcdg.gov.in','www.mahapolice.gov.in','acad.iitb.ac.in','iima.ac.in','www.nqr.gov.in','mahafyjcadmissions.in','www.education.gov.in','josaa.nic.in','nta.gov.in','fe2026.mahacet.org','www.nmc.org.in','www.pariksha.dgca.gov.in','aiimsnagpur.edu.in','www.isro.gov.in','www.barc.gov.in','www.powergrid.in','www.indiapost.gov.in','www.aai.aero','cdnbbsr.s3waas.gov.in','www.imu.edu.in','www.delhihighcourt.nic.in','circ.icar.gov.in','nrcb.org.in','nchm.gov.in','www.ngmaindia.gov.in','ncr.indianrailways.gov.in','www.aaiclas.aero','intern.meity.gov.in','www.dpiit.gov.in','necouncil.gov.in','cdn.s3waas.gov.in','www.iimb.ac.in','igrua.gov.in','niftem.ac.in','mpsc.gov.in','ielts.org','www.mba.com','diksha.gov.in','gate2027.iitm.ac.in','jeeadv.ac.in','nift.ac.in','clat2027.consortiumofnlus.ac.in','goglobal.ets.org','www.in.ets.org','students-residents.aamc.org','www.nta.ac.in','maharashtra.gov.in','www.ignou.ac.in','cabincrewcareers.airindia.com','www.icai.org','www.labour.gov.in','www.indiannursingcouncil.org','www.aiimsexams.ac.in','www.msvc.maharashtra.gov.in','maarg.startupindia.gov.in','apaar.education.gov.in','www.nchm.gov.in','fellowship.indiaai.gov.in','rb.indianrailways.gov.in','www.icar.gov.in','bitmesra.ac.in','aimapp2.aim.gov.in','www.airindia.com','ner.indianrailways.gov.in','rcranchi.nios.ac.in','par.ncte.gov.in','pci.nic.in','rehabcouncil.nic.in','mail.nata.in','www.manipal.edu','naarm.org.in'].includes(url.hostname));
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
 assert.equal(addCareerEvidenceToPhase('pilot',0,orig),orig);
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


test('affordability evidence is conditional by state, course, year, and award type',()=>{
 const find=(id,part)=>E[id].find(r=>r.title.en.includes(part));
 assert.match(find('engineer','DTE tuition').body.en,/CAP.*50%.*100%.*₹8 lakh.*before sanction/);
 assert.match(find('polytechnic','hostel').body.en,/₹60,000.*₹51,000.*₹43,000.*₹38,000.*10 months.*2023–24/);
 assert.match(find('college','Goa Bursary').body.en,/₹40,000.*₹5,000.*below ₹5 lakh.*paid receipts/);
 assert.match(find('scholarship','Karnataka SSP').body.en,/relevant department.*not treat all SSP awards/);
 assert.match(find('parent','NMMSS').body.en,/2025–26.*₹12,000.*₹3.5 lakh.*not a fresh post-Class-X application/);
 assert.match(find('iit','ST Top Class').body.en,/2024–25.*₹2.5 lakh\/year.*one-time ₹45,000/);
 assert.match(find('net','UGC PG').body.en,/₹1.5 lakh per year for two years.*age 30.*PG component/);
 assert.match(find('arts','Maharashtra DHE').body.en,/depend on course, income, gender and college type/);
 assert.match(find('upsc','UPSC practice').body.en,/official.*CSAT papers.*timed paper.*official cutoffs only by exam stage, year and category/);
});


test('15 supplemental pathways expose dated, scoped official outcomes and concrete action',()=>{
 assert.equal(Object.keys(O).length,15);
 for(const [id,records] of Object.entries(O)){
  assert.ok(PHASE_ACTIONS[id],id);
  for(const r of records){
   assert.ok(E[id].some(x=>x.body.en===r.body.en),id);
   const phase=addCareerEvidenceToPhase(id,r.stage,{steps:[],links:[]});
   assert.ok(phase.steps.some(s=>s.en===r.body.en),id);
   assert.equal(phase.links.filter(l=>l.url===r.url).length,1,id);
   for(const l of ['en','mr','hi'])assert.ok(r.body[l].length>200,id+':'+l);
  }
 }
 assert.match(O.food[0].body.en,/2021–22 turnover was ₹32 lakh, not profit/);
 assert.match(O.soil[0].body.en,/not audited profit/);
 assert.match(O.dairy[0].body.en,/not profit/);
 assert.match(O.iti[0].body.en,/not a confirmed permanent job/);
 assert.match(O['career-change'][0].body.en,/Not a count of hires/);
 assert.match(O.hotel[0].body.en,/not an individual centre placement rate or salary/);
 assert.match(O.pilot[0].body.en,/not placements/);
 assert.match(O['merchant-navy'][0].body.en,/not an enrolment-to-job rate/);
 assert.match(O.export[0].body.en,/not a confirmed order or revenue/);
 assert.match(O.business[0].body.en,/No additional income or approval guarantee/);
});

test('first-job eligibility evidence is placed correctly across 17 pathways and uses ten official records',()=>{
 const distinct=new Set();
 assert.equal(Object.keys(J).length,17);
 for (const [id,records] of Object.entries(J)) for(const record of records){
  distinct.add(record.url);
  assert.ok(E[id].some(r=>r.body.en===record.body.en),id);
  const augmented=addCareerEvidenceToPhase(id,record.stage,{steps:[],links:[]});
  assert.ok(augmented.steps.some(r=>r.en===record.body.en),id);
  assert.equal(augmented.links.filter(l=>l.url===record.url).length,1,id);
  assert.ok(['en','mr','hi'].every(lang=>record.body[lang].length>200),id);
 }
 assert.equal(distinct.size,10);
 assert.match(J.nurse[0].body.en,/two years.*50 beds/);
 assert.match(J.engineer[0].body.en,/65%.*6.84/);
 assert.match(J.scientist[0].body.en,/₹74,000.*₹30,000.*service-bond/);
 assert.match(J.polytechnic[0].body.en,/70%.*higher technical degrees were excluded.*₹24,000/);
 assert.match(J.after10[0].body.en,/18–40.*not a regular government/);
 assert.match(J.pilot[0].body.en,/separate profession, not a pilot licence or hours route/);
 assert.match(J.teacher[0].body.en,/₹26,250.*CTET Paper II.*not a permanent job/);
 assert.match(J['merchant-navy'][0].body.en,/sponsorship.*not a guaranteed job/);
 assert.match(J.doctor[0].body.en,/only be appointed after internship completion/);
 assert.match(J.law[0].body.en,/closed November 16.*₹50,000.*no regular appointment/);
});

test('new official opportunities are integrated across 31 pathways in all three languages',()=>{
 const unique=new Set();
 assert.equal(Object.keys(X).length,31);
 for(const [id,records] of Object.entries(X)) for(const record of records){
  unique.add(record.url);
  const augmented=addCareerEvidenceToPhase(id,record.stage,PHASE_ACTIONS[id][record.stage]);
  assert.ok(augmented.steps.some(x=>x.en===record.body.en),id);
  assert.equal(augmented.links.filter(x=>x.url===record.url).length,1,id);
  assert.ok(['en','mr','hi'].every(k=>record.body[k].length>220),id);
 }
 assert.equal(unique.size,12);
 assert.match(X.agritech[0].body.en,/January 4, 2027.*verify updates/);
 assert.match(X.railway[0].body.en,/closed August 31.*not automatic appointment/);
 assert.match(X['cabin-crew'][0].body.en,/not cabin-crew or pilot certification/);
 assert.match(X.farming[0].body.en,/guarantee is not a grant/);
 assert.match(X.arts[0].body.en,/undergraduate interns are unpaid/);
 assert.match(X.genai[0].body.en,/no placement is promised/);
});

test('provider affordability and outcomes are differentiated, conditional, and placed into actionable phases',()=>{
 const find=(id,part)=>E[id].find(r=>r.title.en.includes(part));
 assert.match(find('polytechnic','North Eastern Council').body.en,/60%.*₹8 lakh.*₹20,000.*₹22,000.*₹25,000.*₹30,000/);
 assert.match(find('abroad','National Overseas').body.en,/2026–27.*125.*master’s or PhD.*not bachelor’s/);
 assert.match(find('engineer','Swanath').body.en,/September 2025.*₹50,000.*₹8 lakh/);
 assert.match(find('iit','IIT Bombay: merit').body.en,/2024–25.*₹40,000.*₹30,000.*₹20,000/);
 assert.match(find('iim','IIM Bangalore: need').body.en,/₹26 lakh.*₹30,000.*₹30,000.*below ₹8 lakh/);
 assert.match(find('pilot','IGRUA').body.en,/₹55 lakh.*does not waive the course fee/);
 assert.match(find('food','NIFTEM Kundli: food').body.en,/2025.*70%.*₹12,000.*₹5 lakh.*85%.*deadline has passed/);
 assert.match(find('food','recruitment evidence').body.en,/72 companies.*₹9.50 lakh.*not a median/);
 assert.match(find('iim','reported postgraduate').body.en,/589.*588.*₹32.61 lakh.*not an individual salary/);
 assert.equal(find('food','recruitment evidence').stage,4);
 assert.equal(find('pilot','IGRUA').stage,2);
 assert.ok(!E.bank.some(r=>r.title.en.includes('IGRUA')));
});

test('9 new sourced progression records preserve each language and enter the appropriate phase',()=>{
 const urls=new Set();
 for(const [id,rows] of Object.entries(Y)){
  assert.ok(PHASE_ACTIONS[id],id);
  for(const r of rows){
   urls.add(r.url);
   const phase=addCareerEvidenceToPhase(id,r.stage,{steps:[],links:[]});
   assert.equal(phase.steps.filter(x=>x.en===r.body.en).length,1,id);
   assert.equal(phase.links.filter(x=>x.url===r.url).length,1,id);
   for(const lang of ['en','mr','hi'])assert.ok(r.body[lang].length>200,id+':'+lang);
  }
 }
 assert.equal(urls.size,9);
 assert.equal(Object.keys(Y).length,28);
 assert.match(Y.jobs[0].body.en,/18.45 lakh.*12.35 lakh.*not a job guarantee/);
 assert.match(Y.ca[0].body.en,/2,570.*₹13.31 lakh.*not confirmed joinings/);
 assert.match(Y.commerce[0].body.en,/15 months.*₹15,000–₹20,000.*₹2,000/);
 assert.match(Y.startup[0].body.en,/₹20 lakh.*₹50 lakh.*debt.*not count the maximum/);
 assert.match(Y.farming[0].body.en,/₹6,000.*Never share Aadhaar or OTP/);
 assert.match(Y.police[0].body.en,/waiting-list entry is not appointment/);
 assert.match(Y.scientist[0].body.en,/60%.*6.32.*45 days.*not recruitment/);
});

test('January action evidence: exact practice resources, no eligibility guarantees, phase-specific output',()=>{
 assert.equal(Object.keys(A).length,9);
 assert.equal(Object.values(A).flat().length,10);
 for (const [id,records] of Object.entries(A)) for (const r of records) {
   assert.ok(E[id].some(x=>x.url===r.url&&x.body.en===r.body.en),id);
   assert.ok([2,3].includes(r.stage),id);
   for(const lang of ['en','mr','hi']) assert.ok(r.body[lang].length>200,id+':'+lang);
   assert.equal(addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]).links.filter(x=>x.url===r.url).length,1,id);
 }
 assert.match(A.ssc[0].body.en,/interface, not predicting/);
 assert.match(A.teacher[0].url,/archive/);
 assert.match(A.abroad[0].url,/academic-test/);
 assert.match(A.abroad[1].body.en,/two full-length official practice exams/);
 assert.match(A.bank[0].body.en,/historical example/);
 assert.match(A.export[0].body.en,/written freight and lab quotes/);
});


test('January exam resources reach correct routes and stages with official practice, not copied questions',()=>{
 const urls=new Set();
 assert.equal(Object.keys(B).length,12);
 assert.equal(Object.values(B).flat().length,16);
 for(const [id,records] of Object.entries(B)) for(const r of records){
  urls.add(r.url);
  assert.equal(r.stage,3,id);
  assert.ok(E[id].some(x=>x.body.en===r.body.en),id);
  const phase=addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]);
  assert.equal(phase.links.filter(x=>x.url===r.url).length,1,id);
  assert.equal(phase.steps.filter(x=>x.en===r.body.en).length,1,id);
  for(const lang of ['en','mr','hi']) assert.ok(r.body[lang].length>200,id+':'+lang);
 }
 assert.equal(urls.size,8);
 assert.match(B.jee[0].body.en,/both 2026 papers.*not JEE Main/);
 assert.match(B.engineer[0].body.en,/2021–2026.*matching paper and answer key/);
 assert.match(B['architecture-design'][0].body.en,/2026 brochure.*historical reference.*not an official question/);
 assert.match(B.law[0].body.en,/completed cycle.*next official syllabus/);
 assert.match(B.abroad[1].body.en,/two free practice tests.*paid PLUS/);
 assert.match(B.abroad[2].body.en,/230 questions.*not a replacement for NEET/);
 assert.ok(!E.neet.some(x=>x.url.includes('aamc.org')));
});


import {CAREER_PRACTICAL_FEES_2027 as P} from '../journeys/career-practical-fees-2027.mjs';
test('practical fees and resources are scoped, multilingual, and attached once to the proper phase',()=>{
 assert.equal(Object.keys(P).length,26);
 assert.equal(new Set(Object.values(P).flat()).size,12);
 for(const [id,records] of Object.entries(P)){
  for(const record of records){
   const base={steps:[],links:[]};
   assert.equal(E[id].filter(r=>r.url===record.url).length,1,id);
   const phase=addCareerEvidenceToPhase(id,record.stage,base);
   assert.equal(phase.steps.filter(s=>s.en===record.body.en).length,1,id);
   assert.equal(phase.links.filter(l=>l.url===record.url).length,1,id);
   assert.equal(addCareerEvidenceToPhase(id,(record.stage+1)%6,base).steps.filter(s=>s.en===record.body.en).length,0,id);
   assert.deepEqual(base,{steps:[],links:[]});
  }
 }
 assert.match(P.railway[0].body.en,/₹500.*₹400.*₹250.*upfront/);
 assert.match(P.police[0].body.en,/2024–25.*not a current fee quote/);
 assert.match(P.events[0].body.en,/₹8,200.*excluding examination fees.*internship/);
 assert.match(P['cabin-crew'][0].body.en,/live vacancy.*before purchasing/);
});

test('January 2027 opportunities and practical expenses are scoped and integrated',async()=>{
 const {CAREER_JAN_OPPORTUNITIES_2027:R}=await import('../journeys/career-jan-opportunities-2027.mjs');
 assert.equal(Object.keys(R).length,12);
 assert.equal(Object.values(R).flat().length,13);
 assert.equal(new Set(Object.values(R).flat().map(r=>r.title.en)).size,10);
 for(const [id,rs] of Object.entries(R))for(const r of rs){
   assert.ok(E[id].some(x=>x.body.en===r.body.en),id);
   const stage=addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]);
   assert.equal(stage.links.filter(x=>x.url===r.url).length,1,id);
   assert.ok(stage.steps.some(x=>x.en===r.body.en),id);
   assert.ok(['en','mr','hi'].every(lang=>r.body[lang].length>220),id);
 }
 assert.match(R.upsc[0].body.en,/13 January.*2 February.*23 May.*20 August.*Dates can change/);
 assert.match(R.defence[0].body.en,/deadline already past.*12 May.*1 June.*19 September/);
 assert.match(R.bank[0].body.en,/30 January 2027.*existing cycle/);
 assert.match(R.nurse[1].body.en,/not a practice licence/);
 assert.match(R.teacher[0].body.en,/₹1,000.*₹1,200.*₹500.*₹600.*prior cycle/);
 assert.match(R['merchant-navy'][0].body.en,/₹2,75,000.*₹8,25,000 before unlisted extras/);
 assert.match(R.cuet[0].body.en,/2026 rule is not a 2027 guarantee/);
});


test('January fieldwork adds source-specific, nonduplicate actions in the correct journeys',async()=>{
 const {CAREER_JAN_FIELDWORK_2027:F}=await import('../journeys/career-jan-fieldwork-2027.mjs');
 assert.equal(Object.keys(F).length,19);
 assert.equal(Object.values(F).flat().length,21);
 assert.equal(new Set(Object.values(F).flat()).size,9);
 for(const [id,rs] of Object.entries(F))for(const r of rs){
  assert.equal(E[id].filter(x=>x.url===r.url).length,1,id);
  assert.ok(['en','mr','hi'].every(l=>r.body[l].length>220),id);
  const p=addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]);
  assert.equal(p.steps.filter(x=>x.en===r.body.en).length,1,id);
  assert.equal(p.links.filter(x=>x.url===r.url).length,1,id);
 }
 assert.match(F.veterinary[0].body.en,/₹1,000.*₹900.*₹500.*₹50,000.*₹25,000.*not a 2027 fee quote/);
 assert.match(F.export[0].body.en,/₹80 before tax/);
 assert.match(F.parent[0].body.en,/voluntary parent consent/);
 assert.match(F.hotel[0].body.en,/17 weeks.*four weeks.*does not publish fees/);
 assert.match(F['fyjc-admission'][0].body.en,/Historical cutoff is not a future guarantee/);
});

test('January qualification checks are route-specific, translated and linked to actionable phases',async()=>{
 const {CAREER_JAN_QUALIFICATIONS_2027:Q}=await import('../journeys/career-jan-qualifications-2027.mjs');
 assert.equal(Object.keys(Q).length,15);
 assert.equal(Object.values(Q).flat().length,16);
 assert.equal(new Set(Object.values(Q).flat()).size,8);
 for(const [id,records] of Object.entries(Q)) for(const r of records){
  assert.equal(E[id].filter(x=>x.url===r.url).length,1,id);
  assert.ok(['en','mr','hi'].every(l=>r.body[l].length>200),id);
  const p=addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]);
  assert.equal(p.steps.filter(x=>x.en===r.body.en).length,1,id);
  assert.equal(p.links.filter(x=>x.url===r.url).length,1,id);
 }
 assert.match(Q.iti[0].body.en,/two years.*2,400 hours.*Class 10/);
 assert.match(Q.dairy[0].body.en,/12–36 month.*₹15,200.*excluding exam fees/);
 assert.match(Q.genai[0].body.en,/July 2025.*80%.*₹1 lakh.*two ₹50,000 tranches/);
 assert.match(Q.railway[0].body.en,/2025.*not evidence of a currently open vacancy/);
 assert.match(Q['merchant-navy'][0].body.en,/May 2015.*current route-specific/);
 assert.match(Q.mpsc[0].body.en,/provisional and final key/);
});


test('Named official case studies add practical actions only to their relevant pathways',async()=>{
 const {CAREER_JAN_SUCCESS_STORIES_2027:S}=await import('../journeys/career-jan-success-stories-2027.mjs');
 assert.equal(Object.keys(S).length,11);assert.equal(Object.values(S).flat().length,14);assert.equal(new Set(Object.values(S).flat()).size,5);
 for(const [id,records] of Object.entries(S)) for(const r of records){
  assert.equal(E[id].filter(x=>x.url===r.url).length,1,id);
  assert.ok(['en','mr','hi'].every(l=>r.body[l].length>230),id);
  const phase=addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]);
  assert.equal(phase.steps.filter(x=>x.en===r.body.en).length,1,id);
  assert.equal(phase.links.filter(x=>x.url===r.url).length,1,id);
 }
 assert.match(S.farming[0].body.en,/700 m².*10–12 tonnes.*₹7–8 lakh.*not an expected farm income/);
 assert.match(S.adult[0].body.en,/₹10,000–₹12,000.*not a wage guarantee/);
 assert.match(S.engineer[0].body.en,/GATE 2022 EE.*not a prediction/);
});

test('January applied admissions and live school opportunity cards preserve route-specific sources',async()=>{
 const {CAREER_JAN_ADMISSION_ACTIONS_2027:A}=await import('../journeys/career-jan-admission-actions-2027.mjs');
 assert.equal(Object.keys(A).length,13); assert.equal(Object.values(A).flat().length,16); assert.equal(new Set(Object.values(A).flat()).size,6);
 for(const [id,records] of Object.entries(A)) for(const r of records){
  assert.equal(E[id].filter(x=>x.url===r.url).length,1,id);
  assert.ok(['en','mr','hi'].every(l=>r.body[l].length>200),id);
  const phase=addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]);
  assert.equal(phase.steps.filter(x=>x.en===r.body.en).length,1,id);
  assert.equal(phase.links.filter(x=>x.url===r.url).length,1,id);
 }
 assert.match(A.parent[0].body.en,/3–5 students and one teacher.*31 January 2027/);
 assert.match(A.neet[0].body.en,/180 minutes and 720 maximum.*Check the 2027 bulletin/);
 assert.match(A.railway[0].body.en,/72% and 84%.*78%.*did not confer a railway job/);
 assert.match(A['cabin-crew'][0].body.en,/215 cabin crew.*15-week.*historical cohort/);
});

test('Specialty evidence adds verified pathway-specific eligibility, historic fees and dated applications',async()=>{
 const {CAREER_JAN_SPECIALTY_2027:S}=await import('../journeys/career-jan-specialty-2027.mjs');
 assert.equal(Object.keys(S).length,10);
 assert.equal(Object.values(S).flat().length,13);
 assert.equal(new Set(Object.values(S).flat()).size,6);
 for(const [id,rs] of Object.entries(S))for(const r of rs){
  assert.equal(E[id].filter(x=>x.url===r.url).length,1,id);
  const p=addCareerEvidenceToPhase(id,r.stage,PHASE_ACTIONS[id][r.stage]);
  assert.equal(p.steps.filter(x=>x.en===r.body.en).length,1,id);
  assert.equal(p.links.filter(x=>x.url===r.url).length,1,id);
 }
 assert.match(S.nurse[0].body.en,/₹3,62,000.*2027 fees are not yet published/);
 assert.match(S['bsc-agri'][0].body.en,/31 March 2027.*four-year.*CAT 2026 or CMAT 2027/);
 assert.match(S.science[0].body.en,/500 hours.*four years.*six years/);
});
