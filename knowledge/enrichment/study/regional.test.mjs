import test from 'node:test';
import assert from 'node:assert/strict';
import {COLLEGES,CUTOFFS,REGIONS,FIELDS,LEVELS,ROUTES,REGIONAL_UI,findColleges,cutoffsFor,regionalPrefill} from './regional.mjs';
import {buildPreviewTree,pathForNode,contentId} from '../../tree.mjs';
test('regional source records are unique, dated, and have explicit unknown fee/hostel fields',()=>{
 assert.equal(COLLEGES.length,17);assert.equal(new Set(COLLEGES.map(c=>c.id)).size,17);
 for(const c of COLLEGES){assert.ok(REGIONS[c.region]);assert.ok(ROUTES[c.route]);assert.ok(c.programs.length);assert.ok(c.evidence.url.startsWith('https://'));assert.ok(c.evidence.cycle);assert.equal(c.evidence.reviewed,'2026-12-21');assert.equal(c.fees,null);assert.equal(c.hostel,null);for(const p of c.programs){assert.ok(FIELDS[p.field]);assert.ok(LEVELS[p.level]);assert.ok(p.name)}}
});
test('Chandgad locality and agriculture filters are independent and deterministic',()=>{
 assert.deepEqual(findColleges({region:'chandgad'}).map(c=>c.id),['madkholkar','kowad','karve']);
 assert.deepEqual(findColleges({region:'all',field:'agriculture',level:'ug'}).map(c=>c.id),['agri-kolhapur','agri-karad','agri-talsande']);
 assert.deepEqual(findColleges({region:'chandgad',field:'agriculture'}),[]);
 assert.ok(findColleges({region:'kolhapur'}).some(c=>c.id==='kowad'));
 assert.ok(findColleges({field:'computing'}).some(c=>c.id==='kowad'));
});
test('postgraduate filter has actual listed PG programs',()=>{assert.deepEqual(findColleges({field:'agriculture',level:'pg'}).map(c=>c.id),['agri-kolhapur'])});
test('Karnataka entries use separate admission authority and no Maharashtra cutoffs',()=>{
 for(const c of findColleges({region:'belagavi'})){assert.equal(c.state,'KA');assert.equal(c.route,'ka-engineering');assert.deepEqual(cutoffsFor(c.id),[])};
});
test('sixteen historical cutoff records have exact course/seat/stage/metric/source metadata',()=>{
 assert.equal(CUTOFFS.length,16);
 const keys=new Set();
 for(const r of CUTOFFS){
  assert.equal(r.year,'2024–25');assert.equal(r.round,'CAP III');assert.equal(r.stage,'I');assert.equal(r.metric,'Merit percentile');
  assert.ok(Number.isInteger(r.rank)&&r.rank>0);assert.ok(r.percentile>=0&&r.percentile<=100);assert.ok(r.evidence.url.includes('#page='));
  const c=COLLEGES.find(c=>c.id===r.college);assert.equal(c.route,'mh-engineering');assert.ok(c.programs.some(p=>p.name===r.program));
  const key=r.choiceCode+'-'+r.seat;assert.ok(!keys.has(key));keys.add(key);
 }
 assert.equal(cutoffsFor('gcek','Computer Science and Engineering').find(c=>c.seat==='GOPENH').percentile,90.2921536);
 assert.equal(cutoffsFor('sgm','Civil Engineering').find(c=>c.seat==='GOPENH').percentile,27.8154230);
 assert.deepEqual(cutoffsFor('agri-karad'),[]);
});
test('marks never remove regional options; interest only prefills editable filters',()=>{
 const a=regionalPrefill({level:'xii',interest:'eng',marks:30});
 assert.deepEqual(a,regionalPrefill({level:'xii',interest:'eng',marks:99}));
 assert.deepEqual(a,{region:'all',field:'engineering',level:'ug'});
 assert.deepEqual(regionalPrefill({level:'grad',interest:'unknown'}),{region:'all',field:'all',level:'all'});
});
test('regional view is only added to the college pathway',()=>{
 const tree=buildPreviewTree();assert.ok(pathForNode(tree,contentId('college','regional')).length);
 assert.equal(pathForNode(tree,contentId('pilot','regional')).length,0);
});
test('all regional controls, warnings, and actions are localized',()=>{
 for(const group of [REGIONS,FIELDS,LEVELS,REGIONAL_UI])for(const v of Object.values(group))for(const l of ['en','mr','hi'])assert.ok(v[l]?.trim());
 for(const r of Object.values(ROUTES))for(const l of ['en','mr','hi'])assert.ok(r.label[l]&&r.action[l]);
});
