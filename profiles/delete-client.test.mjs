import {test} from 'node:test';import assert from 'node:assert/strict';import {requestAccountDeletion as run} from './delete-client.mjs';
const config={enabled:true,accountDeletionEnabled:true,url:'https://eojcvuizhvqlnoksjuur.supabase.co',publishableKey:'sb_publishable_fixture'};
const session={user:{id:'A'},access_token:'abc.def.ghi'};
const user={id:'A',app_metadata:{gyansetu_account_role:'learner-only'}};
const base=()=>({config,subject:'A',confirmed:true,isCurrent:()=>true,client:{auth:{getSession:async()=>({data:{session}}),getUser:async(token)=>{assert.equal(token,session.access_token);return {data:{user}}}}},fetcher:async()=>assert.fail('Unexpected dispatch')});
test('both disabled gates and wrong host prevent any auth or network request',async()=>{
 for(const c of [{...config,enabled:false},{...config,accountDeletionEnabled:false},{...config,url:'https://elsewhere.supabase.co'}]){
  const p=base();p.client.auth.getSession=()=>assert.fail();assert.equal(await run({...p,config:c}),'disabled');
 }
});
test('only explicitly confirmed request can reach server',async()=>assert.equal(await run({...base(),confirmed:false}),'cancelled'));
test('exact verified token, no account ID, no redirect',async()=>{
 const p=base();p.fetcher=async(url,init)=>{assert.equal(url,config.url+'/functions/v1/delete-learner-account');assert.equal(init.headers.authorization,'Bearer '+session.access_token);assert.equal(init.redirect,'error');assert.deepEqual(JSON.parse(init.body),{confirmation:'DELETE_MY_GYANSETU_ACCOUNT'});return Response.json({code:'deleted'})};assert.equal(await run(p),'deleted');
});
test('wrong account at auth, second session or UI fence never dispatches',async()=>{
 const p=base();p.client.auth.getUser=async()=>({data:{user:{...user,id:'B'}}});assert.equal(await run(p),'account_changed');
 const q=base();let i=0;q.client.auth.getSession=async()=>({data:{session:++i===1?session:{...session,access_token:'other.token.value'}}});assert.equal(await run(q),'account_changed');
 const z=base();let j=0;z.isCurrent=()=>++j===1;assert.equal(await run(z),'account_changed');
});
test('user-editable metadata cannot opt into deletion',async()=>{
 const p=base();p.client.auth.getUser=async()=>({data:{user:{id:'A',user_metadata:{gyansetu_account_role:'learner-only'}}}});assert.equal(await run(p),'identity_not_eligible');
});
test('server requires reauth or rejects protected identity; no automatic retries',async()=>{
 for(const code of ['reauthenticate','identity_not_eligible']){const p=base();let calls=0;p.fetcher=async()=>{calls++;return Response.json({code},{status:403})};assert.equal(await run(p),code);assert.equal(calls,1)}
});
test('transport and ambiguous response failures are not treated as deletion',async()=>{
 for(const fetcher of [async()=>{throw Error('network')},async()=>Response.json({code:'deleted'},{status:503}),async()=>Response.json({code:'ok'}),async()=>new Response('not json')])assert.equal(await run({...base(),fetcher}),'not_confirmed');
});
test('release config and HTML keep whole-account deletion hidden by default',async()=>{
 const {config}=await import('./config.mjs');assert.equal(config.enabled,false);assert.equal(config.accountDeletionEnabled,false);
 const {readFileSync}=await import('node:fs');
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 assert.match(html,/id="delete-account" type="button" hidden/);
 const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');
 assert.match(app,/config\.accountDeletionEnabled!==true\|\|!confirm/);
 assert.match(app,/if\(!fence\.current\(ticket\)\)return;/);
});
