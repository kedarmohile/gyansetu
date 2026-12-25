import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ACTION_PLANS,actionPlanView,renderFirstJob,buildActionChecklist} from './first-job.mjs';
const langs=['en','mr','hi'];
const h=(tag,text,cls)=>({tag,text,cls,children:[],addEventListener(){},append(...nodes){this.children.push(...nodes)}});
const add=(parent,...nodes)=>{parent.append(...nodes.filter(Boolean));return parent};
test('All 222 React view models match the existing markup and the downloadable plan',()=>{
 let count=0;
 for(const profileId of Object.keys(ACTION_PLANS))for(const lang of langs){
  const model=actionPlanView(profileId,lang),legacy=renderFirstJob({profileId,lang,h,add});
  assert.equal(legacy.children[0].text,model.title);
  assert.equal(legacy.children[1].text,model.note);
  assert.deepEqual(legacy.children[2].children.map(({children:[a,b]})=>({label:a.text,text:b.text})),model.steps);
  assert.equal(legacy.children[3].children[0].href,model.sourceUrl);
  assert.equal(legacy.children[3].children[0].text,model.sourceLabel);
  assert.equal(legacy.children[3].children[1].text,model.downloadLabel);
  const text=buildActionChecklist(profileId,lang);
  for(const step of model.steps)assert.ok(text.includes(step.label)&&text.includes(step.text));
  count++;
 }
 assert.equal(count,222);
 assert.equal(actionPlanView('nonexistent','en'),null);
});
