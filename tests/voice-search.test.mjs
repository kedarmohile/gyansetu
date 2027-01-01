import {test} from 'node:test';import assert from 'node:assert/strict';import {createVoiceSearch} from '../voice-search.mjs';
function fake({supported=true,language='mr',throws=false}={}){
 const sessions=[],states=[],transcripts=[];let lang=language;
 class SpeechMock{constructor(){sessions.push(this)}start(){if(throws)throw Error('blocked');this.started=true}abort(){this.aborted=true;this.onend?.()}}
 const controller=createVoiceSearch({Recognition:supported?SpeechMock:null,getLanguage:()=>lang,onState:s=>states.push(s),onTranscript:t=>transcripts.push(t),maxLength:8,schedule:()=>1,unschedule:()=>{}});
 return {controller,sessions,states,transcripts,setLanguage:l=>lang=l,last:()=>states.at(-1),result:(i,text,isFinal=true)=>sessions[i].onresult?.({results:[Object.assign([{transcript:text}],{isFinal})],resultIndex:0})};
}
test('unsupported browser offers keyboard dictation or topic fallback',()=>{const f=fake({supported:false});f.controller.syncLocale();assert.equal(f.last().mode,'unsupported');assert.equal(f.last().supported,false);f.controller.start();assert.equal(f.sessions.length,0);});
test('explicit selected Marathi/Hindi/English controls native recognition language',()=>{for(const [language,code] of [['mr','mr-IN'],['hi','hi-IN'],['en','en-IN']]){const f=fake({language});f.controller.syncLocale();assert.equal(f.sessions.length,0);f.controller.start();assert.equal(f.sessions[0].lang,code);assert.equal(f.sessions[0].continuous,false);assert.equal(f.sessions[0].interimResults,false);assert.equal(f.last().mode,'listening');}});
test('final transcript is bounded and ready for learner review; no automatic search',()=>{const f=fake();f.controller.start();f.result(0,' नमस्कार  ',false);assert.equal(f.transcripts.length,0);f.result(0,' नमस्कार पायलट ');assert.equal(f.transcripts.length,1);assert.ok(f.transcripts[0].length<=8);assert.equal(f.last().mode,'review');assert.equal(f.sessions[0].aborted,true);f.result(0,'late');assert.equal(f.transcripts.length,1);});
test('cancel discards late results and allows fresh attempts',()=>{const f=fake();f.controller.start();f.controller.start();assert.equal(f.last().mode,'cancelled');assert.ok(f.sessions[0].aborted);f.result(0,'late');assert.equal(f.transcripts.length,0);f.controller.start();f.result(1,'hello');assert.deepEqual(f.transcripts,['hello']);});
test('locale changes cancel old instance and keep new selection',()=>{const f=fake();f.controller.start();f.setLanguage('hi');f.controller.syncLocale();f.result(0,'late');assert.equal(f.transcripts.length,0);f.controller.start();assert.equal(f.sessions[1].lang,'hi-IN');});
test('permissions failure and empty/no-speech outcomes retain a fallback',()=>{const f=fake({language:'en'});f.controller.start();f.sessions[0].onerror({error:'not-allowed'});assert.equal(f.last().mode,'blocked');assert.match(f.last().message,/permission/);f.controller.start();f.sessions[1].onend();assert.equal(f.last().mode,'failed');f.controller.start();f.result(2,'   ');assert.equal(f.last().mode,'failed');});
test('start exceptions fail safely',()=>{const f=fake({throws:true});f.controller.start();assert.equal(f.last().mode,'failed');assert.equal(f.controller.isListening(),false);});

test('watchdog aborts a silent recognizer and ignores late results without submitting',()=>{
 const timers=new Map(),sessions=[],states=[],transcripts=[];let next=0;
 class Silent{constructor(){sessions.push(this)}start(){}abort(){this.aborted=true;this.onend?.()}}
 const ctl=createVoiceSearch({Recognition:Silent,getLanguage:()=> 'mr',onState:x=>states.push(x),onTranscript:x=>transcripts.push(x),schedule:fn=>{timers.set(++next,fn);return next},unschedule:id=>timers.delete(id)});
 ctl.start();assert.equal(timers.size,1);[...timers.values()][0]();assert.equal(timers.size,0);assert.equal(ctl.isListening(),false);assert.equal(sessions[0].aborted,true);assert.equal(states.at(-1).mode,'failed');
 sessions[0].onresult({results:[Object.assign([{transcript:'late'}],{isFinal:true})]});assert.deepEqual(transcripts,[]);
 ctl.start();assert.equal(timers.size,1);ctl.cancel();assert.equal(timers.size,0);assert.equal(states.at(-1).mode,'cancelled');
});
test('completion, error and cancellation clear watchdog and retire recognizer',()=>{
 let callback,cleared=0,active,results=[];class R{constructor(){active=this}start(){}abort(){this.aborted=true;this.onend?.()}}
 const ctl=createVoiceSearch({Recognition:R,getLanguage:()=> 'hi',onState:()=>{},onTranscript:x=>results.push(x),schedule:f=>{callback=f;return 0},unschedule:()=>cleared++});
 ctl.start();active.onresult({results:[Object.assign([{transcript:'नमस्ते'}],{isFinal:true})]});assert.equal(cleared,1);assert.equal(active.aborted,true);callback();assert.deepEqual(results,['नमस्ते']);
 ctl.start();active.onerror({error:'network'});assert.equal(cleared,2);assert.equal(active.aborted,true);ctl.start();ctl.cancel();assert.equal(cleared,3);
});
