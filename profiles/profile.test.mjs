import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {journeys,normalizeProfile,recommendations,savedJourneys,journeyLink,profileStore} from './profile-core.mjs';
import {config} from './config.mjs';
test('all 74 live journeys can be saved',()=>{
 assert.equal(journeys.length,74);assert.equal(new Set(journeys.map(j=>j.id)).size,74);
 for(const j of journeys){assert.equal(savedJourneys({saved_paths:[j.id]})[0].id,j.id);assert.equal(journeyLink(j.id,'hi'),'../journeys/?path='+j.id+'&lang=hi');}
});
test('unknown inputs and extra PII never enter profile payload',()=>{
 assert.deepEqual(normalizeProfile({language:'x',interests:['streams','streams','unexpected'],saved_paths:['science','science','unknown'],name:'child',email:'x'}),{language:'mr',interests:['streams'],saved_paths:['science']});
 assert.equal(normalizeProfile({saved_paths:journeys.map(j=>j.id)}).saved_paths.length,30);
 assert.throws(()=>journeyLink('https://bad.example','en'));
});
test('recommend only selected categories and exclude saved items',()=>{
 const found=recommendations({interests:['farm'],saved_paths:['farming']});
 assert.ok(found.length);assert.ok(found.every(j=>j.group==='farm'&&j.id!=='farming'));
 assert.deepEqual(recommendations({}),[]);
});
test('storage uses verified auth subject, excludes caller UUID and unexpected fields',async()=>{
 let write; const c={auth:{getUser:async()=>({data:{user:{id:'A'}}})},from(table){assert.equal(table,'learner_preferences');return {upsert:async(v)=>{write=v;return {error:null}}}}};
 await profileStore(c).save({user_id:'B',language:'en',saved_paths:['science'],phone:'private'});
 assert.deepEqual(write,{user_id:'A',language:'en',interests:[],saved_paths:['science']});
});
test('unauthenticated store cannot write',async()=>{
 const c={auth:{getUser:async()=>({data:{user:null}})},from(){assert.fail('Database must not be called')}};
 await assert.rejects(profileStore(c).save({}),/Sign in/);
});
test('migration includes all 74 catalog IDs and owner-only policies; activation disabled',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/20261223_learner_preferences.sql',import.meta.url),'utf8');
 for(const j of journeys) assert.ok(sql.includes("'"+j.id+"'"),j.id);
 assert.match(sql,/enable row level security/);
 for(const op of ['select','insert','update','delete']) assert.match(sql,new RegExp('for '+op+' to authenticated'));
 assert.equal(config.enabled,false);
});
