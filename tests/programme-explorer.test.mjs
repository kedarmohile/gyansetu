import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assembleRows,filterRows,scoreStatus,streamFor,examsFor,validScore} from '../institutions/explorer-core.mjs';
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
 assert.ok(INTERNATIONAL.every(r=>r.source.startsWith('https://')&&r.requirements.every(q=>validScore(q.exam,q.min))));
});
