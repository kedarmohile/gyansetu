import test from 'node:test';import assert from 'node:assert/strict';
import {GROUPS,PROFILES} from './catalog.mjs';import {buildTree,pathForProfile,leafCount} from './tree.mjs';
const tree=buildTree();
function flatten(nodes){return nodes.flatMap(n=>n.kind==='leaf'?[n]:flatten(n.children))}
test('all catalog pathways appear once, with no duplicates or hidden entries',()=>{const leaves=flatten(tree);assert.equal(leaves.length,PROFILES.length);assert.deepEqual(leaves.map(n=>n.profileId).sort(),PROFILES.map(x=>x.id).sort());assert.equal(new Set(leaves.map(x=>x.id)).size,leaves.length)});
test('every catalog leaf has localized breadcrumb and matching category',()=>{for(const p of PROFILES){const path=pathForProfile(tree,p.id);assert.ok(path.length>=2);assert.equal(path[0].id,'group-'+p.group);assert.equal(path.at(-1).profileId,p.id);for(const node of path)for(const lang of ['mr','hi','en'])assert.ok(node.label[lang]?.trim())}});
test('specific popular pathways have distinct branches',()=>{assert.equal(pathForProfile(tree,'merchant-navy')[1].id,'sub-careers-transport');assert.equal(pathForProfile(tree,'military')[1].id,'sub-careers-government-law');assert.equal(pathForProfile(tree,'doctor')[1].id,'sub-careers-health');assert.equal(pathForProfile(tree,'jee')[1].id,'sub-exams-admissions')});
test('new catalog entry remains visible without manually maintained tree mapping',()=>{const fresh={...PROFILES[0],id:'future-profile',group:'careers'};const extended=buildTree(GROUPS,[...PROFILES,fresh]);assert.equal(pathForProfile(extended,fresh.id).length,2);assert.equal(extended.reduce((n,x)=>n+leafCount(x),0),PROFILES.length+1)});
test('invalid profile has no path; branch counts match catalog',()=>{assert.deepEqual(pathForProfile(tree,'not-a-profile'),[]);for(const g of tree)assert.equal(leafCount(g),PROFILES.filter(p=>'group-'+p.group===g.id).length)});
test('major channels have clear subcategories and public recruitment stays separate from academic or admission paths',()=>{
 for(const p of PROFILES)assert.equal(pathForProfile(tree,p.id).length,3,p.id);
 assert.equal(pathForProfile(tree,'professor')[1].id,'sub-careers-academic-research');
 assert.equal(pathForProfile(tree,'collector-professor')[1].id,'sub-careers-career-compare');
 assert.equal(pathForProfile(tree,'mpsc')[1].id,'sub-exams-public-jobs');
 assert.equal(pathForProfile(tree,'neet')[1].id,'sub-exams-admissions');
 assert.equal(pathForProfile(tree,'scholarship')[1].id,'sub-study-scholarship-funding');
});
