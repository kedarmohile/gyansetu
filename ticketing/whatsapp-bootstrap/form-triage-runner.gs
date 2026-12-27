// Owner-bound only. Install on the existing restricted spreadsheet, never deploy as public web app.
// This does not send messages, create payments, edit form responses, or overwrite existing case updates.
function gsP0Install(){
 const props=PropertiesService.getScriptProperties();
 const ss=SpreadsheetApp.getActiveSpreadsheet();if(!ss)throw Error('Bind script to the private intake spreadsheet');
 props.setProperty('GS_SPREADSHEET_ID',ss.getId());
 const exists=ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='gsP0Triage');
 if(!exists)ScriptApp.newTrigger('gsP0Triage').timeBased().everyMinutes(10).create();
 gsP0Triage();
}
function gsP0Triage(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(5000))return;
 try{
  const props=PropertiesService.getScriptProperties(),id=props.getProperty('GS_SPREADSHEET_ID');
  if(!id)throw Error('Install first');
  const ss=SpreadsheetApp.openById(id);
  const form=ss.getSheetByName('Form Responses 1'),tickets=ss.getSheetByName('Tickets'),updates=ss.getSheetByName('Case Updates'),briefs=ss.getSheetByName('Pending Briefs');
  if(!form||!tickets||!updates||!briefs)throw Error('Schema mismatch');
  function header(sheet,range,expected){if(JSON.stringify(sheet.getRange(range).getDisplayValues()[0])!==JSON.stringify(expected))throw Error('Schema mismatch');}
  header(tickets,'A1:B1',['Ticket ID','Intake row']);
  header(updates,'A1:H1',['Ticket ID','Status','Resolution route','Escalation reason','Next step / private draft','Updated (UTC)','Delivery status','Follow-up due']);
  header(briefs,'A1:H1',['Confirmed ticket ID','Status','Reply language','Problem brief (.md)','Private file link','Prepared (UTC)','Reply draft (paste-ready)','Review state']);
  if(!String(form.getRange('E1').getDisplayValue()).includes('Your question')||!String(form.getRange('G1').getDisplayValue()).includes('Preferred reply language'))throw Error('Form schema mismatch');
  const n=tickets.getLastRow(),f=form.getLastRow();if(n<2||f<2)return;if(n>10000||f>10000)throw Error('Manual capacity review required');
  const existing=new Set(updates.getLastRow()>1?updates.getRange(2,1,updates.getLastRow()-1,1).getDisplayValues().flat():[]);
  const briefIds=new Set(briefs.getLastRow()>1?briefs.getRange(2,1,briefs.getLastRow()-1,1).getDisplayValues().flat():[]);
  const index=tickets.getRange(2,1,n-1,2).getDisplayValues();let count=0;
  // A duplicated ticket or intake row is ambiguous: leave both untouched for owner review.
  const idCounts=new Map(),rowCounts=new Map();
  for(const [ticketId,intakeText] of index){
   if(/^GS-[A-Z0-9-]{4,64}$/.test(ticketId))idCounts.set(ticketId,(idCounts.get(ticketId)||0)+1);
   if(/^[1-9]\d*$/.test(intakeText)){const row=Number(intakeText);if(Number.isSafeInteger(row)&&row>=2&&row<=f)rowCounts.set(row,(rowCounts.get(row)||0)+1);}
  }
  for(const [ticketId,intakeText] of index){
   if(count>=30)break;if(!/^GS-[A-Z0-9-]{4,64}$/.test(ticketId)||existing.has(ticketId)||idCounts.get(ticketId)!==1||!/^[1-9]\d*$/.test(intakeText))continue;
   const row=Number(intakeText);if(!Number.isSafeInteger(row)||row<2||row>f||rowCounts.get(row)!==1)continue;
   // No phone, name, financial data or raw question is copied into logs or drafts.
   const question=form.getRange(row,5).getDisplayValue();if(!question||/\bTEST ONLY\b/i.test(question))continue;
   const langText=form.getRange(row,7).getDisplayValue();const language=/English|इंग्रजी|अंग्रेज़ी/i.test(langText)?'en':/Hindi|हिंदी|हिन्दी/i.test(langText)?'hi':'mr';
   const plan=GS_P0.planGuidance({question,language});const now=new Date().toISOString();
   if(plan.escalate&&!briefIds.has(ticketId)){
    const brief=GS_P0.exceptionBrief({ticketId,plan});
    if(brief){briefs.appendRow([ticketId,'HUMAN REQUIRED',language,brief,'',now,plan.reply,'OWNER REVIEW']);briefIds.add(ticketId);}
   }
   updates.appendRow([ticketId,plan.state,plan.profileId||'general',plan.escalate?(plan.reasons||[]).join(', '):'',plan.reply||'',now,'NOT SENT','']);
   existing.add(ticketId);count++;
  }
  SpreadsheetApp.flush();
 } finally {lock.releaseLock();}
}
// Delete only the trigger installed by gsP0Install. Existing sheets and records stay untouched.
function gsP0Stop(){for(const t of ScriptApp.getProjectTriggers())if(['gsP0Triage','gsP0AlertExceptions'].includes(t.getHandlerFunction()))ScriptApp.deleteTrigger(t);}
// Optional, explicitly configured owner-only digest. No questions, names, phone numbers or
// ticket IDs in email. Stored notification marks prevent resending an ambiguous send.
function gsP0ConfigureAlerts(){
 const ui=SpreadsheetApp.getUi();const answer=ui.prompt('GyanSetu exception alerts','Enter the owner email for new human-required cases only.',ui.ButtonSet.OK_CANCEL);
 if(answer.getSelectedButton()!==ui.Button.OK)return;const email=answer.getResponseText().trim();
 if(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email))throw Error('Invalid owner email');
 PropertiesService.getScriptProperties().setProperty('GS_OWNER_ALERT_EMAIL',email);
 if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='gsP0AlertExceptions'))ScriptApp.newTrigger('gsP0AlertExceptions').timeBased().everyHours(1).create();
}
// Select uniquely registered unresolved cases whose private brief is ready.
// Exclusions are owner-maintained test ticket IDs; do not infer from applicant text.
function gsP0PendingAlerts_(briefRows,caseRows,excluded,alreadyMarked,privateFileReady){
 if(typeof privateFileReady!=='function')return [];
 const cases=new Map(),counts=new Map();
 for(const row of caseRows){const [ticket]=row;cases.set(ticket,cases.has(ticket)?null:row);}
 for(const [ticket] of briefRows){counts.set(ticket,(counts.get(ticket)||0)+1);}
 const candidates=briefRows.filter(([ticket,status,language,brief,link])=>
  /^GS-[A-Z0-9-]{4,64}$/.test(ticket)&&counts.get(ticket)===1&&
  status==='HUMAN REQUIRED'&&cases.get(ticket)?.[1]==='HUMAN REQUIRED'&&
  Boolean(brief)&&Boolean(link)&&!excluded.has(ticket)&&!alreadyMarked(ticket)
 );
 // Bound Drive checks per invocation; a large invalid queue requires owner review.
 const pending=[];for(const row of candidates.slice(0,100)){const [ticket,,language,,link]=row;if(privateFileReady(ticket,language,link,cases.get(ticket)))pending.push(row);if(pending.length===50)break;}return pending;
}
function gsP0AlertExceptions(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(5000))return;
 try{
  const props=PropertiesService.getScriptProperties(),email=props.getProperty('GS_OWNER_ALERT_EMAIL'),id=props.getProperty('GS_SPREADSHEET_ID');if(!email||!id)return;
  const ss=SpreadsheetApp.openById(id),s=ss.getSheetByName('Pending Briefs');if(!s||s.getLastRow()<2)return;
  if(JSON.stringify(s.getRange('A1:E1').getDisplayValues()[0])!==JSON.stringify(['Confirmed ticket ID','Status','Reply language','Problem brief (.md)','Private file link']))throw Error('Schema mismatch');
  const cases=ss.getSheetByName('Case Updates');if(!cases||cases.getLastRow()<2)return;
  if(JSON.stringify(cases.getRange('A1:D1').getDisplayValues()[0])!==JSON.stringify(['Ticket ID','Status','Resolution route','Escalation reason']))throw Error('Schema mismatch');
  if(s.getLastRow()>10000||cases.getLastRow()>10000)throw Error('Capacity review required');
  const excluded=new Set((props.getProperty('GS_TEST_TICKET_IDS')||'').split(',').map(x=>x.trim()).filter(Boolean));
  // The exporter is installed separately; fail closed when it or its private folder is absent.
  if(typeof gsP0MarkdownReady_!=='function')return;
  const pending=gsP0PendingAlerts_(s.getRange(2,1,s.getLastRow()-1,5).getDisplayValues(),cases.getRange(2,1,cases.getLastRow()-1,4).getDisplayValues(),excluded,ticket=>Boolean(props.getProperty('GS_ALERT_'+ticket)),gsP0MarkdownReady_);
  if(!pending.length)return;
  const marks={};for(const [ticket] of pending)marks['GS_ALERT_'+ticket]='SENDING';props.setProperties(marks,false);
  // If a send fails or times out, retain SENDING rather than risk duplicate email.
  MailApp.sendEmail(email,'GyanSetu: '+pending.length+' new case(s) require your review','New human-required cases are available in your restricted GyanSetu dashboard. No applicant details are included here.\n'+ss.getUrl());
  for(const [ticket] of pending)marks['GS_ALERT_'+ticket]='SENT';props.setProperties(marks,false);
 } finally {lock.releaseLock();}
}
