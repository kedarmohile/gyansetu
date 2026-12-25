import assert from 'node:assert/strict';
import {test} from 'node:test';
import {FIRST_JOB,renderFirstJob} from './first-job.mjs';
import {CAREER_PROGRESSION,renderProgression} from './career-progression.mjs';
const langs=['en','mr','hi'];
const h=(tag,text,cls)=>({tag,text,cls,children:[],append(...nodes){this.children.push(...nodes)}});
const add=(parent,...nodes)=>{parent.append(...nodes.filter(Boolean));return parent};
const flatten=node=>[node,...node.children.flatMap(flatten)];
test('ten distinct career records have four multilingual actions and official HTTPS links',()=>{
 assert.equal(Object.keys(FIRST_JOB).length,10);
 const seen=new Set();
 for(const [id,row] of Object.entries(FIRST_JOB)){
  assert.ok(CAREER_PROGRESSION[id],id);
  assert.equal(row.steps.length,4);
  assert.equal(new URL(row.url).protocol,'https:');
  assert.ok(row.source.length>4);
  for(const s of row.steps)for(const lang of langs){assert.ok(s[lang].length>70,id+' '+lang);assert.ok(!seen.has(s[lang]),id+' '+lang);seen.add(s[lang]);}
 }
 assert.equal(seen.size,120);
});
test('render all 30 localized plans; link and all four action texts are preserved',()=>{
 for(const [profileId,row] of Object.entries(FIRST_JOB))for(const lang of langs){
  const box=renderFirstJob({profileId,lang,h,add});
  assert.equal(box.id,'first-job-plan');
  const nodes=flatten(box);
  assert.equal(nodes.filter(n=>n.tag==='article').length,4);
  for(const s of row.steps)assert.ok(nodes.some(n=>n.text===s[lang]),profileId+' '+lang);
  const links=nodes.filter(n=>n.tag==='a');
  assert.equal(links.length,1);assert.equal(links[0].href,row.url);assert.equal(links[0].rel,'noopener noreferrer');
  const progression=renderProgression({profileId,lang,h,add});
  assert.equal(flatten(progression).filter(n=>n.id==='first-job-plan').length,1);
  assert.equal(flatten(progression).filter(n=>n.tag==='article').length,7);
 }
});
test('other paths retain existing progression and pilot remains separate',()=>{
 for(const profileId of Object.keys(CAREER_PROGRESSION).filter(id=>!FIRST_JOB[id])){
  assert.equal(renderFirstJob({profileId,lang:'en',h,add}),null);
  const progression=renderProgression({profileId,lang:'en',h,add});
  assert.equal(flatten(progression).filter(n=>n.tag==='article').length,3);
 }
 assert.equal(renderProgression({profileId:'pilot',lang:'en',h,add}),null);
});
