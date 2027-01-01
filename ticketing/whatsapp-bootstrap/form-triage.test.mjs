import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['build-form-triage.mjs'],{cwd:new URL('.',import.meta.url)});
const code=readFileSync(new URL('GyanSetuFormTriage.gs',import.meta.url),'utf8');
const cases=['Ticket ID','Status','Resolution route','Escalation reason','Next step / private draft','Updated (UTC)','Delivery status','Follow-up due'];
const briefs=['Confirmed ticket ID','Status','Reply language','Problem brief (.md)','Private file link','Prepared (UTC)','Reply draft (paste-ready)','Review state'];
function fake({exporter=true,fileReady=true}={}){const data={
 'Form Responses 1':[['ts','','','','Your question','Adult email OR mobile','Preferred reply language'],['t','','','','English','','Marathi'],['t','','','','pay for me','','English'],['t','','','','TEST ONLY','','English'],['t','','','','IIT deadline','','Marathi']],
 'Tickets':[['Ticket ID','Intake row'],['GS-TEST-01','2'],['GS-TEST-02','3'],['GS-TEST-03','4'],['GS-TEST-04','5']],
 'Case Updates':[[...cases]], 'Pending Briefs':[[...briefs]]};
 const sheet=rows=>({getLastRow:()=>rows.length,appendRow:r=>rows.push([...r]),getRange:(r,c,n=1,w=1)=>{if(typeof r==='string'){const m=r.match(/^([A-Z])(\d+)(?::([A-Z])(\d+))?$/);c=m[1].charCodeAt(0)-64;r=Number(m[2]);w=m[3]?m[3].charCodeAt(0)-64-c+1:1;n=m[4]?Number(m[4])-r+1:1;}const vals=Array.from({length:n},(_,i)=>Array.from({length:w},(_,j)=>String(rows[r+i-1]?.[c+j-1]??'')));return {getDisplayValues:()=>vals,getDisplayValue:()=>vals[0][0]};}});
 const props=new Map([['GS_SPREADSHEET_ID','fixture'],['GS_OWNER_ALERT_EMAIL','owner@example.invalid']]), emails=[];
 const ctx=vm.createContext({SpreadsheetApp:{openById:()=>({getSheetByName:n=>data[n]?sheet(data[n]):null,getUrl:()=> 'https://example.invalid/private'}),flush:()=>{}},PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperties:o=>Object.entries(o).forEach(([k,v])=>props.set(k,v))})},MailApp:{sendEmail:(...args)=>emails.push(args)},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})}});vm.runInContext(code,ctx);if(exporter)ctx.gsP0MarkdownReady_=(_ticket,_language,link)=>fileReady&&link==='https://example.invalid/private/brief';return {ctx,data,emails,props,run:()=>vm.runInContext('gsP0Triage()',ctx),alert:()=>vm.runInContext('gsP0AlertExceptions()',ctx)};}
test('owner triage creates routine drafts and only human exception brief; TEST ONLY excluded',()=>{const f=fake();f.run();const rows=f.data['Case Updates'];assert.equal(rows.length,4);assert.equal(rows[1][1],'READY NOT SENT');assert.equal(rows[2][1],'HUMAN REQUIRED');assert.equal(rows[3][1],'RESEARCHING');assert.equal(f.data['Pending Briefs'].length,2);assert.equal(rows[1][6],'NOT SENT');assert.doesNotMatch(f.data['Pending Briefs'][1][3],/pay for me/);});
test('second run idempotent and existing owner updates preserved',()=>{const f=fake();f.run();f.data['Case Updates'][1][1]='RESOLVED';f.run();assert.equal(f.data['Case Updates'].length,4);assert.equal(f.data['Case Updates'][1][1],'RESOLVED');assert.equal(f.data['Pending Briefs'].length,2);});
test('schema drift aborts before writing',()=>{const f=fake();f.data['Case Updates'][0][0]='wrong';assert.throws(f.run,/Schema mismatch/);assert.equal(f.data['Pending Briefs'].length,1);});

test('exception-only digest waits for private file, then does not repeat or disclose case details',()=>{const f=fake();f.run();f.alert();assert.equal(f.emails.length,0);f.data['Pending Briefs'][1][4]='https://example.invalid/private/brief';f.alert();f.alert();assert.equal(f.emails.length,1);assert.match(f.emails[0][1],/1 new case/);assert.doesNotMatch(f.emails[0].join(' '),/GS-TEST|pay for me/);});
test('resolved case not alerted even if brief is stale',()=>{const f=fake();f.run();f.data['Pending Briefs'][1][4]='https://example.invalid/private/brief';f.data['Case Updates'][2][1]='RESOLVED';f.alert();assert.equal(f.emails.length,0);});

test('structured intake routes to research; risks in optional context still escalate',()=>{
 const f=fake();const d={question:'English learning options',outcome:'Improve interview confidence',pathway:'english',consent:true,language:'en',constraints:'Evening classes only'};
 f.data['Form Responses 1'][1][4]='GS_INTAKE_V1\n'+JSON.stringify(d);
 f.data['Form Responses 1'][2][4]='GS_INTAKE_V1\n'+JSON.stringify({...d,constraints:'speak to a human'});
 f.run();const rows=f.data['Case Updates'];assert.equal(rows[1][1],'RESEARCHING');assert.equal(rows[2][1],'HUMAN REQUIRED');assert.equal(rows[1][6],'NOT SENT');assert.doesNotMatch(rows[2].join(' '),/speak to a human/);
});

test('triage refuses both canonical duplicate intake rows and noncanonical numeric alias collisions',()=>{
 for(const raw of ['2','02','2.0','2e0',' 2 ','0x2']){
  const f=fake();f.data.Tickets.push(['GS-SECOND',raw]);f.run();
  assert(!f.data['Case Updates'].some(r=>r[0]==='GS-TEST-01'||r[0]==='GS-SECOND'));
  assert(f.data['Case Updates'].some(r=>r[0]==='GS-TEST-02'));
 }
});
test('triage holds duplicate ticket IDs without selecting first; malformed row alias alone rejected',()=>{
 const f=fake();f.data.Tickets.push(['GS-TEST-01','3']);f.data.Tickets[4][1]='05';f.run();
 assert.equal(f.data['Case Updates'].length,1);
});
test('digest refuses missing exporter, invalid private file or ambiguous post-triage association',()=>{
 for(const opts of [{exporter:false},{fileReady:false},{}]){
  const f=fake(opts);f.run();f.data['Pending Briefs'][1][4]='https://example.invalid/private/brief';
  if(opts.exporter===undefined&&opts.fileReady===undefined)f.data.Tickets.push(['GS-DUPLICATE','03']);
  f.alert();assert.equal(f.emails.length,0);assert.equal(f.props.has('GS_ALERT_GS-TEST-02'),false);
 }
});
