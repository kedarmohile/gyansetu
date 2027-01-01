import assert from 'node:assert/strict';
import {test} from 'node:test';
import {FIRST_JOB,ACTION_PLANS,buildActionChecklist,renderFirstJob} from './first-job.mjs';
import {CAREER_PROGRESSION,renderProgression} from './career-progression.mjs';
const langs=['en','mr','hi'];
const h=(tag,text,cls)=>({tag,text,cls,children:[],addEventListener(){},append(...nodes){this.children.push(...nodes)}});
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
test('render all 222 localized plans; link and all four action texts are preserved',()=>{
 for(const [profileId,row] of Object.entries(ACTION_PLANS))for(const lang of langs){
  const box=renderFirstJob({profileId,lang,h,add});
  assert.equal(box.id,'first-job-plan');
  const nodes=flatten(box);
  assert.equal(nodes.filter(n=>n.tag==='article').length,4);
  for(const s of row.steps)assert.ok(nodes.some(n=>n.text===s[lang]),profileId+' '+lang);
  assert.equal(nodes.filter(n=>n.tag==='button').length,1);
  const checklist=buildActionChecklist(profileId,lang);
  assert.equal(checklist.match(/^\[ \]/gm).length,4);
  for(const s of row.steps)assert.ok(checklist.includes(s[lang]),profileId+' '+lang);
  assert.ok(checklist.includes(row.url));
  const links=nodes.filter(n=>n.tag==='a');
  assert.equal(links.length,1);assert.equal(links[0].href,row.url);assert.equal(links[0].rel,'noopener noreferrer');
  const progression=renderProgression({profileId,lang,h,add});
  if(profileId==='pilot')assert.equal(progression,null);
  else {
   assert.equal(flatten(progression).filter(n=>n.id==='first-job-plan').length,1);
   assert.equal(flatten(progression).filter(n=>n.tag==='article').length,7);
  }
 }
});

test('all 74 pathways covered exactly; 296 distinct localized actions per language',()=>{
 const expected=[...Object.keys(CAREER_PROGRESSION),'pilot'].sort();
 assert.equal(expected.length,74);
 assert.deepEqual(Object.keys(ACTION_PLANS).sort(),expected);
 const seen=Object.fromEntries(langs.map(l=>[l,new Set()]));
 for(const [id,row] of Object.entries(ACTION_PLANS)){
  assert.ok(row.source.trim().length>4,id);
  assert.equal(new URL(row.url).protocol,'https:',id);
  assert.ok(['education','career','support','enterprise'].includes(row.kind||'career'),id);
  assert.equal(row.steps.length,4,id);
  for(const step of row.steps){
   assert.deepEqual(Object.keys(step).sort(),['en','hi','mr'],id);
   for(const lang of langs){
    const text=step[lang].trim();
    assert.ok(text.length>65,id+' '+lang);
    assert.ok(!seen[lang].has(text),id+' duplicate '+lang);
    seen[lang].add(text);
    if(lang!=='en')assert.match(text,/[ऀ-ॿ]/u,id+' '+lang);
   }
  }
 }
 for(const lang of langs)assert.equal(seen[lang].size,296,lang);
 assert.equal(renderFirstJob({profileId:'not-a-real-path',lang:'en',h,add}),null);
});
test('education, enterprise and support titles are appropriate, not job guarantees',()=>{
 for(const [id,row] of Object.entries(ACTION_PLANS)){
  const box=renderFirstJob({profileId:id,lang:'en',h,add});
  const title=box.children[0].text;
  if(['education','support','enterprise'].includes(row.kind)) assert.match(title,/Your next 90 days/);
  else assert.match(title,/First-job action plan/);
 }
});
