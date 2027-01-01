import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_PACKS,examPacksFor,renderExamScholarship } from '../journeys/exam-scholarship.mjs';
const keys=['nursing','nchm','ctet','csirnet','cuetpg','icarug','cseet','jipmat','cmat','nimcet','cma','comedk','nift'];
const routes={nurse:['nursing'],hotel:['nchm','ugat'],chef:['nchm'],teacher:['ctet'],college:['cuet','cuetpg','cmat','nimcet','mat','xat','ugat'],commerce:['ca','cuet','cseet','cma','ugat'],'architecture-design':['architecture','uceed','nift','niddat','ceed'],engineer:['jee','mhtcet','gate','comedk','ese','sscje'],'computer-science':['jee','gate','comedk'],'civil-engineering':['jee','gate','comedk','ese','sscje'],'mechanical-engineering':['jee','gate','comedk','ese','sscje'],'electronics-engineering':['jee','gate','comedk','ese'],'ai-data-science':['jee','gate','comedk'],iim:['iim','jipmat'],professor:['net','csirnet'],'bsc-agri':['mhtcet','icarug','icarpg'],phd:['net','gate','jam','csirnet'],scientist:['cuet','jam','gate','csirnet']};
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
 assert.deepEqual(examPacksFor('doctor'),[EXAM_PACKS.neet,EXAM_PACKS.cms]);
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


test('open school, trade, digital qualification and graduate aptitude practice use distinct published resources',()=>{
 const mapping={adult:['nios'],after10:['board10','nios'],after12:['board12','nios'],iti:['ctsFitter'],machinery:['ctsFitter'],digital:['nielit'],military:['defence','afcat'],defence:['defence','afcat']};
 const names=['nios','ctsFitter','nielit','afcat'],qs=new Set();
 const domains=new Set(['rckochi.nios.ac.in','rckolkata.nios.ac.in','bharatskills.gov.in','lms.nielit.gov.in','www.nielit.gov.in','www.careerairforce.gov.in']);
 for(const name of names){
  const a=EXAM_PACKS[name];
  assert.equal(a.questions.length,3,name);
  assert.ok(a.links.some(l=>['previous','sample'].includes(l.kind)),name);
  for(const l of a.links){
   const url=new URL(l.url);assert.equal(url.protocol,'https:');assert.ok(domains.has(url.hostname));
   for(const lang of ['en','mr','hi'])assert.ok(l.label[lang].length>20);
  }
  for(const q of a.questions){
   assert.ok(!qs.has(q.question.en));qs.add(q.question.en);
   for(const lang of ['en','mr','hi'])assert.ok(q.question[lang].length>30&&q.answer[lang].length>30);
  }
 }
 assert.equal(qs.size,12);
 for(const [route,keys] of Object.entries(mapping))assert.deepEqual(examPacksFor(route),keys.map(k=>EXAM_PACKS[k]),route);
 assert.match(EXAM_PACKS.nios.links[0].label.en,/2012–2015.*current subject code/);
 assert.match(EXAM_PACKS.ctsFitter.links[0].label.en,/earlier NSQF Level 5.*current trade level/);
 assert.match(EXAM_PACKS.nielit.links[1].label.en,/not CCC/);
 assert.match(EXAM_PACKS.afcat.links[0].label.en,/current pattern/);
 assert.ok(EXAM_PACKS.ctsFitter.questions[0].answer.en.includes('24.95–25.05'));
 assert.ok(EXAM_PACKS.nielit.questions[0].answer.en.includes('₹225'));
 assert.ok(EXAM_PACKS.afcat.questions[0].answer.en.includes('₹3,600'));
 assert.ok(EXAM_PACKS.board10.links.some(l=>l.url.startsWith('https://www.maa.ac.in/')&&l.label.en.includes('March 2023')));
 assert.ok(EXAM_PACKS.board12.links.some(l=>l.url.startsWith('https://www.gbshse.in/')&&l.label.en.includes('2027 model')));
});


