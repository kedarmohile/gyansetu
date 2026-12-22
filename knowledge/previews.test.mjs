import test from 'node:test';import assert from 'node:assert/strict';
import {GROUPS,PROFILES} from './catalog.mjs';
import {SOURCES} from './sources.mjs';
import {buildPreviewTree,pathForNode,pathwayCount,contentId} from './tree.mjs';
import {roadmapFor} from './roadmaps.mjs';
import {PROJECT_DOCS} from './project-docs.mjs';
const tree=buildPreviewTree();
const walk=nodes=>nodes.flatMap(n=>[n,...walk(n.children||[])]);
test('all original pathways remain in the deep expandable tree',()=>{
 assert.equal(tree.reduce((n,x)=>n+pathwayCount(x),0),PROFILES.length);
 const profiles=walk(tree).filter(n=>n.kind==='profile');assert.equal(profiles.length,PROFILES.length);
 assert.deepEqual(profiles.map(n=>n.profileId).sort(),PROFILES.map(x=>x.id).sort());
 const ids=walk(tree).map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('each pathway has overview, plan, preparation, process, checklist, sources and help',()=>{
 for(const p of PROFILES){
  for(const view of ['overview','plan','step','prepare','process','docs','sources','help']){
   const path=pathForNode(tree,contentId(p.id,view));assert.ok(path.length>=3,p.id+' '+view);assert.equal(path.at(-1).profileId,p.id);
   for(const node of path)for(const l of ['mr','hi','en'])assert.ok(node.label[l]?.trim());
  }
  for(const ref of new Set(p.sources)){assert.ok(SOURCES[ref]);const path=pathForNode(tree,contentId(p.id,'source',ref));assert.ok(path.length>=4,p.id+' '+ref);assert.equal(path.at(-1).sourceId,ref)}
 }
});
test('pilot checklist and official reference are nested five levels deep',()=>{
 assert.deepEqual(pathForNode(tree,contentId('pilot','docs')).map(n=>n.label.en),['Careers & professions','Aviation & maritime','Commercial pilot','Action plan','Documents & checklist']);
 assert.equal(pathForNode(tree,contentId('pilot','source','dgca')).length,5);
});
test('every pathway has meaningful localized preparation, process and document checklist',()=>{
 for(const p of PROFILES)for(const lang of ['mr','hi','en'])for(const [k,v] of Object.entries(roadmapFor(p,lang))){assert.equal(typeof v,'string',p.id+' '+lang+' '+k);assert.ok(v.trim().length>25);}
 assert.match(roadmapFor(PROFILES.find(p=>p.id==='pilot'),'en').prepare,/DGCA/);
 assert.match(roadmapFor(PROFILES.find(p=>p.id==='export'),'en').process,/DGFT/);
});
test('project document is a local text preview and uses the catalog source ID',()=>{
 assert.ok(PROJECT_DOCS.lab.markdown.includes('## Learning format'));
 assert.ok(PROJECT_DOCS.lab.markdown.includes('## Responsible-use checklist'));
 assert.ok(pathForNode(tree,contentId('genai','source','lab')).length>=4);
});
test('future pathways inherit a complete plan without special hand-coded branching',()=>{
 const p={...PROFILES[0],id:'future-preview',group:'careers'};const future=buildPreviewTree(GROUPS,[...PROFILES,p]);
 assert.ok(pathForNode(future,contentId(p.id,'docs')).length>=4);
 assert.ok(roadmapFor(p,'en').prepare);
});

test('Channel 1 has localized sequential admission and scholarship roadmaps',()=>{
 for(const id of ['after10','after12','fyjc-admission','polytechnic','scholarship']){
  const profile=PROFILES.find(p=>p.id===id);assert.ok(profile);
  for(const lang of ['en','mr','hi']){
   const r=roadmapFor(profile,lang);
   assert.match(r.process,lang==='mr'?/१\..*२\..*३\..*४\./:/1\..*2\..*3\..*4\./);
   assert.ok(r.docs.length>55);
  }
 }
 assert.match(roadmapFor(PROFILES.find(p=>p.id==='fyjc-admission'),'en').process,/FYJC/);
 assert.match(roadmapFor(PROFILES.find(p=>p.id==='polytechnic'),'en').process,/CAP/);
 assert.match(roadmapFor(PROFILES.find(p=>p.id==='scholarship'),'en').prepare,/MahaDBT/);
});
