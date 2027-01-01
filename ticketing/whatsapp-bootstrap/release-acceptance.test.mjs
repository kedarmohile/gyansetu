import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHmac} from 'node:crypto';
import vm from 'node:vm';
import {runTestDelivery} from './test-delivery-worker.mjs';
import {ledgerCall} from './ledger-client.mjs';
import {loadRegistry,FORM_URL} from './routing.mjs';
import {planGuidance,planReceipt,exceptionBrief} from './workflow.mjs';

const now=1797909000000;
const sender='12025550123', config={testEnabled:true,phoneNumberId:'10000001',wabaId:'10000002',allowedRecipient:sender,accessToken:'fixture-only'};
const secret='a'.repeat(64);
function fixture(){
 const rows=[],sent=[];
 const script=vm.createContext({Utilities:{computeHmacSha256Signature:(message,key)=>[...createHmac('sha256',key).update(message).digest()]}});
 vm.runInContext(readFileSync(new URL('./GyanSetuWhatsAppLedger.gs',import.meta.url),'utf8'),script);
 const decode=vm.runInContext('gsLedgerDecode_',script),apply=vm.runInContext('gsLedgerApply_',script);
 const sheet={appendRow:r=>rows.push(Array.from(r,String)),getRange:(r,c)=>({setValues:v=>rows[r-2].splice(c-1,v[0].length,...Array.from(v[0],String))})};
 const ledger=request=>ledgerCall({url:'https://script.google.com/macros/s/synthetic/exec',secret,request,now,fetchImpl:async(_url,opts)=>{
  assert.equal(opts.method,'POST');
  const decoded=decode(opts.body,secret,now);assert(decoded,'Marathi payload must authenticate and decode');
  return Response.json(apply(sheet,rows.slice(),decoded,now));
 }});
 const send=async({claim})=>{sent.push(claim.body);return {outcome:'accepted',providerId:'wamid.TEST'+sent.length}};
 const run=(event,registry=[],override={})=>runTestDelivery({authenticatedEvent:event,config,ledger,getRegistry:async()=>registry,send,now,...override});
 return {rows,sent,run};
}
const event=(messages=[],statuses=[])=>({object:'whatsapp_business_account',entry:[{id:config.wabaId,changes:[{field:'messages',value:{metadata:{phone_number_id:config.phoneNumberId},messages,statuses}}]}]});
const msg=(id,body='नमस्कार',from=sender,timestamp=now)=>({id,from,timestamp:String(timestamp/1000),type:'text',text:{body}});
const registry=()=>loadRegistry([
 ['Timestamp','','','','','Adult email OR mobile','Preferred reply language'],
 ['','','','','','+1 202 555 0123','Marathi']
],[['Ticket ID','Intake row','','','','','','Status'],['GS-SYNTHETIC','2','','','','','','Open']]);
test('new contact: signed Marathi round-trip, accepted then delivered, duplicate suppressed',async()=>{
 const f=fixture(),e=event([msg('a')]);assert.equal((await f.run(e)).accepted,1);
 assert.match(f.sent[0],/नमस्कार/);assert(f.sent[0].includes(FORM_URL));assert.equal(f.rows[0][4],'ACCEPTED');
 assert.equal((await f.run(e)).accepted,0);assert.equal(f.sent.length,1);
 await f.run(event([],[{id:'wamid.TEST1',status:'delivered'}]));assert.equal(f.rows[0][4],'DELIVERED');
});
test('registered phone never discloses private ticket ID without separate authorization',async()=>{
 const f=fixture();assert.equal(registry()[0].phone,sender);
 await f.run(event([msg('b','status')]),registry());assert.match(f.sent[0],/पडताळणी/);assert(!f.sent[0].includes('GS-SYNTHETIC'));
});
test('registry failure sends retry, not a false registration decision',async()=>{
 const f=fixture();await f.run(event([msg('c')]),[],{getRegistry:async()=>{throw Error('fixture')}});
 assert.match(f.sent[0],/पुन्हा/);assert(!f.sent[0].includes(FORM_URL));
});
test('out-of-window and non-allowlisted senders excluded',async()=>{
 const f=fixture();await f.run(event([msg('d','hello','12025550124'),msg('e','hello',sender,now-86400000)]));assert.equal(f.rows.length,0);
});
test('opt-out persists and blocks subsequent messages',async()=>{
 const f=fixture();await f.run(event([msg('f','बंद करा')]));await f.run(event([msg('g')]));
 assert.deepEqual(f.rows.map(r=>r[4]),['OPTED OUT','SUPPRESSED']);assert.equal(f.sent.length,0);
});
test('rejected and ambiguous sends are not delivered or resent automatically',async()=>{
 const f=fixture();
 await f.run(event([msg('h')]),[],{send:async()=>({outcome:'rejected'})});
 await f.run(event([msg('i')]),[],{send:async()=>({outcome:'ambiguous'})});
 assert.deepEqual(f.rows.map(r=>r[4]),['FAILED','RECONCILE']);
 await f.run(event([msg('i')]));assert.equal(f.sent.length,0);
});
test('known guidance is actionable in three languages without premature resolution',()=>{
 for(const language of ['mr','hi','en']){const p=planGuidance({question:'BSc agriculture',language});assert.equal(p.state,'READY NOT SENT');assert.equal(p.escalate,false);assert(p.reply.length>30)}
});
test('unverified receipt is held; verified consent plus active conversation is required',()=>{
 const base={ticketId:'GS-SYNTHETIC',registered:true,adultVerified:true,consented:true,inServiceWindow:true};
 assert.equal(planReceipt(base).state,'READY NOT SENT');
 for(const v of [{adultVerified:false},{consented:false},{optedOut:true},{inServiceWindow:false}])assert.equal(planReceipt({...base,...v}).state,'HOLD');
});
test('exception brief excludes raw input; ordinary questions are not escalated',()=>{
 const routine=planGuidance({question:'English'});assert.equal(exceptionBrief({ticketId:'GS-SYNTHETIC',plan:routine}),null);
 const risk=planGuidance({question:'Please pay my fee PRIVATE-FIXTURE'});assert(risk.escalate);
 const brief=exceptionBrief({ticketId:'GS-SYNTHETIC',plan:risk});assert.match(brief,/HUMAN REQUIRED/);assert(!brief.includes('PRIVATE-FIXTURE'));
});
test('plain-language human request reaches exception queue in three languages',()=>{
 for(const question of ['I want to speak to a human','talk to a human','माणसाशी बोलायचे आहे','इंसान से बात करनी है']){
  const plan=planGuidance({question});assert.equal(plan.state,'HUMAN REQUIRED');assert(plan.reasons.includes('human-request'));
 }
});
test('new education pathways point to the actual state admissions authorities',()=>{
 for(const [question,source] of [['class 11 admission','mahafyjcadmissions.in'],['दहावीनंतर डिप्लोमा','dte.maharashtra.gov.in']]){
 const plan=planGuidance({question});assert.equal(plan.state,'READY NOT SENT');assert(plan.reply.includes(source));
 }
});

