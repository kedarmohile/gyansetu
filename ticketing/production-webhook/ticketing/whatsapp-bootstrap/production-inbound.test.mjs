import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {productionConfig,runProductionDelivery} from './production-inbound.mjs';
import {FORM_URL} from './routing.mjs';
const now=1797909000000,sender='12025550123',other='12025550124';
const config={productionEnabled:true,phoneNumberId:'10000001',wabaId:'10000002',accessToken:'test-fixture',apiVersion:'v27.0'};
const env={GS_WHATSAPP_PRODUCTION_INBOUND:'1',GS_PROD_PHONE_NUMBER_ID:config.phoneNumberId,GS_PROD_WABA_ID:config.wabaId,GS_PROD_META_ACCESS_TOKEN:'fixture',GS_PROD_LEDGER_URL:'https://script.google.com/macros/s/synthetic/exec',GS_PROD_LEDGER_HMAC:'a'.repeat(64),GYANSETU_SHEETS_CONFIG:'fixture'};
const registry=[{id:'GS-SYNTHETIC',phone:sender,status:'resolved'}];
function msg(id,body,from=sender,time=now,type='text'){return {id,from,timestamp:String(time/1000),type,text:{body}}}
function event(messages=[],{waba=config.wabaId,phone=config.phoneNumberId,statuses=[]}={}){return {object:'whatsapp_business_account',entry:[{id:waba,changes:[{field:'messages',value:{metadata:{phone_number_id:phone},messages,statuses}}]}]}}
function fixture(){
 const rows=[],sent=[],script=vm.createContext({});
 vm.runInContext(readFileSync(new URL('./GyanSetuWhatsAppLedger.gs',import.meta.url),'utf8'),script);
 const apply=vm.runInContext('gsLedgerApply_',script);
 const sheet={appendRow:r=>rows.push(Array.from(r,String)),getRange:(r,c)=>({setValues:v=>rows[r-2].splice(c-1,v[0].length,...Array.from(v[0],String))})};
 const ledger=async req=>{const response=apply(sheet,rows.slice(),req,now);assert.equal(response.ok,true);return response};
 const run=(authenticatedEvent,overrides={})=>runProductionDelivery({authenticatedEvent,config,ledger,getRegistry:async()=>registry,now,fetchImpl:async(url,opts)=>{
  assert.equal(url,'https://graph.facebook.com/v27.0/10000001/messages');
  assert.equal(opts.method,'POST');
  const p=JSON.parse(opts.body);
  assert.equal(p.type,'text');sent.push(p);
  return Response.json({messages:[{id:'wamid.TEST'+sent.length}]});
 },...overrides});
 return {rows,sent,run,ledger};
}
test('production disabled by default, isolated identifiers and secrets required',()=>{
 assert.equal(productionConfig({}),null);
 assert.ok(productionConfig(env).productionEnabled);
 for(const props of [{META_WEBHOOK_TEST_MODE:'1'},{GS_WHATSAPP_TEST_DELIVERY:'1'},{GS_TEST_PHONE_NUMBER_ID:config.phoneNumberId},{GS_TEST_WABA_ID:config.wabaId},{GS_LEDGER_URL:env.GS_PROD_LEDGER_URL},{GS_LEDGER_HMAC:env.GS_PROD_LEDGER_HMAC},{GS_PROD_LEDGER_HMAC:''},{GS_PROD_META_ACCESS_TOKEN:''},{META_WHATSAPP_ACCESS_TOKEN:env.GS_PROD_META_ACCESS_TOKEN}]){
  assert.throws(()=>productionConfig({...env,...props}));
 }
});
test('exact greetings choose reply language for one turn; explicit selection changes stored preference',async()=>{
 const f=fixture();
 await f.run(event([msg('hello','hi',other)]));assert.match(f.sent[0].text.body,/Hello!/);
 await f.run(event([msg('choose','२',other)]));assert.match(f.sent[1].text.body,/हिंदी चुनी गई/);assert.ok(!f.sent[1].text.body.includes(FORM_URL));
 await f.run(event([msg('later','hi',other)]));assert.match(f.sent[2].text.body,/Hello!/);assert.equal((await f.ledger({action:'getLanguage',sender:other})).language,'hi');
 assert.ok(f.sent.every(p=>p.to===other));
});
test('registered contact gets public guidance, never private ticket information',async()=>{
 const f=fixture();
 await f.run(event([msg('hello','hello'),msg('english','3'),msg('query','BSc agriculture'),msg('state','status')]));
 assert.match(f.sent[2].text.body,/path=bsc-agri&lang=en/);
 assert.match(f.sent[3].text.body,/Verify your identity/);
 assert.doesNotMatch(JSON.stringify(f.sent),/GS-SYNTHETIC|Resolved\./);
});
test('wrong account or number, expired events, and disabled mode cannot send or persist',async()=>{
 const f=fixture();
 await f.run(event([msg('wrong','hi')],{phone:'99999999'}));await f.run(event([msg('wrong','hi')],{waba:'99999999'}));
 await f.run(event([msg('expired','hi',sender,now-86400000),msg('future','hi',sender,now+1000)]));
 await f.run(event([msg('disabled','hi')]),{config:{...config,productionEnabled:false}});
 assert.equal(f.sent.length,0);assert.equal(f.rows.length,0);
});
test('duplicate and opt-out persist; actual delivery reconciles only a matching provider ID',async()=>{
 const f=fixture();
 await f.run(event([msg('same','hi')]));await f.run(event([msg('same','hi')]));assert.equal(f.sent.length,1);
 await f.run(event([],{statuses:[{id:'wamid.TEST1',status:'delivered'}]}));assert.equal(f.rows[0][4],'DELIVERED');
 await f.run(event([msg('stop','STOP'),msg('after','hi')]));assert.equal(f.sent.length,1);assert.equal(f.rows.at(-1)[4],'SUPPRESSED');
});
test('claim mismatched sender or body is rejected before network',async()=>{
 for(const injection of [{sender:other},{body:'Unexpected reply'}]){
  const f=fixture();
  await f.run(event([msg('m','hi')]),{ledger:async req=>{const r=await f.ledger(req);return req.action==='claim'?{...r,...injection}:r}});
  assert.equal(f.sent.length,0);assert.equal(f.rows[0][4],'FAILED');
 }
});
test('ambiguous send is reconciled, never automatically sent again',async()=>{
 const f=fixture();let calls=0;const e=event([msg('m','hi')]);
 await f.run(e,{fetchImpl:async()=>{calls++;throw Error('synthetic timeout')}});await f.run(e,{fetchImpl:async()=>{calls++;throw Error('synthetic timeout')}});
 assert.equal(calls,1);assert.equal(f.rows[0][4],'RECONCILE');
});
test('unsupported media gets truthful guidance without audio download or transcription',async()=>{
 const f=fixture();await f.run(event([msg('choose','3'),msg('voice','',sender,now,'audio')]));
 assert.match(f.sent[1].text.body,/transcription is not enabled/);
});


