import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EXAM_PACKS, SCHOLARSHIP_ROUTES, examPacksFor, scholarshipRoutesFor, renderExamScholarship} from '../journeys/exam-scholarship.mjs';

const translated = x => ['en','mr','hi'].every(k=>typeof x[k]==='string'&&x[k].trim());
test('all 14 exam pathways have question and official preparation resources',()=>{
  for(const id of ['jee','neet','mhtcet','cuet','upsc','mpsc','ssc','defence','bank','railway','police','iit','iim','net']){
    const packs=examPacksFor(id);
    assert.ok(packs.length,id);
    for(const p of packs){
      assert.ok(translated(p.title));
      assert.ok(p.links.length);
      assert.equal(p.questions.length,3);
      for(const q of p.questions)assert.ok(translated(q.question)&&translated(q.answer),id);
    }
  }
  assert.ok(EXAM_PACKS.jee.links.some(x=>x.kind==='previous'&&x.url.includes('jeeadv.ac.in')));
  assert.ok(EXAM_PACKS.upsc.links.some(x=>x.kind==='previous'&&x.url.includes('upsc.gov.in')));
  assert.ok(EXAM_PACKS.jee.links.some(x=>x.kind==='mock'));
  assert.ok(EXAM_PACKS.board10.links.every(x=>x.kind==='sample'));
});
test('unrelated pathways do not receive exams',()=>{
  for(const id of ['dairy','farming','business','resume','teacher','startup','food','career-change','unknown']) assert.deepEqual(examPacksFor(id),[]);
});
test('every link is HTTPS, with localized copy',()=>{
  for(const p of Object.values(EXAM_PACKS)){
    assert.ok(translated(p.title));
    for(const l of p.links) assert.ok(translated(l.label)&&new URL(l.url).protocol==='https:');
    for(const item of p.questions)assert.ok(translated(item.question)&&translated(item.answer));
  }
  for(const s of SCHOLARSHIP_ROUTES){
    assert.ok(translated(s.name)&&translated(s.eligibility)&&translated(s.steps));
    for(const l of s.refs) assert.ok(translated(l.label)&&new URL(l.url).protocol==='https:');
  }
});
test('scholarship routes are filtered by stage and education',()=>{
  for(const stage of ['junior','diploma','degree','pg','all'])assert.ok(scholarshipRoutesFor(stage,true).length>=3);
  assert.deepEqual(scholarshipRoutesFor('degree',false),[]);
  const all=scholarshipRoutesFor('all',true);
  assert.ok(all.some(x=>x.name.en.includes('Karnataka')));
  assert.ok(all.some(x=>x.name.en.includes('Goa')));
  assert.ok(all.some(x=>x.name.en.includes('Maharashtra')));
});
test('section works in all languages using the current DOM helper contract',()=>{
  const h=(tag,text=null,className=null)=>({tag,text,className,children:[]});
  const add=(parent,...nodes)=>{for(const n of nodes)if(n)parent.children.push(n);return parent};
  const rec=title=>{const body=h('div');return {d:add(h('details'),h('summary',title),body),body}};
  const ext=(text,url)=>({...h('a',text),url});
  for(const lang of ['en','mr','hi']){
    const result=renderExamScholarship({profileId:'jee',stage:'degree',education:true,lang,h,add,ext,rec});
    assert.equal(result.children.length,2);
    const serialized=JSON.stringify(result);
    assert.ok(serialized.includes('jeeadv.ac.in')&&serialized.includes('ssp.postmatric.karnataka.gov.in'));
    assert.ok(!serialized.includes('<script'));
  }
  assert.equal(renderExamScholarship({profileId:'business',stage:'all',education:false,lang:'en',h,add,ext,rec}),null);
});