test('owner alert selects only unique unresolved cases with completed private briefs',()=>{
 const script=vm.createContext({});
 vm.runInContext(readFileSync(new URL('./form-triage-runner.gs',import.meta.url),'utf8'),script);
 const select=vm.runInContext('gsP0PendingAlerts_',script);
 const row=(id,link='private-link',state='HUMAN REQUIRED')=>[id,state,'mr','brief',link];
 const cases=['GS-READY','GS-NOLINK','GS-TEST','GS-SENT','GS-DUPL','GS-CONFLICT','GS-CLOSED'].map(id=>[id,id==='GS-CLOSED'?'RESOLVED':'HUMAN REQUIRED']);
 cases.push(['GS-CONFLICT','RESOLVED']);
 const briefs=[row('GS-READY'),row('GS-NOLINK',''),row('GS-TEST'),row('GS-SENT'),row('GS-DUPL'),row('GS-DUPL'),row('GS-CONFLICT'),row('GS-CLOSED')];
 assert.deepEqual(Array.from(select(briefs,cases,new Set(['GS-TEST']),id=>id==='GS-SENT'),r=>r[0]),['GS-READY']);
});

test('language-menu opt-in uses durable selection, never guesses greeting language',async()=>{
 const f=fixture(),enabled={config:{...config,languageMenuEnabled:true}};
 await f.run(event([msg('lang1','hi')]),[],enabled);assert.match(f.sent[0],/1 — मराठी/);
 await f.run(event([msg('lang2','3')]),[],enabled);assert.match(f.sent[1],/Welcome to GyanSetu/);
 await f.run(event([msg('lang3','नमस्कार')]),[],enabled);assert.match(f.sent[2],/Welcome to GyanSetu/);
 await f.run(event([msg('lang4','language')]),[],enabled);assert.match(f.sent[3],/Choose your language/);
 await f.run(event([msg('lang5','१')]),[],enabled);assert.match(f.sent[4],/नमस्कार/);
});
test('opt-out still suppresses menu and language change',async()=>{
 const f=fixture(),enabled={config:{...config,languageMenuEnabled:true}};
 await f.run(event([msg('stop','STOP')]),[],enabled);await f.run(event([msg('m','hi')]),[],enabled);
 assert.equal(f.sent.length,0);assert.equal(f.rows[1][4],'SUPPRESSED');
});