test('six admission exam packs contain distinct localized exercises, official source scope and honest archive labels',()=>{
 const names=['ailet','xat','mat','ugat','act','pte'];
 const officialDomains={
  ailet:['nationallawuniversitydelhi.in'],
  xat:['xatonline.in','www.xatonline.in'],
  mat:['www.aima.in','apps.aima.in'],
  ugat:['www.aima.in','apps.aima.in'],
  act:['global.act.org','www.act.org'],
  pte:['www.pearsonpte.com']
 };
 const questions=new Set();
 for(const name of names){
  const entry=EXAM_PACKS[name];
  assert.ok(entry,name);
  assert.equal(entry.questions.length,3,name);
  assert.ok(entry.links.some(l=>l.kind==='official'),name);
  assert.ok(entry.links.some(l=>['sample','previous'].includes(l.kind)),name);
  for(const l of entry.links){
   const url=new URL(l.url);
   assert.equal(url.protocol,'https:');
   assert.ok(officialDomains[name].includes(url.hostname),l.url);
   for(const lang of ['en','mr','hi'])assert.ok(l.label[lang].length>20);
  }
  for(const q of entry.questions){
   assert.ok(!questions.has(q.question.en),name);questions.add(q.question.en);
   for(const lang of ['en','mr','hi'])assert.ok(q.question[lang].length>30&&q.answer[lang].length>30);
  }
 }
 assert.equal(questions.size,18);
 assert.match(EXAM_PACKS.ailet.links[0].label.en,/completed cycle/);
 assert.match(EXAM_PACKS.ailet.links[1].label.en,/final answer keys/);
 assert.match(EXAM_PACKS.xat.links[1].label.en,/historic patterns/);
 assert.match(EXAM_PACKS.mat.links[1].label.en,/not current/);
 assert.match(EXAM_PACKS.ugat.links[1].label.en,/not the next-cycle syllabus/);
 assert.match(EXAM_PACKS.pte.links[3].label.en,/some features paid/);
 assert.match(EXAM_PACKS.xat.questions[1].answer.en,/8%/);
 assert.match(EXAM_PACKS.mat.questions[1].answer.en,/96 cm²/);
 assert.match(EXAM_PACKS.ugat.questions[0].answer.en,/₹6,600/);
 assert.match(EXAM_PACKS.act.questions[0].answer.en,/15/);
 assert.match(EXAM_PACKS.pte.questions[1].answer.en,/B, C, A/);
 assert.deepEqual(examPacksFor('law'),['law','ailet'].map(k=>EXAM_PACKS[k]));
 assert.deepEqual(examPacksFor('hotel'),['nchm','ugat'].map(k=>EXAM_PACKS[k]));
 assert.deepEqual(examPacksFor('chef'),[EXAM_PACKS.nchm]);
 assert.deepEqual(examPacksFor('college'),['cuet','cuetpg','cmat','nimcet','mat','xat','ugat'].map(k=>EXAM_PACKS[k]));
 assert.deepEqual(examPacksFor('commerce'),['ca','cuet','cseet','cma','ugat'].map(k=>EXAM_PACKS[k]));
 assert.deepEqual(examPacksFor('iim'),[EXAM_PACKS.iim,EXAM_PACKS.jipmat]);
 const originalElsewhere=new Set(Object.entries(EXAM_PACKS).filter(([key])=>!names.includes(key)).flatMap(([,p])=>p.questions.map(q=>q.question.en)));
 for(const question of questions)assert.ok(!originalElsewhere.has(question),question);
});

test('law route renders official AILET books and original answers without claiming exam language matches interface',()=>{
 const h=(tag,value,cls)=>({tag,value,cls,children:[]});
 const add=(parent,...children)=>{parent.children.push(...children);return parent};
 const ext=(label,url)=>({...h('a',label),url});
 const rec=title=>{const body=h('div');return {d:add(h('details',title),body),body}};
 const walk=(node,tag)=>[...(node.tag===tag?[node]:[]),...node.children.flatMap(child=>walk(child,tag))];
 for(const lang of ['en','mr','hi']){
  const tree=renderExamScholarship({profileId:'law',stage:'degree',education:false,lang,h,add,ext,rec});
  assert.equal(walk(tree,'ol').length,2);
  assert.equal(walk(tree,'summary').length,6);
  assert.ok(walk(tree,'a').some(a=>a.url==='https://nationallawuniversitydelhi.in/ballb/answer-key.html'));
 }
});
