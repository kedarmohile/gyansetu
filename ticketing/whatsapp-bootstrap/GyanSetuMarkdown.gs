// Add as a separate owner-bound Apps Script file beside GyanSetuFormTriage.gs.
// Only private exception briefs; never exports intake text, names, contact details or credentials.
function gsP0MarkdownPrivate_(item) {
 const owner=item.getOwner();const email=owner&&owner.getEmail();
 if(!email||email!==Session.getEffectiveUser().getEmail()||item.getSharingAccess()!==DriveApp.Access.PRIVATE)throw Error('Owner-private Drive destination required');
 if([...item.getEditors(),...item.getViewers()].some(u=>u.getEmail()!==email))throw Error('Shared Drive destination refused');
}
// Export and digest derive identical text from the authoritative case row.
function gsP0MarkdownText_(ticketId,lang,caseRow){
 if(!caseRow||caseRow[0]!==ticketId||caseRow[1]!=='HUMAN REQUIRED')return null;
   const reasons=String(caseRow[3]).split(',').map(x=>x.trim());
   const brief=GS_P0.exceptionBrief({ticketId,plan:{escalate:true,reasons,profileId:caseRow[2]}});if(!brief)return null;
   const language=['mr','hi','en'].includes(lang)?lang:'mr';
 return brief+`\n## Response preparation\n\nPreferred language: ${language}\n\n- Draft a concise, supportive response with one next action and one clarification if needed.\n- Use current official evidence for time-sensitive criteria; never promise a scholarship, loan, job or admission.\n- No raw question or personal details are included. If necessary, review and manually de-identify the original case inside the restricted dashboard before seeking external help.\n- Do not mark resolved until delivery and resolution are independently confirmed.\n`;
}
// No arbitrary links or shared, duplicated, stale or tampered files.
function gsP0MarkdownReady_(ticketId,lang,link,caseRow){
 try{
  const folderId=PropertiesService.getScriptProperties().getProperty('GS_PENDING_FOLDER_ID');if(!folderId)return false;
  const folder=DriveApp.getFolderById(folderId);gsP0MarkdownPrivate_(folder);
  const expected=gsP0MarkdownText_(ticketId,lang,caseRow);if(!expected)return false;
  const files=folder.getFilesByName('GyanSetu-'+ticketId+'-problem.md');if(!files.hasNext())return false;
  const file=files.next();if(files.hasNext())return false;gsP0MarkdownPrivate_(file);
  return file.getUrl()===link&&file.getBlob().getDataAsString()===expected;
 }catch{return false;}
}
function gsP0InstallMarkdown(){
 const ui=SpreadsheetApp.getUi();const answer=ui.prompt('GyanSetu private Markdown export','Enter the private pending-briefs Drive folder ID (not a public folder).',ui.ButtonSet.OK_CANCEL);
 if(answer.getSelectedButton()!==ui.Button.OK)return;
 const id=answer.getResponseText().trim();if(!/^[-\w]{10,150}$/.test(id))throw Error('Invalid folder ID');
 const folder=DriveApp.getFolderById(id);gsP0MarkdownPrivate_(folder);
 const p=PropertiesService.getScriptProperties();if(!p.getProperty('GS_SPREADSHEET_ID'))throw Error('Install form triage first');p.setProperty('GS_PENDING_FOLDER_ID',id);
 if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='gsP0ExportMarkdown'))ScriptApp.newTrigger('gsP0ExportMarkdown').timeBased().everyMinutes(10).create();
 gsP0ExportMarkdown();
}
function gsP0ExportMarkdown(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(5000))return;
 try{
  const p=PropertiesService.getScriptProperties(),id=p.getProperty('GS_SPREADSHEET_ID'),folderId=p.getProperty('GS_PENDING_FOLDER_ID');if(!id||!folderId)return;
  const folder=DriveApp.getFolderById(folderId);gsP0MarkdownPrivate_(folder);
  const ss=SpreadsheetApp.openById(id),b=ss.getSheetByName('Pending Briefs'),c=ss.getSheetByName('Case Updates');if(!b||!c)throw Error('Schema mismatch');
  if(JSON.stringify(b.getRange('A1:E1').getDisplayValues()[0])!==JSON.stringify(['Confirmed ticket ID','Status','Reply language','Problem brief (.md)','Private file link'])||JSON.stringify(c.getRange('A1:D1').getDisplayValues()[0])!==JSON.stringify(['Ticket ID','Status','Resolution route','Escalation reason']))throw Error('Schema mismatch');
  const tickets=ss.getSheetByName('Tickets'),form=ss.getSheetByName('Form Responses 1');
  if(!tickets||!form)throw Error('Schema mismatch');
  if(JSON.stringify(tickets.getRange('A1:B1').getDisplayValues()[0])!==JSON.stringify(['Ticket ID','Intake row']))throw Error('Schema mismatch');
  if([b,c,tickets,form].some(x=>x.getLastRow()>10000))throw Error('Capacity review required');
  if([b,c,tickets,form].some(x=>x.getLastRow()<2))return;
  const eligible=gsP0UniqueIntakeMap_(tickets.getRange(2,1,tickets.getLastRow()-1,2).getDisplayValues(),form.getLastRow());
  const current=new Map();for(const row of c.getRange(2,1,c.getLastRow()-1,4).getDisplayValues()){if(current.has(row[0]))current.set(row[0],null);else current.set(row[0],row);}
  const rows=b.getRange(2,1,b.getLastRow()-1,5).getDisplayValues();const counts=new Map();for(const row of rows)counts.set(row[0],(counts.get(row[0])||0)+1);let processed=0;
  for(let i=0;i<rows.length&&processed<20;i++){
   const [ticketId,status,lang,,link]=rows[i];const caseRow=current.get(ticketId);
   if(!/^GS-[A-Z0-9-]{4,64}$/.test(ticketId)||!eligible.has(ticketId)||counts.get(ticketId)!==1||status!=='HUMAN REQUIRED'||caseRow?.[1]!=='HUMAN REQUIRED'||link)continue;
   const text=gsP0MarkdownText_(ticketId,lang,caseRow);if(!text)continue;
   const name='GyanSetu-'+ticketId+'-problem.md';const files=folder.getFilesByName(name);let file;
   if(files.hasNext()){file=files.next();if(files.hasNext())continue;gsP0MarkdownPrivate_(file);if(file.getBlob().getDataAsString()!==text)continue;}
   else {file=folder.createFile(name,text,MimeType.PLAIN_TEXT);gsP0MarkdownPrivate_(file);}
   // Write just the blank link cell; never overwrite a manual file or change sharing.
   if(!b.getRange(i+2,5).getDisplayValue())b.getRange(i+2,5).setValue(file.getUrl());processed++;
  }
  SpreadsheetApp.flush();
 } finally {lock.releaseLock();}
}
function gsP0StopMarkdown(){for(const t of ScriptApp.getProjectTriggers())if(t.getHandlerFunction()==='gsP0ExportMarkdown')ScriptApp.deleteTrigger(t);}
