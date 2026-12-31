import test from 'node:test';
import assert from 'node:assert/strict';
import {EXAM_PACKS,examPacksFor,renderExamScholarship} from '../journeys/exam-scholarship.mjs';
const keys=['ielts','toefl','sat','gre','gmat','mcat','gate','jam','uceed'];
const langs=['en','mr','hi'];
test('new exam packs contain distinct explained original questions and official HTTPS links',()=>{
 const questions=new Set();
 for(const id of keys){
   const pack=EXAM_PACKS[id];assert.ok(pack,id);
   assert.ok(pack.links.length,id); assert.ok(pack.questions.length>=3,id);
   for(const link of pack.links)assert.equal(new URL(link.url).protocol,'https:');
   for(const item of pack.questions){
     assert.ok(!questions.has(item.question.en),item.question.en);questions.add(item.question.en);
     for(const lang of langs){assert.ok(item.question[lang]?.length>10);assert.ok(item.answer[lang]?.length>10)}
   }
 }
 assert.equal(questions.size,27);
});
test('abroad uses eight separate exams while Indian pathways keep original and appropriate postgraduate/design resources',()=>{
 assert.deepEqual(examPacksFor('abroad'),['ielts','toefl','sat','gre','gmat','mcat','act','pte'].map(id=>EXAM_PACKS[id]));
 assert.deepEqual(examPacksFor('doctor'),[EXAM_PACKS.neet,EXAM_PACKS.cms]);
 for(const id of ['engineer','computer-science','civil-engineering','mechanical-engineering','electronics-engineering','ai-data-science']) {
   assert.ok(examPacksFor(id).includes(EXAM_PACKS.jee)); assert.ok(examPacksFor(id).includes(EXAM_PACKS.gate));
 }
 assert.ok(examPacksFor('scientist').includes(EXAM_PACKS.jam));
 assert.ok(examPacksFor('architecture-design').includes(EXAM_PACKS.architecture));
 assert.ok(examPacksFor('architecture-design').includes(EXAM_PACKS.uceed));
 assert.deepEqual(examPacksFor('farming'),[]);
});
test('all new international sections render in MR HI EN including advice, sources and answer disclosures',()=>{
 const h=(tag,value,cls)=>({tag,value,cls,children:[]});
 const add=(parent,...children)=>{parent.children.push(...children);return parent};
 const ext=(label,url)=>({...h('a',label),url});
 const rec=title=>{const body=h('div');return {d:add(h('details',title),body),body}};
 const walk=(node,tag)=>[...(node.tag===tag?[node]:[]),...node.children.flatMap(child=>walk(child,tag))];
 for(const lang of langs){
  const tree=renderExamScholarship({profileId:'abroad',stage:'degree',education:false,lang,h,add,ext,rec});
  assert.ok(tree);assert.equal(walk(tree,'ol').length,8);assert.equal(walk(tree,'summary').length,24);
  assert.equal(walk(tree,'a').length,15);
  assert.equal(walk(tree,'li').length,24);
  assert.ok(walk(tree,'p').some(p=>p.value?.includes('SAT')&&p.value?.includes('MCAT')));
 }
});