test('public guidance works for unregistered users and during registry outage',async()=>{
 const f=fixture();
 await f.run(event([msg('choose','3',other),msg('greeting','Good morning!',other),msg('agri','BSc agriculture',other)]),{getRegistry:async()=>{throw Error('synthetic outage')}});
 assert.match(f.sent[0].text.body,/English selected/);
 assert.ok(!f.sent[1].text.body.includes(FORM_URL));
 assert.match(f.sent[2].text.body,/path=bsc-agri&lang=en/);
 assert.ok(f.sent.every(p=>p.to===other));
});
test('unknown greeting never invents a career category and language change stays explicit',async()=>{
 const f=fixture();
 await f.run(event([msg('first','Namaskar',other),msg('mr','1',other),msg('unknown','Good evening!',other),msg('change','LANGUAGE',other),msg('en','3',other)]));
 assert.match(f.sent[0].text.body,/नमस्कार!/);
 assert.match(f.sent[2].text.body,/Hello!/);
 assert.match(f.sent[3].text.body,/3 — English/);
 assert.match(f.sent[4].text.body,/English selected/);
});

test('short multilingual answers direct to the actual relevant public route, not intake',async()=>{
 const f=fixture();
 await f.run(event([msg('hi','Hi'),msg('nm','नमस्कार'),msg('nt','नमस्ते'),msg('en','3'),msg('pilot','Pilot training fees'),msg('school','Find school near me'),msg('college','College near me'),msg('intl','IELTS'),msg('unknown','What is the color of my wall?')]));
 assert.match(f.sent[0].text.body,/Hello/);assert.match(f.sent[1].text.body,/नमस्कार/);assert.match(f.sent[2].text.body,/नमस्ते/);
 for(const [i,expected] of [[4,'journeys/index.html?path=pilot&lang=en'],[5,'institutions/directory.html?kind=school&lang=en'],[6,'institutions/explore.html?lang=en'],[7,'international.html?lang=en']]){
   assert.ok(f.sent[i].text.body.includes(expected));assert.ok(!f.sent[i].text.body.includes(FORM_URL));assert.ok(f.sent[i].text.body.length<500);
 }
 assert.ok(f.sent[8].text.body.includes('https://gyansetuindia.org/intake.html?lang=en'));
 assert.ok(f.sent[8].text.body.length<400);
});
test('a greeting in another language does not erase explicit preference; explicit name and number switch it',async()=>{
 const f=fixture();await f.run(event([msg('mr','1'),msg('hi','hi'),msg('pilot','pilot'),msg('hi2','Hindi'),msg('doctor','doctor'),msg('en','3'),msg('fees','pilot fees')]));
 assert.match(f.sent[2].text.body,/lang=mr/);assert.match(f.sent[4].text.body,/lang=hi/);assert.match(f.sent[6].text.body,/lang=en/);
});
test('known question with personal secret request routes to private form and never echoes raw question',async()=>{
 const f=fixture();await f.run(event([msg('en','3'),msg('secret','pilot password abc987 secret')]));
 assert.doesNotMatch(f.sent[1].text.body,/abc987/);
});
