import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('GyanSetuMarkdown.gs',import.meta.url),'utf8');const bundle=readFileSync(new URL('GyanSetuFormTriage.gs',import.meta.url),'utf8');
function fixture({shared=false,resolved=false}={}){const email='owner@example.invalid',user={getEmail:()=>email},files=[];const base={getOwner:()=>user,getSharingAccess:()=>shared?'ANYONE':'PRIVATE',getEditors:()=>[],getViewers:()=>[]};const folder={...base,getFilesByName:n=>{const f=files.filter(x=>x.name===n);let i=0;return{hasNext:()=>i<f.length,next:()=>f[i++]};},createFile:(name,text)=>{const file={...base,name,text,getBlob:()=>({getDataAsString:()=>text}),getUrl:()=> 'https://example.invalid/private-generated-file'};files.push(file);return file;}};
 const data={'Tickets':[['Ticket ID','Intake row'],['GS-TEST-01','2']],'Form Responses 1':[['ts'],['t']],'Pending Briefs':[['Confirmed ticket ID','Status','Reply language','Problem brief (.md)','Private file link'],['GS-TEST-01','HUMAN REQUIRED','mr','untrusted raw question 123456','']],'Case Updates':[['Ticket ID','Status','Resolution route','Escalation reason'],['GS-TEST-01',resolved?'RESOLVED':'HUMAN REQUIRED','english','human-request']]};
 const sheet=rows=>({getLastRow:()=>rows.length,getRange:(r,c,n=1,w=1)=>{if(typeof r==='string'){const m=r.match(/^([A-Z])(\d+)(?::([A-Z])(\d+))?$/);c=m[1].charCodeAt(0)-64;r=+m[2];w=m[3]?m[3].charCodeAt(0)-64-c+1:1;n=m[4]?+m[4]-r+1:1;}const val=()=>Array.from({length:n},(_,i)=>Array.from({length:w},(_,j)=>String(rows[r+i-1]?.[c+j-1]??'')));return {getDisplayValues:val,getDisplayValue:()=>val()[0][0],setValue:v=>{rows[r-1][c-1]=v;}};}});
 const ctx=vm.createContext({Session:{getEffectiveUser:()=>user},DriveApp:{Access:{PRIVATE:'PRIVATE'},getFolderById:()=>folder},MimeType:{PLAIN_TEXT:'text/plain'},PropertiesService:{getScriptProperties:()=>({getProperty:()=> 'fixture'})},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},SpreadsheetApp:{openById:()=>({getSheetByName:n=>sheet(data[n])}),flush:()=>{}}});vm.runInContext(bundle+'\n'+code,ctx);return {files,data,ctx,run:()=>vm.runInContext('gsP0ExportMarkdown()',ctx),ready:()=>vm.runInContext('gsP0MarkdownReady_',ctx)(data['Pending Briefs'][1][0],data['Pending Briefs'][1][2],data['Pending Briefs'][1][4],data['Case Updates'][1])}}
test('one private Markdown file and link; no raw question',()=>{const f=fixture();f.run();f.run();assert.equal(f.files.length,1);assert.match(f.files[0].name,/\.md$/);assert.doesNotMatch(f.files[0].text,/123456|untrusted raw/);assert.match(f.data['Pending Briefs'][1][4],/private-generated/);});
test('recover link without duplicate if existing file matches',()=>{const f=fixture();f.run();f.data['Pending Briefs'][1][4]='';f.run();assert.equal(f.files.length,1);assert.match(f.data['Pending Briefs'][1][4],/private-generated/);});
test('shared destination blocked',()=>{const f=fixture({shared:true});assert.throws(f.run,/Owner-private/);assert.equal(f.files.length,0);});
test('resolved case skipped',()=>{const f=fixture({resolved:true});f.run();assert.equal(f.files.length,0);});

test('digest exact private file verification rejects arbitrary link, tampering, shared file and closed case',()=>{
 for(const mutate of [
  f=>{f.data['Pending Briefs'][1][4]='https://example.invalid/unrelated';},
  f=>{f.files[0].getBlob=()=>({getDataAsString:()=> 'tampered'});},
  f=>{f.files[0].getViewers=()=>[{getEmail:()=> 'other@example.invalid'}];},
  f=>{f.files.push({...f.files[0]});},
  f=>{f.data['Case Updates'][1][3]='safety-critical';},
  f=>{f.data['Case Updates'][1][1]='RESOLVED';},
 ]){
  const f=fixture();f.run();assert.equal(f.ready(),true);mutate(f);assert.equal(f.ready(),false);
 }
});

test('private exporter holds case if intake mapping becomes ambiguous after triage',()=>{
 const f=fixture();f.data.Tickets.push(['GS-ANOTHER','02']);f.run();
 assert.equal(f.files.length,0);assert.equal(f.data['Pending Briefs'][1][4],'');
});
