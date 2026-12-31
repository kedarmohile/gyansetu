import test from 'node:test';
import assert from 'node:assert/strict';
import {EXAM_PACKS,examPacksFor,renderExamScholarship} from '../journeys/exam-scholarship.mjs';
const officialDomains={
 cms:['cms.upsc.gov.in','www.upsc.gov.in'],
 capf:['cms.upsc.gov.in','www.upsc.gov.in'],
 ese:['www.upsc.gov.in'],
 sscje:['ssc.gov.in'],
 niddat:['www.admissions.nid.edu','admissions.nid.edu'],
 ceed:['www.ceed.iitb.ac.in'],
 icarpg:['www.icar.org.in','exams.nta.nic.in']
};
const keys=Object.keys(officialDomains);
const routes={
 doctor:['neet','cms'],police:['police','capf'],
 engineer:['jee','mhtcet','gate','comedk','ese','sscje'],
 'civil-engineering':['jee','gate','comedk','ese','sscje'],
 'mechanical-engineering':['jee','gate','comedk','ese','sscje'],
 'electronics-engineering':['jee','gate','comedk','ese'],
 'architecture-design':['architecture','uceed','nift','niddat','ceed'],
 'bsc-agri':['mhtcet','icarug','icarpg']
};
const h=(tag,value,cls)=>({tag,value,cls,children:[]});
const add=(parent,...children)=>{parent.children.push(...children);return parent};
const ext=(label,url)=>({...h('a',label),url});
const rec=title=>{const body=h('div');return {d:add(h('details',title),body),body}};
const walk=(node,tag)=>[...(node.tag===tag?[node]:[]),...node.children.flatMap(child=>walk(child,tag))];

test('seven professional packs provide 21 distinct original explained questions and fourteen official sources in three languages',()=>{
 const originalElsewhere=new Set(Object.entries(EXAM_PACKS).filter(([key])=>!keys.includes(key)).flatMap(([,p])=>p.questions.map(q=>q.question.en)));
 const questions=new Set(); let links=0;
 for(const name of keys){
  const p=EXAM_PACKS[name]; assert.ok(p,name);assert.equal(p.questions.length,3);
  assert.ok(p.links.some(l=>l.kind==='official'),name);
  for(const l of p.links){
   const u=new URL(l.url); assert.equal(u.protocol,'https:');assert.ok(officialDomains[name].includes(u.hostname),l.url);links++;
   for(const lang of ['en','mr','hi'])assert.ok(l.label[lang].length>25);
  }
  for(const q of p.questions){
   assert.ok(!questions.has(q.question.en));assert.ok(!originalElsewhere.has(q.question.en));questions.add(q.question.en);
   for(const lang of ['en','mr','hi'])assert.ok(q.question[lang].length>30&&q.answer[lang].length>30);
  }
 }
 assert.equal(questions.size,21);assert.equal(links,14);
 for(const k of ['cms','capf','ese','ceed'])assert.ok(EXAM_PACKS[k].links.some(l=>l.kind==='previous'));
 assert.ok(EXAM_PACKS.niddat.links.some(l=>l.kind==='sample'));
 assert.ok(EXAM_PACKS.sscje.links.every(l=>l.kind==='official'));
 assert.ok(EXAM_PACKS.icarpg.links.every(l=>l.kind==='official'));
});
test('professional exams are scoped to eligible routes and distinguish admissions from graduate recruitment',()=>{
 for(const [route,names] of Object.entries(routes))assert.deepEqual(examPacksFor(route),names.map(k=>EXAM_PACKS[k]),route);
 assert.deepEqual(examPacksFor('science'),['mhtcet','neet'].map(k=>EXAM_PACKS[k]));
 for(const route of ['computer-science','ai-data-science','military','defence','veterinary','after10'])assert.ok(examPacksFor(route).every(p=>!keys.some(k=>p===EXAM_PACKS[k])),route);
 assert.match(EXAM_PACKS.cms.title.en,/not MBBS admission/);
 assert.match(EXAM_PACKS.capf.title.en,/not state police constable/);
 assert.match(EXAM_PACKS.ese.title.en,/not undergraduate admission/);
 assert.match(EXAM_PACKS.sscje.links[1].label.en,/historic syllabus/);
 assert.match(EXAM_PACKS.niddat.links[1].label.en,/not a guarantee/);
 assert.match(EXAM_PACKS.ceed.title.en,/not an admission offer/);
 assert.match(EXAM_PACKS.icarpg.title.en,/separate from undergraduate/);
 assert.match(EXAM_PACKS.cms.questions[0].answer.en,/5.04 L\/min/);
 assert.match(EXAM_PACKS.ese.questions[1].answer.en,/12 days/);
 assert.match(EXAM_PACKS.sscje.questions[0].answer.en,/0.30 m³/);
 assert.match(EXAM_PACKS.icarpg.questions[1].answer.en,/92%/);
});
test('all eight affected routes render every exercise and official resource in English, Marathi and Hindi',()=>{
 for(const [profileId,names] of Object.entries(routes))for(const lang of ['en','mr','hi']){
  const tree=renderExamScholarship({profileId,stage:'degree',education:false,lang,h,add,ext,rec});
  assert.equal(walk(tree,'ol').length,names.length);
  assert.equal(walk(tree,'summary').length,3*names.length);
  const links=walk(tree,'a');
  for(const k of names.filter(k=>keys.includes(k)))for(const l of EXAM_PACKS[k].links)assert.ok(links.some(a=>a.url===l.url),l.url);
 }
});
