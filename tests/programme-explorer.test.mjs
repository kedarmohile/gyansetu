import {WEST_COAST_FEE_ADMISSIONS} from '../institutions/west-coast-fees-2027.mjs';
import './west-coast-fees.test.mjs';
import {SOUTHERN_FEE_ADMISSIONS} from '../institutions/southern-fees-2027.mjs';
import './southern-fees.test.mjs';
import {REGIONAL_FEE_ADMISSIONS} from '../institutions/regional-fees-2027.mjs';
import './regional-fees.test.mjs';
import {METRO_ADMISSIONS} from '../institutions/metro-admissions-2027.mjs';
import './metro-admissions.test.mjs';
import {AGRICULTURAL_ADMISSIONS} from '../institutions/agricultural-admissions-2027.mjs';
import './final-ut-admissions.test.mjs';
import {FINAL_UT_ADMISSIONS} from '../institutions/final-ut-admissions-2027.mjs';
import './islands-daman-admissions.test.mjs';
import {ISLANDS_DAMAN_ADMISSIONS} from '../institutions/islands-daman-admissions-2027.mjs';
import {PUDUCHERRY_ADMISSIONS} from '../institutions/puducherry-admissions-2027.mjs';
import {TRIPURA_KASHMIR_ADMISSIONS} from '../institutions/tripura-kashmir-admissions-2027.mjs';
import {NORTHEAST_ADMISSIONS} from '../institutions/northeast-admissions-2027.mjs';
import './northeast-admissions.test.mjs';
import {ARUNACHAL_ADMISSIONS} from '../institutions/arunachal-admissions-2027.mjs';
import './arunachal-admissions.test.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assembleRows,filterRows,scoreStatus,streamFor,examsFor,validScore,EXAMS,STREAMS} from '../institutions/explorer-core.mjs';
import {RANKS} from '../institutions/comedk-ranks.mjs';
import {INTERNATIONAL} from '../institutions/international-programmes.mjs';
const r=RANKS.find(r=>r.code==='E095'&&r.courseCode==='CS');
const fee={id:'test',code:r.code,courseCode:r.courseCode,institution:'RV College of Engineering',program:'Computer Science & Engineering',amount:200000,state:'Karnataka'};
const [row]=assembleRows([fee],RANKS);
test('closing rank comparison, exact code, category and stream',()=>{
 assert.equal(scoreStatus(row,{exam:'comedk',score:r.rank,category:'GM'}),'historical-match');
 assert.equal(scoreStatus(row,{exam:'comedk',score:r.rank+1,category:'GM'}),'outside-historical');
 assert.equal(scoreStatus(row,{exam:'comedk',score:1,category:'KKR'}),'unknown');
 assert.equal(scoreStatus(row,{exam:'jeeMain',score:1,category:'GM'}),'unknown');
 assert.equal(assembleRows([{...fee,courseCode:'NONE'}],RANKS)[0].ranks.length,0);
});
test('IELTS needs all components, not just overall; legacy TOEFL sections on 30 scale',()=>{
 const ox=INTERNATIONAL.find(r=>r.id==='oxford-advanced-cs');
 assert.equal(scoreStatus(ox,{exam:'ielts',score:8,components:{listening:7,reading:7,speaking:7,writing:6.5}}),'below-minimum');
 assert.equal(scoreStatus(ox,{exam:'ielts',score:8,components:{listening:7}}),'incomplete');
 assert.equal(scoreStatus(ox,{exam:'ielts',score:8,components:{listening:7,reading:7,speaking:7,writing:7}}),'minimum-met');
 const m=INTERNATIONAL.find(r=>r.id==='melbourne-electrical');
 assert.equal(scoreStatus(m,{exam:'toeflLegacy',score:90,components:{listening:20,reading:20,speaking:25,writing:25}}),'minimum-met');
 const n=INTERNATIONAL.find(r=>r.id==='nus-computing-general');assert.equal(scoreStatus(n,{exam:'gre',score:330}),'incomplete');
});
test('filters hide unknowns when only matches selected, fee ceilings and international filters',()=>{
 const rows=[row,...INTERNATIONAL];assert.equal(filterRows(rows,{stream:'engineering',budget:'100000',includeUnknownFee:false}).length,0);
 assert.equal(filterRows(rows,{exam:'comedk',score:r.rank,category:'GM',onlyMatches:true}).length,1);
 assert.equal(filterRows(rows,{stream:'international'}).length,INTERNATIONAL.length);
 assert.equal(filterRows(rows,{country:'India'}).length,1);
 assert.equal(filterRows(rows,{exam:'comedk',score:r.rank+1,category:'GM',includeBelow:false}).some(x=>x.id==='test'),false);
});
test('score scales and pathway defaults',()=>{
 assert.equal(streamFor('computer-science'),'engineering');assert.equal(streamFor('abroad'),'international');assert.equal(streamFor('doctor'),'medical');assert.ok(examsFor('international').includes('ielts'));assert.ok(examsFor('business').includes('gmat'));
 assert.equal(validScore('comedk',0),false);assert.equal(validScore('comedk',1.5),false);assert.equal(validScore('ielts',10),false);assert.equal(validScore('gmat',705),true);assert.equal(validScore('toefl',100),false);
});
test('all evidence IDs distinct and source links official HTTPS',()=>{
 assert.equal(new Set(RANKS.map(r=>[r.code,r.courseCode,r.category].join('|'))).size,RANKS.length);assert.equal(new Set(INTERNATIONAL.map(r=>r.id)).size,INTERNATIONAL.length);
 assert.ok(RANKS.every(r=>r.rank>0&&r.source.startsWith('https://comedk.org/')));
 assert.ok(INTERNATIONAL.every(r=>r.source.startsWith('https://')&&r.requirements.every(q=>validScore(q.exam,q.historicalRank?q.max:q.min))));
});

