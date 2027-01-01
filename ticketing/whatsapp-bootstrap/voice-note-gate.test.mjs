import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac} from 'node:crypto';
import {readVerifiedVoice,withVoiceConsent} from './voice-note-gate.mjs';
const now=Date.now(),appSecret='a'.repeat(32),wabaId='12345678901',phoneNumberId='12345678902',sender='11234567890',mediaId='12345678903',messageId='wamid.fixture',audio=Buffer.from('OggSfixture!');
const digest=createHash('sha256').update(audio).digest('base64');
function fixture(change=()=>{}){
 const payload={object:'whatsapp_business_account',entry:[{id:wabaId,changes:[{field:'messages',value:{metadata:{phone_number_id:phoneNumberId},messages:[{type:'audio',id:messageId,from:sender,timestamp:String(Math.floor(now/1000)),audio:{id:mediaId,sha256:digest,mime_type:'audio/ogg; codecs=opus'}}]}}]}]};
 change(payload.entry[0].changes[0].value.messages[0],payload);
 const raw=Buffer.from(JSON.stringify(payload)),signature='sha256='+createHmac('sha256',appSecret).update(raw).digest('hex');
 let calls=0,seen;
 const input={raw,signature,appSecret,wabaId,phoneNumberId,now,language:'mr',
 verifyConsent:async r=>({approved:true,adultVerified:true,sender:r.sender,messageId:r.messageId,phoneNumberId:r.phoneNumberId,wabaId:r.wabaId,expiresAt:now+60000}),
 claimOnce:async()=>true,download:async id=>{assert.equal(id,mediaId);calls++;return {mime:'audio/ogg',chunks:(async function*(){yield audio;})()}},
 transcribe:async x=>{assert.deepEqual(Object.keys(x).sort(),['audio','language','mime','signal']);assert.deepEqual(x.audio,audio);seen=x.audio;return {text:' नमस्कार '}}};
 return {input,calls:()=>calls,seen:()=>seen};
}
test('signed audio and independently approved single message yields review-only transcript and zeros transient bytes',async()=>{
 const f=fixture(); assert.deepEqual(await withVoiceConsent(f.input),{state:'CONFIRM_TRANSCRIPT',text:'नमस्कार'});assert.equal(f.calls(),1);assert.ok(f.seen().every(b=>b===0));
});
test('rejects tampered event, cross account, stale audio and wrong mime before retrieval',async()=>{
 const tampered=fixture();tampered.input.signature='sha256='+'0'.repeat(64);
 for(const f of [tampered,fixture((m,p)=>p.entry[0].id='90000000000'),fixture((m,p)=>p.entry[0].changes[0].value.metadata.phone_number_id='9999999999'),fixture(m=>m.timestamp='123'),fixture(m=>m.audio.mime_type='application/pdf')]){
  assert.deepEqual(readVerifiedVoice(f.input),[]);
  assert.deepEqual(await withVoiceConsent(f.input),{state:'TEXT_FALLBACK'});assert.equal(f.calls(),0);
 }
});
test('consent must match adult, message, sender, phone and WABA; never downloads without it',async()=>{
 for(const patch of [{adultVerified:false},{messageId:'wamid.other'},{sender:'10101010101'},{phoneNumberId:'9999999999'},{wabaId:'9999999999'},{expiresAt:now}]){
  const f=fixture(),original=f.input.verifyConsent;f.input.verifyConsent=async r=>({...await original(r),...patch});
  assert.deepEqual(await withVoiceConsent(f.input),{state:'CONSENT_REQUIRED'});assert.equal(f.calls(),0);
 }
});
test('duplicate claim or invalid digest does not invoke transcription',async()=>{
 const f=fixture();f.input.claimOnce=async()=>false;
 assert.deepEqual(await withVoiceConsent(f.input),{state:'TEXT_FALLBACK'});assert.equal(f.calls(),0);
 const g=fixture();g.input.download=async()=>({mime:'audio/ogg',chunks:(async function*(){yield Buffer.from('OggSbad')})()});g.input.transcribe=async()=>assert.fail('digest mismatch');
 assert.deepEqual(await withVoiceConsent(g.input),{state:'TEXT_FALLBACK'});
});
test('over-budget streaming or deadline fails closed without processing',async()=>{
 const f=fixture();f.input.download=async()=>({mime:'audio/ogg',chunks:(async function*(){yield Buffer.alloc(2*1024*1024+1)})()});f.input.transcribe=async()=>assert.fail('oversize');
 assert.deepEqual(await withVoiceConsent(f.input),{state:'TEXT_FALLBACK'});
 const g=fixture();g.input.timeoutMs=5;g.input.verifyConsent=async()=>new Promise(r=>setTimeout(()=>r({approved:true}),30));
 assert.deepEqual(await withVoiceConsent(g.input),{state:'TEXT_FALLBACK'});assert.equal(g.calls(),0);
});
test('provider nontext output, exception or excessive transcript triggers existing fallback',async()=>{
 for(const transcribe of [async()=>({text:'x'.repeat(601)}),async()=>({text:42}),async()=>{throw Error('provider error')}]){const f=fixture();f.input.transcribe=transcribe;assert.deepEqual(await withVoiceConsent(f.input),{state:'TEXT_FALLBACK'});}
});
