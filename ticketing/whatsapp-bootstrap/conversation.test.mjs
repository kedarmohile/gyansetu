import test from 'node:test';
import assert from 'node:assert/strict';
import {planConversation,parseLanguage,LANGUAGE_MENU} from './conversation.mjs';
import {runTestDelivery} from './test-delivery-worker.mjs';
import {FORM_URL} from './routing.mjs';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const sender='919000000001',registry=[], now=Date.now();
const plan=(text,extra={})=>planConversation({sender,text,registry,...extra});
test('greetings and unknown text default to language menu and intake',()=>{
 for(const q of ['नमस्कार','hi','hey','namaskar','👋','random words','']){const r=plan(q);assert.match(r.reply,/1 — मराठी/);assert.ok(r.reply.includes(FORM_URL));}
});
test('only explicit language selection sets preference',()=>{
 for(const [q,l] of [['1','mr'],['२','hi'],['3','en']]){assert.equal(parseLanguage(q),l);assert.equal(plan(q).language,l);}
 assert.equal(parseLanguage('hello'),null);assert.equal(parseLanguage('नमस्कार'),null);
});
test('language chosen: unrecognized messages use localized intake',()=>{assert.match(plan('xyz',{language:'en'}).reply,/Welcome to GyanSetu/);assert.match(plan('xyz',{language:'hi'}).reply,/निःशुल्क/);assert.match(plan('xyz',{language:'mr'}).reply,/नमस्कार/);});
test('obvious educational query receives relevant public guidance not generic menu',()=>{const r=plan('BSc agriculture',{language:'en'});assert.equal(r.route,'public_guidance');assert.match(r.reply,/agriculture/i);assert.ok(r.reply.includes(FORM_URL));});
test('language change reopens menu',()=>assert.ok(plan('LANGUAGE',{language:'en'}).reply.includes(LANGUAGE_MENU)));
test('voice note fallback does not pretend to transcribe',()=>assert.match(plan('',{type:'audio',language:'en'}).reply,/transcription is not available/));
test('known number never exposes ticket identity or private status',()=>{const r=plan('status',{language:'en',registry:[{phone:sender,id:'GS-SECRET-01',status:'resolved'}]});assert.doesNotMatch(r.reply,/GS-SECRET|Resolved\./);});
test('registry outage and opt-out remain fail-closed',()=>{assert.equal(plan('Hi',{registry:null}).route,'registry_unavailable');assert.equal(plan('stop').state,'OPT OUT');assert.equal(plan('hi',{optedOut:true}).state,'SUPPRESSED');});
test('owner review is not falsely claimed for unregistered users',()=>{const r=plan('talk to a person',{language:'en'});assert.equal(r.route,'review_intake');assert.equal(r.escalate,false);assert.ok(r.reply.includes(FORM_URL));});
test('ledger preference durable round trip, older replay cannot overwrite, opt-out blocks update',()=>{
 const context=vm.createContext({});vm.runInContext(readFileSync(new URL('./GyanSetuWhatsAppLedger.gs',import.meta.url),'utf8'),context);
 const rows=[],sheet={appendRow:r=>rows.push(r),getRange:(i)=>({setValues:([r])=>{rows[i-2]=r;}})};
 const call=(r)=>context.gsLedgerApply_(sheet,rows,r,now);
 const key='a'.repeat(64);
 assert.equal(call({action:'getLanguage',key,sender}).language,null);
 assert.equal(call({action:'setLanguage',key,sender,language:'en',timestamp:now-1000}).language,'en');
 assert.equal(call({action:'getLanguage',key,sender}).language,'en');
 assert.equal(call({action:'setLanguage',key,sender,language:'mr',timestamp:now-2000}).language,'en');
 assert.equal(call({action:'getLanguage',key,sender:'919000000002'}).ok,false);
 rows.push(['b'.repeat(64),'OPT_OUT',sender,'','OPTED OUT','','','']);
 assert.equal(call({action:'setLanguage',key,sender,language:'hi',timestamp:now}).ok,false);
});
test('worker round-trip: choose English then public question, duplicate ignored, wrong sender blocked',async()=>{
 const config={testEnabled:true,intentEnabled:true,phoneNumberId:'1234567890',wabaId:'fixture',allowedRecipient:sender,accessToken:'fixture'};
 const saved=new Map(),outputs=[];let pref=null;
 const ledger=async r=>{switch(r.action){case 'getLanguage':return {language:pref};case 'setLanguage':pref=r.language;return {language:pref};case 'enqueue':if(saved.has(r.key))return {state:'DUPLICATE'};saved.set(r.key,r);return {state:'READY NOT SENT'};case 'claim':return {...saved.get(r.key),state:'CLAIMED'};case 'complete':return {state:'ACCEPTED'};default:throw Error('unexpected');}};
 const event=(id,body,from=sender)=>({object:'whatsapp_business_account',entry:[{id:config.wabaId,changes:[{field:'messages',value:{metadata:{phone_number_id:config.phoneNumberId},messages:[{id,from,type:'text',timestamp:String(Math.floor(now/1000)),text:{body}}]}}]}]});
 const run=(id,body,from)=>runTestDelivery({authenticatedEvent:event(id,body,from),config,ledger,getRegistry:async()=>[],send:async({claim})=>{outputs.push(claim.body);return {outcome:'accepted',providerId:'wamid.fixture'};},now});
 assert.equal((await run('one','नमस्कार')).accepted,1);assert.match(outputs[0],/Choose your language/);
 await run('two','3');assert.equal(pref,'en');assert.match(outputs[1],/English selected/);
 await run('three','BSc agriculture');assert.match(outputs[2],/agriculture/i);
 await run('three','BSc agriculture');await run('four','hi','919000000002');assert.equal(outputs.length,3);
});