import {SOUTHWEST_ADMISSIONS} from '../institutions/southwest-admissions-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {validComponent,COMPONENT_FIELDS} from '../institutions/explorer-core.mjs';
import {readFileSync} from 'node:fs';
const vit=DOMESTIC_ADMISSIONS.find(r=>r.id==='vit-2027-vellore-cse-pcm');
const vitBio=DOMESTIC_ADMISSIONS.find(r=>r.id==='vit-2027-vellore-biotech-pcb');
const bits=DOMESTIC_ADMISSIONS.find(r=>r.id==='bits-2026-goa-cse');
const pcm={physics:60,chemistry:60,mathematics:60};
test('verified domestic evidence has distinct IDs and no invented fees',()=>{
 assert.equal(DOMESTIC_ADMISSIONS.length,54+NORTHERN_FEE_ADMISSIONS.length+WEST_COAST_FEE_ADMISSIONS.length+SOUTHERN_FEE_ADMISSIONS.length+REGIONAL_FEE_ADMISSIONS.length+METRO_ADMISSIONS.length+AGRICULTURAL_ADMISSIONS.length+FINAL_UT_ADMISSIONS.length+ISLANDS_DAMAN_ADMISSIONS.length+PUDUCHERRY_ADMISSIONS.length+TRIPURA_KASHMIR_ADMISSIONS.length+NORTHEAST_ADMISSIONS.length+ARUNACHAL_ADMISSIONS.length+KERALA_BIHAR_BENGAL_ADMISSIONS.length+HARYANA_MEGHALAYA_ADMISSIONS.length+CENTRAL_NORTH_ADMISSIONS.length+GUJARAT_ADMISSIONS.length+CENTRAL_ADMISSIONS.length+EAST_ADMISSIONS.length+NEXT_INTAKE_ADMISSIONS.length+NATIONAL_ADMISSIONS.length+JAC_ADMISSIONS.length+SOUTHWEST_ADMISSIONS.length);
 assert.equal(new Set(DOMESTIC_ADMISSIONS.map(r=>r.id)).size,DOMESTIC_ADMISSIONS.length);
 assert.equal(assembleRows([],[],[],DOMESTIC_ADMISSIONS).length,DOMESTIC_ADMISSIONS.length);
 assert.ok(DOMESTIC_ADMISSIONS.every(r=>r.country==='India'&&(r.amount==null||(Number.isFinite(r.amount)&&r.amount>0&&r.kind))&&r.source.startsWith('https://')&&r.requirements.every(q=>validScore(q.exam,q.historicalRank?q.max:q.min))));
 assert.equal(DOMESTIC_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length,9+AGRICULTURAL_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+FINAL_UT_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+ISLANDS_DAMAN_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+PUDUCHERRY_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+TRIPURA_KASHMIR_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+NORTHEAST_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+KERALA_BIHAR_BENGAL_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+HARYANA_MEGHALAYA_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+CENTRAL_NORTH_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length+GUJARAT_ADMISSIONS.filter(r=>r.requirements.some(q=>q.priorCycle)).length);
});
test('VIT 2027 uses exact subject combination with required mathematics or biology',()=>{
 assert.equal(scoreStatus(vit,{exam:'pcm',score:60,components:{mathematics:50}}),'minimum-met');
 assert.equal(scoreStatus(vit,{exam:'pcm',score:60,components:{mathematics:49.9}}),'below-minimum');
 assert.equal(scoreStatus(vit,{exam:'pcm',score:60,components:{}}),'incomplete');
 assert.equal(scoreStatus(vit,{exam:'pcm',score:60,components:{mathematics:101}}),'incomplete');
 assert.equal(scoreStatus(vit,{exam:'pcm',score:59.9,components:{mathematics:70}}),'below-minimum');
 assert.equal(scoreStatus(vit,{exam:'board',score:90}),'unknown');
 assert.equal(scoreStatus(vit,{exam:'pcb',score:90}),'unknown');
 assert.equal(scoreStatus(vitBio,{exam:'pcb',score:60,components:{biology:50}}),'minimum-met');
});
test('BITS prior cycle requirements are distinguishable and all three subjects matter',()=>{
 assert.equal(scoreStatus(bits,{exam:'pcm',score:75,components:pcm}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(bits,{exam:'pcm',score:74.9,components:pcm}),'prior-cycle-below');
 assert.equal(scoreStatus(bits,{exam:'pcm',score:75,components:{...pcm,physics:59.9}}),'prior-cycle-below');
 assert.equal(scoreStatus(bits,{exam:'pcm',score:75,components:{mathematics:70}}),'incomplete');
});
test('domestic streams, geography, matches and missing fee controls',()=>{
 const d=DOMESTIC_ADMISSIONS;
 assert.equal(filterRows(d,{country:'India',state:'Goa',stream:'engineering',exam:'pcm',score:75,components:pcm,onlyMatches:true}).length,1);
 assert.deepEqual(filterRows(d,{country:'India',state:'Goa',stream:'engineering',exam:'pcm',score:74,components:pcm,includeBelow:false}).map(r=>r.id).sort(),['dhempe-2026-bsc-cs','xaviers-goa-2026-bca','xaviers-mapusa-2026-cs']);
 assert.equal(filterRows(d,{stream:'school'}).length,0);
 assert.equal(filterRows(d,{budget:100000,includeUnknownFee:false}).length,5+NORTHERN_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+WEST_COAST_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+SOUTHERN_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+REGIONAL_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+METRO_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+AGRICULTURAL_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+FINAL_UT_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+ISLANDS_DAMAN_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+PUDUCHERRY_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+TRIPURA_KASHMIR_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+NORTHEAST_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+KERALA_BIHAR_BENGAL_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+HARYANA_MEGHALAYA_ADMISSIONS.filter(r=>r.amount<=100000).length+CENTRAL_NORTH_ADMISSIONS.filter(r=>r.amount<=100000).length+GUJARAT_ADMISSIONS.filter(r=>r.amount<=100000).length+CENTRAL_ADMISSIONS.filter(r=>r.amount<=100000).length+EAST_ADMISSIONS.filter(r=>r.amount<=100000).length+NEXT_INTAKE_ADMISSIONS.filter(r=>r.amount<=100000).length+NATIONAL_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+SOUTHWEST_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length);
 assert.equal(filterRows(d,{budget:100000,includeUnknownFee:true}).length,35+NORTHERN_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+WEST_COAST_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+SOUTHERN_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+REGIONAL_FEE_ADMISSIONS.filter(r=>r.amount<=100000).length+METRO_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+AGRICULTURAL_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+FINAL_UT_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+ISLANDS_DAMAN_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+PUDUCHERRY_ADMISSIONS.filter(r=>Number.isFinite(r.amount)&&r.amount<=100000).length+TRIPURA_KASHMIR_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+NORTHEAST_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+KERALA_BIHAR_BENGAL_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+HARYANA_MEGHALAYA_ADMISSIONS.filter(r=>r.amount<=100000).length+CENTRAL_NORTH_ADMISSIONS.filter(r=>r.amount<=100000).length+GUJARAT_ADMISSIONS.filter(r=>r.amount<=100000).length+CENTRAL_ADMISSIONS.filter(r=>r.amount<=100000).length+EAST_ADMISSIONS.filter(r=>r.amount<=100000).length+NEXT_INTAKE_ADMISSIONS.filter(r=>r.amount<=100000).length+NATIONAL_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length+JAC_ADMISSIONS.length+SOUTHWEST_ADMISSIONS.filter(r=>!Number.isFinite(r.amount)||r.amount<=100000).length);
 assert.equal(scoreStatus(d.find(r=>r.id==='mahe-met-manipal'),{exam:'pcm',score:50}),'minimum-met');
 assert.equal(scoreStatus(d.find(r=>r.id==='srm-2027-engineering'),{exam:'pcm',score:60}),'minimum-met');
});
test('all score component controls exist and invalid components do not match',()=>{
 const page=readFileSync(new URL('../institutions/explore.html',import.meta.url),'utf8');
 for(const field of new Set(Object.values(COMPONENT_FIELDS).flat()))assert.match(page,new RegExp('id="'+field+'"'));
 assert.equal(validComponent('ielts',7.25),false);
 assert.equal(validComponent('pcm',59.9),true);
 assert.equal(validComponent('pcb',-1),false);
 const ox=INTERNATIONAL.find(r=>r.id==='oxford-advanced-cs');
 assert.equal(scoreStatus(ox,{exam:'ielts',score:8,components:{listening:7,reading:7,speaking:7,writing:9.5}}),'incomplete');
});

test('invalid fee institution names never appear as programmes; acronyms searchable',()=>{
 assert.equal(assembleRows([{...fee,institution:'0'},{...fee,institution:'   '},{...fee,institution:'123' },fee],RANKS).length,1);
 assert.equal(filterRows(DOMESTIC_ADMISSIONS,{query:'NLSIU'}).length,1);
 assert.equal(filterRows(DOMESTIC_ADMISSIONS,{query:'SCMS'}).length,1);
});
test('malformed name in FRA snapshot is quarantined without losing all valid quotes',async()=>{
 const {fetchFRAFees}=await import('../institutions/fee-evidence.mjs');
 const source='https://ay26-27.mahafraportal.org/ssi_prp_25/admin/reports/ajax/get_report_ajax.php?district=all&institute=&sub_type=ENGG&type=HT';
 const rows=Array.from({length:250},(_,i)=>({id:'fra26-'+String(i).padStart(4,'0'),institution:i===0?'0':'Example College '+i,program:'Engineering',route:'Approved',district:'Pune',source,year:'2026-27',state:'Maharashtra',amount:100000,tuition:null,other:null}));
 const result=await fetchFRAFees(async()=>({ok:true,json:async()=>({schema:1,academicYear:'2026-27',source,observed:'2026-12-26',rows})}));
 assert.equal(result.rows.length,249);
 assert.equal(result.excludedInvalidNames,1);
 assert.equal(rows.length,250);
});

test('expanded fee evidence keeps Karnataka and other-state charges distinct',()=>{
 const rows=DOMESTIC_ADMISSIONS.filter(r=>r.id.startsWith('sju-2027-ba-eps'));
 assert.deepEqual(rows.map(r=>r.amount),[44000,48000]);
 assert.equal(scoreStatus(rows[0],{exam:'board',score:50}),'minimum-met');
 assert.equal(scoreStatus(rows[0],{exam:'board',score:49.9}),'below-minimum');
 const mec=DOMESTIC_ADMISSIONS.find(r=>r.id==='sju-2027-bsc-mec-karnataka');
 assert.equal(mec.amount,95000);
 assert.equal(scoreStatus(mec,{exam:'board',score:90}),'unknown');
});
test('programme filters cover agriculture, design, hospitality and pharmacy conservatively',()=>{
 const agriculture=DOMESTIC_ADMISSIONS.filter(r=>r.id.startsWith('vit-2027-agriculture'));
 assert.deepEqual(agriculture.map(r=>r.amount),[110000,195000,225000]);
 assert.equal(scoreStatus(agriculture[0],{exam:'pcb',score:59.9}),'below-minimum');
 assert.equal(scoreStatus(agriculture[0],{exam:'pcb',score:60}),'minimum-met');
 const pharmacy=DOMESTIC_ADMISSIONS.find(r=>r.id==='mitwpu-2027-bpharm');
 assert.equal(scoreStatus(pharmacy,{exam:'board',score:98}),'unknown');
 assert.equal(scoreStatus(pharmacy,{exam:'pcm',score:50}),'minimum-met');
 assert.equal(scoreStatus(pharmacy,{exam:'pcb',score:50}),'minimum-met');
 assert.equal(DOMESTIC_ADMISSIONS.find(r=>r.id==='mitwpu-2027-bdes').amount,445000);
 const hospitality=DOMESTIC_ADMISSIONS.find(r=>r.id==='mitwpu-2027-hospitality');
 assert.equal(hospitality.amount,undefined);
 assert.match(hospitality.note,/different annual programme prices/);
 const nursing=DOMESTIC_ADMISSIONS.find(r=>r.id==='msruas-2026-bsc-nursing');
 assert.equal(nursing.amount,undefined);
 assert.equal(scoreStatus(nursing,{exam:'pcb',score:45}),'prior-cycle-minimum-met');
});


import {NATIONAL_ADMISSIONS,JAC_ADMISSIONS} from '../institutions/national-admissions-2027.mjs';

test('official KIIT tuition normalisation preserves annual medical and diploma quotes',()=>{
 const get=id=>NATIONAL_ADMISSIONS.find(r=>r.id===id);
 assert.equal(get('kiit-2027-btech-cse').amount,440000);
 assert.equal(get('kiit-2027-bsc-nursing').amount,160000);
 assert.equal(get('kiit-2027-dpharm').amount,75000);
 assert.equal(get('kiit-2027-mbbs').amount,2250000);
 assert.equal(get('sharda-2027-cse').amount,295000);
 assert.equal(scoreStatus(get('kiit-2027-btech-cse'),{exam:'pcm',score:60}),'minimum-met');
 assert.equal(scoreStatus(get('kiit-2027-btech-cse'),{exam:'board',score:98}),'unknown');
 assert.equal(scoreStatus(get('kiit-2027-msc-nursing'),{exam:'gradPercent',score:54}),'below-minimum');
 assert.equal(scoreStatus(get('kiit-2027-mca'),{exam:'gradPercent',score:50}),'minimum-met');
 assert.equal(scoreStatus(get('kiit-2027-mca'),{exam:'board',score:80}),'unknown');
 assert.equal(scoreStatus(get('cotton-2026-bca'),{exam:'board',score:60}),'prior-cycle-minimum-met');
});
test('JAC Delhi Round 4 cutoffs compare lower CRL to region-specific historical evidence',()=>{
 const c=JAC_ADMISSIONS.find(r=>r.id==='jac-2026-dtu-cse');
 assert.equal(JAC_ADMISSIONS.length,36);
 assert.equal(JAC_ADMISSIONS.flatMap(r=>r.requirements).length,72);
 assert.equal(scoreStatus(c,{exam:'jacDelhiGen',score:14806}),'historical-match');
 assert.equal(scoreStatus(c,{exam:'jacDelhiGen',score:14807}),'outside-historical');
 assert.equal(scoreStatus(c,{exam:'jacOutsideDelhiGen',score:7060}),'historical-match');
 assert.equal(scoreStatus(c,{exam:'jacOutsideDelhiGen',score:7061}),'outside-historical');
 assert.equal(scoreStatus(c,{exam:'jeeMain',score:1}),'unknown');
 assert.equal(scoreStatus(c,{exam:'jacDelhiGen',score:1.5}),'invalid');
 assert.ok(examsFor('engineering').includes('jacOutsideDelhiGen'));
});

test('every stream exam maps to a score definition; GPA and CGPA use distinct scales',()=>{
 for(const stream of Object.keys(STREAMS)) for(const exam of examsFor(stream)) assert.ok(EXAMS[exam], 'Missing exam definition '+stream+'/'+exam);
 assert.equal(validScore('gpa',4),true);assert.equal(validScore('gpa',4.1),false);
 assert.equal(validScore('cgpa',10),true);assert.equal(validScore('cgpa',10.1),false);
});


test('southwest current tuition evidence is scoped to programme and board marks',()=>{
 const rows=SOUTHWEST_ADMISSIONS.filter(r=>r.id.startsWith('kju-2027-'));
 assert.equal(rows.length,50);
 assert.ok(rows.every(r=>r.year==='2027-28'&&r.amount>0&&r.note.includes('not a selection cutoff')));
 const art=rows.find(r=>r.id==='kju-2027-ba-history-political-science');
 assert.equal(art.amount,71000);
 assert.equal(scoreStatus(art,{exam:'board',score:39.9}),'below-minimum');
 assert.equal(scoreStatus(art,{exam:'board',score:40}),'minimum-met');
 assert.equal(scoreStatus(art,{exam:'pcm',score:90}),'unknown');
 const avi=rows.find(r=>r.id==='kju-2027-bba-aviation-management');
 assert.equal(avi.amount,151000);
 assert.match(avi.note,/not pilot licence/);
 const sci=rows.find(r=>r.id==='kju-2027-bsc-computer-science-mathematics');
 assert.match(sci.note,/Mathematics required/);
 assert.equal(sci.amount,71000);
 assert.equal(filterRows(rows,{budget:100000,includeUnknownFee:false}).length,12);
});
test('Goa first-year historic fee observations are labelled; IHM remains narrative only',()=>{
 const rows=SOUTHWEST_ADMISSIONS.filter(r=>r.state==='Goa');
 assert.equal(rows.length,6);
 assert.ok(rows.every(r=>r.year==='2026-27'&&r.requirements.length===0));
 assert.equal(filterRows(rows,{budget:100000,includeUnknownFee:false}).length,5);
 assert.ok(rows.filter(r=>Number.isFinite(r.amount)).every(r=>/historical/.test(r.kind)&&r.components.firstYearAcademic===r.amount));
 const x=rows.find(r=>r.id==='xaviers-goa-2026-bca');
 assert.match(x.note,/57,494/);
 assert.equal(scoreStatus(x,{exam:'board',score:80}),'unknown');
 const ihm=rows.find(r=>r.id==='ihm-goa-2026-bsc-hha');
 assert.match(ihm.note,/96,500/);assert.match(ihm.note,/98,055/);
 assert.match(ihm.note,/Uniforms/);
});
import {NEXT_INTAKE_ADMISSIONS} from '../institutions/next-intake-admissions-2027.mjs';
test('2027-28 published programme fees retain provenance, uncertainty and scoped requirements',()=>{
 const rows=NEXT_INTAKE_ADMISSIONS;
 assert.equal(rows.length,76);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.ok(rows.every(r=>DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.ok(rows.every(r=>r.year==='2027-28'&&Number.isInteger(r.amount)&&r.source.startsWith('https://')));
 const des=rows.find(r=>r.id==='despu-2027-cse');
 assert.equal(des.amount,250000);
 assert.match(des.note,/300 seats/);
 assert.equal(scoreStatus(des,{exam:'board',score:95}),'unknown');
 const xav=rows.find(r=>r.id==='sxcjaipur-2027-bca');
 assert.equal(xav.amount,89000);
 assert.match(xav.note,/60%/);
 assert.equal(scoreStatus(xav,{exam:'board',score:55}),'incomplete');
 const law=rows.find(r=>r.id==='vgu-2027-ballb');
 assert.equal(law.amount,135000);
 assert.equal(scoreStatus(law,{exam:'board',score:49}),'below-minimum');
 assert.equal(scoreStatus(law,{exam:'board',score:50}),'minimum-met');
 assert.ok(filterRows(rows,{state:'Rajasthan',budget:55000,includeUnknownFee:false}).some(r=>r.id==='sxcjaipur-2027-bsc'));
});

import {EAST_ADMISSIONS} from '../institutions/east-admissions-2027.mjs';
test('2027 eastern expansion adds three previously unrepresented states with scoped official fees',()=>{
 assert.equal(EAST_ADMISSIONS.length,30);
 assert.deepEqual([...new Set(EAST_ADMISSIONS.map(r=>r.state))].sort(),['Mizoram','Sikkim','Uttarakhand']);
 assert.ok(EAST_ADMISSIONS.every(r=>r.year.startsWith('2027')&&Number.isInteger(r.amount)&&r.amount>0&&r.source.startsWith('https://')&&r.kind));
 const get=id=>EAST_ADMISSIONS.find(r=>r.id===id);
 const cse=get('smit-2027-cse');
 assert.equal(cse.amount,360400);
 assert.equal(cse.year,'2027-28');
 assert.match(get('smit-2027-bsc-physics').year,/fee cycle to confirm/);
 assert.equal(scoreStatus(cse,{exam:'pcm',score:45}),'minimum-met');
 assert.equal(scoreStatus(cse,{exam:'board',score:95}),'unknown');
 assert.equal(scoreStatus(cse,{exam:'pcm',score:44.9}),'below-minimum');
 const bca=get('iumizoram-2027-bca');
 assert.equal(bca.amount,55400);
 assert.match(bca.note,/37,000/);
 assert.equal(scoreStatus(bca,{exam:'board',score:40}),'minimum-met');
 assert.equal(scoreStatus(get('iumizoram-2027-bba'),{exam:'board',score:95}),'unknown');
 assert.equal(filterRows(EAST_ADMISSIONS,{state:'Mizoram',budget:30000,includeUnknownFee:false}).length,7);
 assert.equal(get('geu-2027-bba').amount,210000);
 assert.equal(scoreStatus(get('geu-2027-bba'),{exam:'board',score:90}),'unknown');
});

import {CENTRAL_ADMISSIONS} from '../institutions/central-admissions-2027.mjs';
test('2027 central programme evidence preserves distinct fees, score scales and unknowns',()=>{
 assert.equal(CENTRAL_ADMISSIONS.length,28);
 assert.deepEqual([...new Set(CENTRAL_ADMISSIONS.map(r=>r.state))].sort(),['Jharkhand','Madhya Pradesh']);
 assert.ok(CENTRAL_ADMISSIONS.every(r=>r.year==='2027-28'&&Number.isInteger(r.amount)&&r.amount>0&&r.source.startsWith('https://')&&r.additionalSources.length>=1));
 const find=id=>CENTRAL_ADMISSIONS.find(r=>r.id===id);
 const mba=find('suas-2027-mba-digital');
 assert.equal(mba.amount,655000);
 assert.equal(scoreStatus(mba,{exam:'cat',score:60}),'incomplete');
 assert.equal(scoreStatus(mba,{exam:'cat',score:59}),'below-minimum');
 assert.equal(scoreStatus(mba,{exam:'gradPercent',score:60}),'incomplete');
 assert.equal(scoreStatus(mba,{exam:'gmat',score:700}),'unknown');
 assert.equal(scoreStatus(find('suas-2027-btech-csit'),{exam:'board',score:95}),'unknown');
 assert.equal(find('iuj-2027-bcom-hons').amount,34000);
 assert.equal(scoreStatus(find('iuj-2027-btech'),{exam:'board',score:45}),'incomplete');
 assert.equal(scoreStatus(find('iuj-2027-bba-llb-hons'),{exam:'board',score:95}),'unknown');
 assert.equal(filterRows(CENTRAL_ADMISSIONS,{state:'Jharkhand',budget:35000,includeUnknownFee:false}).length,3);
});

import {GUJARAT_ADMISSIONS} from '../institutions/gujarat-admissions-2027.mjs';
test('PPSU 2027 tuition is separate from exams, enrolment and prior-year hostel',()=>{
 const get=id=>GUJARAT_ADMISSIONS.find(r=>r.id==='ppsu-2027-'+id);
 assert.equal(GUJARAT_ADMISSIONS.length,78);
 assert.equal(new Set(GUJARAT_ADMISSIONS.map(r=>r.id)).size,78);
 assert.ok(GUJARAT_ADMISSIONS.every(r=>r.state==='Gujarat'&&r.year==='2027-28'&&r.amount===r.components.tuitionPerSemester*2&&r.additionalSources.every(s=>s.url?.startsWith('https://'))));
 assert.ok(GUJARAT_ADMISSIONS.every(r=>DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 const eng=get('btech-cse');
 assert.equal(eng.amount,102500);
 assert.equal(eng.components.examFeePerSemester,6750);
 assert.equal(eng.components.enrolmentFeeOneTime,12500);
 assert.equal(scoreStatus(eng,{exam:'board',score:45}),'incomplete');
 assert.equal(scoreStatus(eng,{exam:'board',score:44}),'prior-cycle-below');
 assert.equal(scoreStatus(eng,{exam:'pcm',score:99}),'unknown');
 assert.equal(scoreStatus(get('bba-family'),{exam:'board',score:50}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(get('bca'),{exam:'board',score:99}),'unknown');
 assert.equal(scoreStatus(get('bsc-nursing-gq'),{exam:'pcb',score:95}),'unknown');
 assert.equal(get('bams-gq').amount,390000);
 assert.equal(get('bams-mq').amount,536000);
 assert.equal(get('bams-gq').components.enrolmentFeeOneTime,30000);
 assert.equal(get('gnm-gq').components.examFeePerSemester,5000);
 assert.equal(get('bca-vesu').amount,116000);
 assert.notEqual(get('bca-vesu').institution,get('bca').institution);
 assert.equal(filterRows(GUJARAT_ADMISSIONS,{state:'Gujarat',budget:100000,includeUnknownFee:false}).length,19);
 assert.deepEqual(filterRows(GUJARAT_ADMISSIONS,{stream:'medical',budget:150000,includeUnknownFee:false}).map(r=>r.id),['ppsu-2027-bhms-gq']);
});

import {CENTRAL_NORTH_ADMISSIONS} from '../institutions/central-north-admissions-2027.mjs';
test('Central and northern fee evidence distinguishes onward first-year schedules from current 2027 semester charges',()=>{
 const get=id=>CENTRAL_NORTH_ADMISSIONS.find(r=>r.id===id);
 assert.equal(CENTRAL_NORTH_ADMISSIONS.length,50);
 assert.equal(new Set(CENTRAL_NORTH_ADMISSIONS.map(r=>r.id)).size,50);
 assert.ok(CENTRAL_NORTH_ADMISSIONS.every(r=>r.source.startsWith('https://')&&r.additionalSources.every(s=>s.url.startsWith('https://'))&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.equal(get('ggu-2026-bca').amount,68350);
 assert.match(get('ggu-2026-bca').route,/self-financing/);
 assert.match(get('ggu-2026-bca').year,/confirm 2027 intake/);
 assert.equal(get('ggu-2026-bca').components.refundableCautionMoney,1000);
 assert.equal(scoreStatus(get('ggu-2026-bca'),{exam:'board',score:50}),'prior-cycle-minimum-met');
 assert.equal(scoreStatus(get('ggu-2026-bca'),{exam:'board',score:49}),'prior-cycle-below');
 assert.equal(scoreStatus(get('ggu-2026-bsc-botany'),{exam:'board',score:95}),'incomplete');
 assert.equal(get('ggu-2026-btech-cse').amount,32950);
 assert.equal(scoreStatus(get('ggu-2026-btech-cse'),{exam:'jeeMain',score:99}),'unknown');
 assert.equal(get('ggu-2026-msc-microbio').amount,131000);
 assert.equal(get('chitkara-hp-2027-be-cse').amount,180000);
 assert.equal(get('chitkara-hp-2027-be-cse').year,'2027-28');
 assert.equal(scoreStatus(get('chitkara-hp-2027-be-cse'),{exam:'board',score:58}),'unknown');
 assert.equal(get('chitkara-hp-2027-bsc-nursing').amount,130000);
 assert.equal(scoreStatus(get('chitkara-hp-2027-bsc-nursing'),{exam:'board',score:45}),'incomplete');
 assert.equal(filterRows(CENTRAL_NORTH_ADMISSIONS,{state:'Chhattisgarh',budget:100000,includeUnknownFee:false}).length,45);
 assert.equal(filterRows(CENTRAL_NORTH_ADMISSIONS,{state:'Himachal Pradesh'}).length,4);
});

import {HARYANA_MEGHALAYA_ADMISSIONS} from '../institutions/haryana-meghalaya-admissions-2027.mjs';
test('Haryana and Meghalaya observations use sourced annual charges and separate mandatory residential costs',()=>{
 const rows=HARYANA_MEGHALAYA_ADMISSIONS;
 assert.equal(rows.length,37);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.ok(rows.every(r=>DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)&&r.amount>0&&r.additionalSources.length>=3));
 const get=id=>rows.find(r=>r.id===id);
 const mru=rows.filter(r=>r.state==='Haryana');
 assert.equal(mru.length,31);
 assert.ok(mru.every(r=>r.amount===r.components.firstInstallment+r.components.secondInstallment&&r.year.startsWith('2027-28')));
 assert.equal(get('mru-faridabad-2027-cse').amount,305800);
 assert.equal(get('mru-faridabad-2027-cse-kalvium').amount,403000);
 assert.equal(scoreStatus(get('mru-faridabad-2027-cse'),{exam:'board',score:59}),'unknown');
 assert.equal(scoreStatus(get('mru-faridabad-2027-itep-ba'),{exam:'board',score:49}),'below-minimum');
 assert.equal(scoreStatus(get('mru-faridabad-2027-itep-ba'),{exam:'board',score:50}),'incomplete');
 assert.match(get('mru-faridabad-2027-itep-ba').note,/NCET/);
 assert.equal(scoreStatus(get('mru-faridabad-2027-llb'),{exam:'gradPercent',score:50}),'prior-cycle-minimum-met');
 const nlu=rows.filter(r=>r.state==='Meghalaya');
 assert.equal(nlu.length,6);
 assert.ok(nlu.every(r=>r.amount+r.components.annualHostelFee+r.components.refundableCautionFee===r.components.publishedTotalWithHostelAndCaution));
 assert.equal(get('nlu-meghalaya-ba-llb-domicile').amount,50000);
 assert.equal(get('nlu-meghalaya-ba-llb-non-domicile').amount,189500);
 assert.equal(filterRows(nlu,{state:'Meghalaya',budget:100000,includeUnknownFee:false}).length,3);
 assert.equal(scoreStatus(get('nlu-meghalaya-ba-llb-non-domicile'),{exam:'clat',score:1}),'unknown');
});

import {KERALA_BIHAR_BENGAL_ADMISSIONS} from '../institutions/kerala-bihar-bengal-admissions-2027.mjs';
test('Kerala, Bihar and West Bengal evidence separates 2027 charges, onward tuition, and historical budget observations',()=>{
 const rows=KERALA_BIHAR_BENGAL_ADMISSIONS;
 const get=id=>rows.find(r=>r.id===id);
 assert.equal(rows.length,55);
 assert.equal(new Set(rows.map(r=>r.id)).size,55);
 assert.ok(rows.every(r=>r.source.startsWith('https://')&&r.additionalSources.every(s=>s.url.startsWith('https://'))&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.equal(rows.filter(r=>r.state==='Kerala').length,8);
 assert.equal(rows.filter(r=>r.state==='West Bengal').length,41);
 assert.equal(rows.filter(r=>r.state==='Bihar').length,6);
 assert.equal(get('jecc-2027-cse').amount,133250);
 assert.equal(get('jecc-2027-cse').components.firstYearCashIncludingDeposit,143250);
 assert.equal(scoreStatus(get('jecc-2027-cse'),{exam:'pcm',score:44}),'below-minimum');
 assert.equal(scoreStatus(get('jecc-2027-cse'),{exam:'pcm',score:45}),'incomplete');
 assert.equal(get('makaut-2026-onward-btech-vlsi').amount,52800);
 assert.equal(get('makaut-2026-onward-btech-vlsi').components.publishedTotalProgrammeFee,232300);
 assert.equal(get('makaut-2026-onward-mtech-biotech-dbt').amount,24000);
 assert.equal(get('makaut-2026-onward-mba').amount,80000);
 assert.equal(get('amity-patna-btech-cse').amount,192000);
 assert.equal(get('amity-patna-bca-hons').amount,114000);
 assert.equal(get('bit-patna-2026-bca').amount,undefined);
 assert.equal(get('bit-patna-2026-bca').components.historicalTotalIncludingAdmissionAndCaution,814000);
 assert.equal(scoreStatus(get('bit-patna-2026-bca'),{exam:'board',score:50}),'prior-cycle-minimum-met');
 assert.equal(filterRows(rows,{state:'West Bengal',budget:100000,includeUnknownFee:false}).length,41);
 assert.equal(filterRows(rows,{state:'Bihar',budget:100000,includeUnknownFee:false}).length,0);
 assert.equal(filterRows(rows,{state:'Bihar',budget:100000,includeUnknownFee:true}).length,2);
});

import {INSTITUTION_ALIASES} from '../institutions/institution-search.mjs';
test('official institution aliases, dotted initialisms, programmes and filters combine safely',()=>{
 const all=[...DOMESTIC_ADMISSIONS,...INTERNATIONAL];
 const search=(query,extra={})=>filterRows(all,{query,...extra});
 assert.equal(search('MAKAUT').length,41);
 assert.equal(search('  M.A.K.A.U.T. Haringhata ').length,41);
 assert.equal(search('West Bengal University of Technology').length,41);
 assert.ok(search('MAKAUT computer science').length>0);
 assert.ok(search('MAKAUT computer science').every(r=>/computer science/i.test(r.program)));
 assert.equal(search('MAKAUT',{state:'Bihar'}).length,0);
 assert.equal(search('MAKAUT',{budget:1,includeUnknownFee:false}).length,0);
 assert.ok(search('MRU').every(r=>r.institution==='Manav Rachna University, Faridabad'));
 assert.ok(search('MRU').length>0);
 assert.ok(search('MIT WPU').length>0);
 assert.deepEqual(search('MITWPU').map(r=>r.id),search('MIT-WPU').map(r=>r.id));
 assert.ok(search('MIT WPU').every(r=>r.institution==='MIT World Peace University, Pune'));
 assert.ok(search('MIT Bangalore').length>0);
 assert.ok(search('MIT Bangalore').every(r=>r.institution==='Manipal Institute of Technology, Bengaluru'));
 assert.ok(search('MIT').every(r=>!r.institution.includes('Majitar')));
 assert.ok(search('SJU').length>0);
 assert.deepEqual(search('St. Joseph’s University Bangalore').map(r=>r.id),search("St Joseph's University, Bengaluru").map(r=>r.id));
 assert.ok(search('UBC',{country:'Canada'}).length>0);
 assert.equal(search('UBC',{country:'India'}).length,0);
 assert.ok(INSTITUTION_ALIASES.every(a=>a.source.startsWith('https://')&&a.institution&&a.state&&a.country));
});
test('shared acronyms do not leak to lookalike institutions or invented campuses',()=>{
 const fees=[
  {id:'bit-blr',code:'E019',institution:'Bangalore Institute of Technology-V V Puram, Bengaluru',state:'Karnataka'},
  {id:'bits',institution:'Birla Institute of Technology and Science, Pilani',state:'Rajasthan'},
  {id:'bogus',institution:'Maulana Abul Kalam Azad University of Technology (in-house), Haringhata',state:'Bihar'},
  {id:'jigani',institution:'Ramaiah University College of Engineering-Jigani, Bangalore',state:'Karnataka'},
  {id:'native',institution:'शिक्षण महाविद्यालय',state:'Maharashtra'},
 ].map(r=>({...r,program:'B.Tech',amount:1000,country:'India'}));
 const all=[...DOMESTIC_ADMISSIONS,...fees];
 const search=query=>filterRows(all,{query});
 assert.ok(search('BIT').some(r=>r.id==='bit-blr'));
 assert.ok(search('BIT').some(r=>r.institution==='Birla Institute of Technology, Patna'));
 assert.ok(!search('BIT').some(r=>r.id==='bits'));
 assert.ok(search('BIT Patna').every(r=>r.institution==='Birla Institute of Technology, Patna'));
 assert.ok(!search('MAKAUT').some(r=>r.id==='bogus'));
 assert.ok(!search('RUAS').some(r=>r.id==='jigani'));
 assert.ok(search('शिक्षण').some(r=>r.id==='native'));
 assert.ok(search('Bangalore Institute of Technology').some(r=>r.id==='bit-blr'));
});


import {NORTHERN_FEE_ADMISSIONS} from '../institutions/northern-fees-2027.mjs';
