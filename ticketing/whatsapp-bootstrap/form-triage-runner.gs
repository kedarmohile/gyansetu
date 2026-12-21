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
  for(const [ticketId,intakeText] of index){
   if(count>=30)break;if(!/^GS-[A-Z0-9-]{4,64}$/.test(ticketId)||existing.has(ticketId))continue;
   const row=Number(intakeText);if(!Number.isInteger(row)||row<2||row>f)continue;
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
function gsP0Stop(){for(const t of ScriptApp.getProjectTriggers())if(t.getHandlerFunction()==='gsP0Triage')ScriptApp.deleteTrigger(t);}
