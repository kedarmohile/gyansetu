import test from 'node:test';
import assert from 'node:assert/strict';
import {STUDY_IDS, UI, EVIDENCE, STUDY_CARDS, nextQuestion, priorQuestion, setAnswer, clearAnswerFrom, studyResults} from './navigator.mjs';
import {buildPreviewTree,pathForNode,contentId} from '../../tree.mjs';
const answer=(id,values)=>{
 let a={};for(const value of values){const q=nextQuestion(id,a);assert.ok(q,'expected another question');const next=setAnswer(id,a,q.id,value);assert.ok(next,'valid choice '+q.id+': '+value);a=next}
 assert.equal(nextQuestion(id,a),null);return a
};
const paths=(id,values)=>studyResults(id,answer(id,values)).cards.map(c=>c.id);
test('four study pathways have their own guided node',()=>{
 const t=buildPreviewTree();for(const id of STUDY_IDS)assert.ok(pathForNode(t,contentId(id,'study')).length>=3);
 assert.equal(pathForNode(t,contentId('pilot','study')).length,0);
});
test('the first question is always explicit; incomplete input cannot be treated as a result',()=>{
 for(const id of STUDY_IDS){assert.ok(nextQuestion(id));assert.equal(studyResults(id),null)}
});
test('percent validation, zero not treated as missing, skip and invalid values',()=>{
 let a=setAnswer('college',{},'level','x');
 for(const bad of [-1,101,NaN,Infinity,'55','abc','',null])assert.equal(setAnswer('college',a,'marks',bad),null);
 assert.equal(setAnswer('college',a,'marks',0).marks,0);assert.equal(setAnswer('college',a,'marks','skip').marks,null);
 assert.equal(setAnswer('college',a,'interest','any'),null);
});
test('changing an earlier answer removes downstream information',()=>{
 const a=answer('college',['xii','pcm',78,'eng']);
 const b=clearAnswerFrom('college',a,'stream');assert.deepEqual(b,{level:'xii'});assert.equal(nextQuestion('college',b).id,'stream');
 assert.equal(priorQuestion('college',a),'interest');
});
for(const entry of [
 ['college',['x',34.9,'eng'],['school','iti','diploma']],
 ['college',['x',35,'eng'],['diploma','iti','streams']],
 ['college',['x',0,'any'],['school','iti','diploma']],
 ['college',['x','skip','practical'],['diploma','iti','streams']],
 ['college',['xii','pcm',82,'eng'],['engineering','iit','local']],
 ['college',['xii','pcm',65,'eng'],['engineering','local','diploma']],
 ['college',['xii','pcm',42,'eng'],['engineering','local','iti']],
 ['college',['xii','pcb',43,'agri'],['agri','local','iti']],
 ['college',['xii','pcmb',55,'agri'],['agri','local','iti']],
 ['college',['xii','commerce',65,'biz'],['commerce','local','iti']],
 ['college',['xii','arts',70,'arts'],['humanities','local','iti']],
 ['college',['xii','pcb','skip','health'],['health','local','agri']],
 ['college',['xii','other',55,'eng'],['local','diploma','engineering']],
 ['college',['school','any'],['school','streams','iti']],
 ['college',['grad',52,'eng'],['pg','local','iti']],
 ['scholarship',['xii','india',82,'merit'],['merit','nsp','fee']],
 ['scholarship',['xii','india',55,'fees'],['nsp','fee','merit']],
 ['scholarship',['x','india',40,'all'],['nsp','fee','pmv']],
 ['scholarship',['grad','abroad','skip','all'],['funded','wms','cost']],
 ['scholarship',['school','unsure','all'],['nsp','fee','funded']],
 ['abroad',['xii',60,'uk','no'],['prep','uk','funded']],
 ['abroad',['grad',75,'us','yes'],['funded','cost','wms']],
 ['abroad',['grad','skip','de','no'],['prep','de','funded']],
 ['abroad',['school','other','unsure'],['prep','funded','cost']],
 ['funding',['india','yes','unsecured'],['fee','pmv','cost']],
 ['funding',['abroad','yes','secured'],['cost','funded','wms']],
 ['funding',['abroad','no','unsecured'],['cost','funded','wms']],
 ['funding',['unsure','unsure','both'],['cost','fee','funded']]
]){
 const [id,values,expected]=entry;test(id+' '+values.join('/'),()=>assert.deepEqual(paths(id,values).slice(0,3),expected));
}
test('secured vs unsecured interests reorder verified-product information, not eligibility',()=>{
 const sec=paths('funding',['abroad','yes','secured']),unsec=paths('funding',['abroad','yes','unsecured']);
 assert.ok(sec.indexOf('bob')<sec.indexOf('sbi'));
 assert.ok(unsec.indexOf('sbi')<unsec.indexOf('bob'));
 assert.equal(paths('funding',['india','yes','both']).includes('wms'),false);
 assert.deepEqual([...sec].sort(),[...unsec].sort());
});
test('marks are not percentile, cutoffs, or a scholarship gate',()=>{
 assert.match(STUDY_CARDS.merit.detail.en,/80th percentile is not 80% marks/);
 for(const v of [0,35,45,65,75,100,'skip'])assert.ok(paths('scholarship',['xii','india',v,'merit']).includes('merit'));
 assert.match(STUDY_CARDS.iit.detail.en,/2026/);assert.match(STUDY_CARDS.engineering.detail.en,/specified subjects/);
});
test('a lower percentage retains a preferred course and gives realistic alternatives',()=>{
 const a=answer('college',['xii','pcb',39,'agri']);const r=studyResults('college',a);
 assert.ok(r.notes.length);assert.ok(r.cards.some(c=>c.id==='agri'));assert.ok(r.cards.some(c=>c.id==='local'));
});
for(const [id,card] of Object.entries(STUDY_CARDS)){
 test('source-linked, useful, three-language card: '+id,()=>{
  for(const l of ['en','mr','hi'])for(const key of ['title','detail','action'])assert.ok(card[key][l]?.trim().length>12,id+' '+key+' '+l);
  assert.ok(card.sources.length>0);for(const key of card.sources){const e=EVIDENCE[key];assert.ok(e,key);assert.equal(new URL(e.url).protocol,'https:');assert.equal(e.checked,'2026-12-21');assert.ok(e.cycle)}
 });
}
for(const locale of ['en','mr','hi'])test('all question prompts have localized text: '+locale,()=>{
  for(const id of STUDY_IDS){
   const walk=(a)=>{const q=nextQuestion(id,a);if(!q){const r=studyResults(id,a);assert.ok(r.cards.length);return;}
    assert.ok(q.label[locale]);if(q.kind==='number'){walk(setAnswer(id,a,q.id,0));walk(setAnswer(id,a,q.id,'skip'));return;}
    for(const option of q.options){assert.ok(option.label[locale]);walk(setAnswer(id,a,q.id,option.id));}
   };walk({});
  }
  for(const value of Object.values(UI))assert.ok(value[locale]?.trim());
});
