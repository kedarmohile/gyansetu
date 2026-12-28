import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_PACKS,examPacksFor,renderExamScholarship } from '../journeys/exam-scholarship.mjs';
const keys=['nursing','nchm','ctet','csirnet','cuetpg','icarug','cseet','jipmat','cmat','nimcet','cma','comedk','nift'];
const routes={nurse:['nursing'],hotel:['nchm'],chef:['nchm'],teacher:['ctet'],college:['cuet','cuetpg','cmat','nimcet'],commerce:['ca','cuet','cseet','cma'],'architecture-design':['architecture','uceed','nift'],engineer:['jee','mhtcet','gate','comedk'],'computer-science':['jee','gate','comedk'],'civil-engineering':['jee','gate','comedk'],'mechanical-engineering':['jee','gate','comedk'],'electronics-engineering':['jee','gate','comedk'],'ai-data-science':['jee','gate','comedk'],iim:['iim','jipmat'],professor:['net','csirnet'],'bsc-agri':['mhtcet','icarug'],phd:['net','gate','jam','csirnet'],scientist:['cuet','jam','gate','csirnet']};
test('all thirteen added exam packs contain 39 unique explained questions and HTTPS official links',()=>{
 const questions=new Set();let count=0;
 for(const id of keys){
  const p=EXAM_PACKS[id];assert.ok(p,id);assert.equal(p.questions.length,3);assert.ok(p.links.length);
  for(const l of p.links){assert.equal(new URL(l.url).protocol,'https:');count++}
  for(const q of p.questions){assert.ok(!questions.has(q.question.en));questions.add(q.question.en);
   for(const lang of ['en','mr','hi'])assert.ok(q.question[lang]?.length>10&&q.answer[lang]?.length>10);
  }
 }
 assert.equal(questions.size,39);assert.equal(count,20);
});
test('paths preserve old relevant packs, add only relevant new ones, and do not imply unrelated exams',()=>{
 for(const [route,expected] of Object.entries(routes))assert.deepEqual(examPacksFor(route),expected.map(k=>EXAM_PACKS[k]),route);
 assert.deepEqual(examPacksFor('doctor'),[EXAM_PACKS.neet]);
 assert.deepEqual(examPacksFor('farming'),[]);
 assert.ok(!examPacksFor('iim').includes(EXAM_PACKS.cmat));
});
test('new paths render each localized exam source and question, with conditional selection guidance',()=>{
 const h=(tag,value,cls)=>({tag,value,cls,children:[]});
 const add=(parent,...children)=>{parent.children.push(...children);return parent};
 const ext=(label,url)=>({...h('a',label),url});
 const rec=title=>{const body=h('div');return {d:add(h('details',title),body),body}};
 const walk=(node,tag)=>[...(node.tag===tag?[node]:[]),...node.children.flatMap(child=>walk(child,tag))];
 for(const [profileId,expected] of Object.entries(routes))for(const lang of ['en','mr','hi']){
 const tree=renderExamScholarship({profileId,stage:'degree',education:false,lang,h,add,ext,rec});
 assert.ok(tree);assert.equal(walk(tree,'ol').length,expected.length);
 assert.equal(walk(tree,'summary').length,3*expected.length);
 }
});
