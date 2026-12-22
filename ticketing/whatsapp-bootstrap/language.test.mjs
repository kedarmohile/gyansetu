import test from 'node:test';import assert from 'node:assert/strict';
import {languageDecision,MENU,VOICE_HINT} from './language.mjs';
test('greetings in every script ask for explicit selection',()=>{for(const q of ['नमस्कार','hi','namaskar','hello','नमस्ते',''])assert.deepEqual(languageDecision(q),{kind:'menu'});});
test('Arabic and Devanagari numerals and explicit language names select',()=>{for(const [q,l] of [['1','mr'],['१','mr'],['2','hi'],['२','hi'],['3','en'],['३','en'],[' Marathi ','mr'],['हिंदी','hi'],['English','en']])assert.deepEqual(languageDecision(q),{kind:'selected',language:l});});
test('later greetings do not change a stored preference',()=>{assert.deepEqual(languageDecision('नमस्कार','en'),{kind:'continue',language:'en'});assert.deepEqual(languageDecision('hi','mr'),{kind:'continue',language:'mr'});assert.deepEqual(languageDecision('2','en'),{kind:'continue',language:'en'});});
test('language change menu and invalid preference',()=>{assert.deepEqual(languageDecision('language','mr'),{kind:'menu'});assert.deepEqual(languageDecision('hi','xx'),{kind:'menu'});});
test('menu and truthful voice guidance are complete',()=>{assert.match(MENU,/1 — मराठी/);assert.match(MENU,/2 — हिंदी/);assert.match(MENU,/3 — English/);for(const l of ['mr','hi','en'])assert.ok(VOICE_HINT[l].length>60)});
import {sendTestText} from './whatsapp-send.mjs';
test('outbound diagnostics return only numeric provider codes, not error text',async()=>{
 const now=1797909000000, sender='12025550123';
 const r=await sendTestText({claim:{state:'CLAIMED',sender,body:'test',expiresAt:now+1000},phoneNumberId:'10000001',accessToken:'fixture',allowedRecipient:sender,testEnabled:true,now,fetchImpl:async()=>Response.json({error:{code:190,error_subcode:463,message:'PRIVATE ERROR TEXT'}},{status:400})});
 assert.deepEqual(r,{outcome:'rejected',diagnostic:'meta_4xx',httpStatus:400,errorCode:190,subcode:463});assert.ok(!JSON.stringify(r).includes('PRIVATE'));
});
