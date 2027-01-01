import assert from 'node:assert/strict';
import {test} from 'node:test';
import {AUDITS} from './practical-audit.mjs';
import {CAREER_PROGRESSION,renderProgression} from './career-progression.mjs';
import {PILOT_FEES,pilotTotal} from './practical-pilot.mjs';
import {auditView,progressionView,pilotFieldsFor,PILOT_ROWS} from './react-practical.mjs';
const h=(tag,text,cls)=>({tag,text,cls,children:[],addEventListener(){},append(...nodes){this.children.push(...nodes)}});
const add=(parent,...nodes)=>{parent.append(...nodes.filter(Boolean));return parent};
test('74 practical audits preserved across all three languages',()=>{
 assert.equal(Object.keys(AUDITS).length,74);
 for(const [id,row] of Object.entries(AUDITS)) for(const lang of ['en','mr','hi']){
  const v=auditView(id,lang);assert.ok(v.title&&v.note);
  assert.deepEqual(v.items.map(item=>item.parts.join('')),row);
  assert.equal(v.translationNote==='',
   lang==='en');
 }
});
test('73 progression models match the legacy progression title and all three cards in every language',()=>{
 assert.equal(Object.keys(CAREER_PROGRESSION).length,73);
 for(const id of Object.keys(CAREER_PROGRESSION))for(const lang of ['en','mr','hi']){
  const v=progressionView(id,lang),legacy=renderProgression({profileId:id,lang,h,add});
  assert.equal(v.title,legacy.children[0].text);
  const cards=legacy.children.find(n=>n.cls==='progression-grid').children;
  assert.deepEqual(v.items,cards.map(({children:[a,b]})=>({label:a.text,text:b.text})));
 }
});
test('Pilot fee selection populates disclosed amounts only, and variable hour prices remain blank',()=>{
 assert.equal(PILOT_ROWS.length,11);
 assert.equal(pilotTotal(pilotFieldsFor('')),null);
 for(const fee of PILOT_FEES){
  const fields=pilotFieldsFor(fee.id);
  assert.equal(fields.package,String(fee.fee));
  assert.equal(fields.kit,fee.kit===null?'':String(fee.kit));
  assert.equal(fields.monthly,fee.monthly===null?'':String(fee.monthly));
  for(const k of ['months','extraSE','extraME','rateSE','rateME','external','other','contingency'])assert.equal(fields[k],'');
  assert.equal(pilotTotal(fields),null);
 }
});
