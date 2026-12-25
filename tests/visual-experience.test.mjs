import test from 'node:test';
import assert from 'node:assert/strict';
import {connectionModel,fundingModel,percent} from '../assets/visual-experience.mjs';
import {buildTree} from '../knowledge/tree.mjs';
import {PROFILES} from '../knowledge/catalog.mjs';
import {estimate} from '../fee-estimator.mjs';
import contentA from '../journeys/content-a.mjs';
import contentB from '../journeys/content-b.mjs';
import {findById} from '../journeys/journey-core.mjs';
test('222 localized pathway visual models with valid, deduped real catalog links',()=>{
 const tree=buildTree(),profiles=[...PROFILES];
 // Mirror the actual journey assembly for additional engineering records.
 for(const r of [...contentA,...contentB]){
  if(!r.id||profiles.some(p=>p.id===r.id)||findById(tree,r.id))continue;
  const parent=r.parent?findById(tree,r.parent):null;
  const group=tree.find(n=>n.id==='group-'+String(r.group||'careers').replace(/^group-/,''))||tree.find(n=>n.id==='group-careers');
  const target=parent?.node?.children?parent.node:parent?.parents?.at(-1)||group;
  profiles.push({id:r.id,label:r.title});target.children.push({id:'profile-'+r.id,profileId:r.id,label:r.title});
 }
 assert.equal(profiles.length,74);
 let checked=0;
 for(const p of profiles)for(const lang of ['en','mr','hi']){
  const m=connectionModel(tree,p.id,lang);
  assert.equal(m.current,p.label[lang]);
  assert.ok(m.peers.length);
  const all=[...m.linked,...m.peers];
  assert.equal(new Set(all.map(n=>n.id)).size,all.length);
  assert.ok(all.every(n=>n.label&&n.id!==p.id&&new URL(n.href,'https://gyansetuindia.org/journeys/index.html').searchParams.get('lang')===lang));checked++;
 }
 assert.equal(checked,222);
});
test('actual guidance links only; no cross-origin or fabricated path',()=>{
 const m=connectionModel(buildTree(),'pilot','en',[{step:{routes:[
  {url:'./index.html?path=engineer',label:'any'}, {url:'./index.html?path=engineer'},
  {url:'./index.html?path=fake'}, {url:'https://example.org/journeys/index.html?path=doctor'},
  {url:'./index.html?path=pilot'}
 ]}}]);
 assert.deepEqual(m.linked.map(n=>n.id),['engineer']);
 assert.equal(connectionModel(buildTree(),'fake','en'),null);
});
test('funding visuals are exact estimator amounts, with deposit excluded and aid clamped',()=>{
 for(const input of [{},{award:1000,deposit:5000},{award:10000000},{years:1,fee:0,award:0},{years:10,inflation:25,buffer:50}]){
  const r=estimate(input),m=fundingModel(r);
  assert.equal(m.first.net,r.first.net);assert.equal(m.first.aid,r.first.award);
  assert.equal(m.course.net,r.total);assert.equal(m.course.aid,r.years.reduce((sum,y)=>sum+y.award,0));
  assert.equal(m.deposit,r.deposit);assert.equal(m.course.gross,r.gross);
  if(m.course.gross)assert.ok(Math.abs(percent(m.course.aid,m.course.gross)+percent(m.course.net,m.course.gross)-100)<1e-8);
 }
 assert.equal(fundingModel(null),null);assert.equal(fundingModel({first:{gross:10,net:11},years:[],gross:10,total:11,deposit:0}),null);
 assert.equal(percent(2,0),0);assert.equal(percent(-1,3),0);
});
