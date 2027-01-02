import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {journeys,normalizeProfile,recommendations,savedJourneys,journeyLink,profileStore,sessionFence,adultConsentFence} from './profile-core.mjs';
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

test('preferences round-trip, update and remove remain scoped to the signed-in account',async()=>{
 const rows=new Map(); let subject='A';
 const c={auth:{getUser:async()=>({data:{user:{id:subject}}})},from(table){
  assert.equal(table,'learner_preferences');
  return {
   select(fields){assert.equal(fields,'language,interests,saved_paths');return {eq(field,id){assert.equal(field,'user_id');assert.equal(id,subject);return {maybeSingle:async()=>({data:rows.get(id)||null,error:null})}}}},
   async upsert(value,options){assert.equal(value.user_id,subject);assert.equal(options.onConflict,'user_id');rows.set(subject,structuredClone(value));return {error:null}},
   delete(){return {async eq(field,id){assert.equal(field,'user_id');assert.equal(id,subject);rows.delete(id);return {error:null}}}}
  };
 }};
 const store=profileStore(c);
 await store.save({language:'en',interests:['streams'],saved_paths:['science']});
 assert.deepEqual(await store.load(),{language:'en',interests:['streams'],saved_paths:['science']});
 subject='B';
 assert.deepEqual(await store.load(),normalizeProfile());
 await store.save({language:'hi',saved_paths:['arts']});
 subject='A';
 await store.save({language:'mr',saved_paths:['commerce']});
 assert.deepEqual((await store.load()).saved_paths,['commerce']);
 await store.remove();
 assert.deepEqual(await store.load(),normalizeProfile());
 subject='B';
 assert.deepEqual((await store.load()).saved_paths,['arts']);
});
test('failed account verification prevents load and deletion',async()=>{
 const c={auth:{getUser:async()=>({data:null,error:new Error('expired session')})},from(){assert.fail('Database must not be called')}};
 await assert.rejects(profileStore(c).load(),/Sign in/);
 await assert.rejects(profileStore(c).remove(),/Sign in/);
});
test('failed service save does not report success',async()=>{
 const c={auth:{getUser:async()=>({data:{user:{id:'A'}}})},from(){return {upsert:async()=>({error:new Error('unavailable')})}}};
 await assert.rejects(profileStore(c).save({language:'en'}),/Profile service unavailable/);
});

test('expected account prevents a stale UI action from writing a different account',async()=>{
 const c={auth:{getUser:async()=>({data:{user:{id:'B'}}})},from(){assert.fail('Must not query under switched account')}};
 const store=profileStore(c);
 await assert.rejects(store.load('A'),/Account changed/);
 await assert.rejects(store.save({saved_paths:['science']},'A'),/Account changed/);
 await assert.rejects(store.remove('A'),/Account changed/);
});
test('late responses after logout or account switch cannot update current UI',()=>{
 const f=sessionFence(), a=f.start('A');assert.ok(f.current(a));
 f.clear();assert.equal(f.current(a),false);assert.equal(f.subject(),null);
 const b=f.start('B');assert.ok(f.current(b));assert.equal(f.current(a),false);
 const a2=f.start('A');assert.ok(f.current(a2));assert.equal(f.current(a),false);assert.equal(f.current(b),false);
});
test('profile shell remains unavailable until explicit feature activation',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');
 assert.match(html,/name="robots" content="noindex"/);
 assert.match(html,/id="editor" hidden/);
 assert.match(app,/flowType:'pkce',storage:sessionStorage/);
 assert.match(app,/onAuthStateChange/);
 assert.match(app,/select_account/);
 assert.match(app,/pagehide/);
 assert.equal(config.enabled,false);
});


test('adult consent is per-session and cannot be replayed across accounts or re-login',()=>{
 const f=sessionFence(),g=adultConsentFence(),a=f.start('A');
 assert.equal(g.permits(a),false);
 assert.equal(g.confirm(a,false),false);
 assert.equal(g.confirm(a,true),true);assert.equal(g.permits(a),true);
 const b=f.start('B');assert.equal(g.permits(b),false);
 const a2=f.start('A');assert.equal(g.permits(a2),false);
 g.clear();assert.equal(g.permits(a),false);
 assert.equal(g.confirm({subject:null,generation:1},true),false);
});
test('OAuth callback itself never loads private preferences; session consent comes first',()=>{
 const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const reconciliation=app.slice(app.indexOf('async function reconcile'),app.indexOf('async function openProfile'));
 assert.doesNotMatch(reconciliation,/store\.load/);assert.match(reconciliation,/confirm-adult/);
 assert.match(app,/adultGate\.confirm\(ticket,el\('adult-session'\)\.checked\)/);
 assert.match(app,/adultGate\.clear\(\)/);
 assert.match(html,/id="confirm-adult" hidden/);
 assert.equal(config.enabled,false);
});

test('new preference record respects selected language without modifying existing saved language',async()=>{
 let row=null;
 const c={auth:{getUser:async()=>({data:{user:{id:'A'}}})},from(){return {select(){return {eq(){return {maybeSingle:async()=>({data:row,error:null})}}}}}}};
 const store=profileStore(c);
 assert.equal((await store.load('A','en')).language,'en');
 assert.equal((await store.load('A','hi')).language,'hi');
 row={language:'mr',interests:[],saved_paths:[]};
 assert.equal((await store.load('A','en')).language,'mr');
});
test('profile initialization does not announce an outage while loading the SDK',()=>{
 const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');
 assert.match(app,/authReadiness='initializing';el\('status'\).textContent=initializingMessage\[lang\]/);
 assert.match(app,/authReadiness='ready';el\('status'\).textContent=''/);
 assert.match(app,/catch\{client=undefined;store=undefined;authReadiness='disabled'/);
 assert.match(app,/if\(id!=='status'\)/);
});

test('only server-side own verified grant permits learner access; missing grant fails closed',async()=>{
 let grant=null, subject='A';
 const c={auth:{getUser:async()=>({data:{user:{id:subject,user_metadata:{verified:true}}}})},from(table){
  assert.equal(table,'learner_adult_access');
  return {select(fields){assert.equal(fields,'user_id');return {eq(key,id){assert.equal(key,'user_id');assert.equal(id,subject);return {maybeSingle:async()=>({data:grant,error:null})}}}}};
 }};
 const store=profileStore(c);
 assert.equal(await store.eligible('A'),false);
 grant={user_id:'B'};assert.equal(await store.eligible('A'),false);
 grant={user_id:'A'};assert.equal(await store.eligible('A'),true);
 subject='B';await assert.rejects(store.eligible('A'),/Account changed/);
});
test('staged restrictive database access and browser access precede preference read',()=>{
 const sql=readFileSync(new URL('../supabase/guards/verified-adult-access.sql',import.meta.url),'utf8');
 const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');
 assert.match(sql,/revoke all on public.learner_adult_access from public, anon, authenticated/);
 assert.match(sql,/grant select on public.learner_adult_access to authenticated/);
 assert.match(sql,/expires_at > now\(\) and revoked_at is null/);
 assert.equal((sql.match(/as restrictive/g)||[]).length,3);
 assert.ok(app.indexOf('store.eligible(ticket.subject)')<app.indexOf('store.load(ticket.subject'));
 assert.equal(config.requireVerifiedAdult,true);assert.equal(config.enabled,false);
});
