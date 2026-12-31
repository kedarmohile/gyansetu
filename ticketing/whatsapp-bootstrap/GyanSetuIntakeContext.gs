// Separate owner-bound add-on. No public web deployment, no credentials, no external model calls.
// The original structured envelope remains only in the existing private form response cell.
const GS_AI_INTAKE_HEADERS_=['Ticket ID','Status at preparation','Reply language','Redacted AI context (.md)','Private file link','Prepared (UTC)','Review state'];
function gsP0IntakePrivate_(item,ownerOnly=true){
 const owner=item.getOwner(),email=owner&&owner.getEmail();
 if(!email||email!==Session.getEffectiveUser().getEmail()||item.getSharingAccess()!==DriveApp.Access.PRIVATE)throw Error('Owner-private intake destination required');
 if(ownerOnly&&[...item.getEditors(),...item.getViewers()].some(u=>u.getEmail()!==email))throw Error('Shared intake destination refused');
}
function gsP0IntakeHeader_(s,range,expected){if(JSON.stringify(s.getRange(range).getDisplayValues()[0])!==JSON.stringify(expected))throw Error('Intake schema mismatch');}
function gsP0InstallIntakeContext(){
 const props=PropertiesService.getScriptProperties(),id=props.getProperty('GS_SPREADSHEET_ID');
 if(!id)throw Error('Install private form triage first');
 // Restricted source may have explicitly shared service accounts for the existing workflow.
 gsP0IntakePrivate_(DriveApp.getFileById(id),false);
 let destId=props.getProperty('GS_AI_CONTEXT_SPREADSHEET_ID'),dest,context;
 if(destId){
  if(destId===id)throw Error('AI context destination must be isolated from the intake source');
  gsP0IntakePrivate_(DriveApp.getFileById(destId));
  dest=SpreadsheetApp.openById(destId);context=dest.getSheetByName('AI Intake Context');
  if(!context)throw Error('Intake schema mismatch');
 }else{
  dest=SpreadsheetApp.create('GyanSetu — Owner-private AI intake context');
  destId=dest.getId();
  gsP0IntakePrivate_(DriveApp.getFileById(destId));
  context=dest.getSheets()[0];context.setName('AI Intake Context');context.appendRow(GS_AI_INTAKE_HEADERS_);
  props.setProperty('GS_AI_CONTEXT_SPREADSHEET_ID',destId);
 }
 gsP0IntakeHeader_(context,'A1:G1',GS_AI_INTAKE_HEADERS_);
 if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='gsP0BuildIntakeContexts'))ScriptApp.newTrigger('gsP0BuildIntakeContexts').timeBased().everyMinutes(10).create();
 gsP0BuildIntakeContexts();
}
function gsP0IntakeContextFile_(folder,ticket,markdown){
 if(!folder)return '';
 const filename='GyanSetu-'+ticket+'-intake-context.md',files=folder.getFilesByName(filename);
 let file;
 if(files.hasNext()){
  file=files.next();if(files.hasNext())throw Error('Ambiguous private intake context');
  gsP0IntakePrivate_(file);if(file.getBlob().getDataAsString()!==markdown)throw Error('Existing private intake context differs');
 }else{file=folder.createFile(filename,markdown,MimeType.PLAIN_TEXT);gsP0IntakePrivate_(file);}
 return file.getUrl();
}
function gsP0BuildIntakeContexts(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(5000))return;
 try{
  const props=PropertiesService.getScriptProperties(),id=props.getProperty('GS_SPREADSHEET_ID');if(!id)return;
  gsP0IntakePrivate_(DriveApp.getFileById(id),false);
  const destId=props.getProperty('GS_AI_CONTEXT_SPREADSHEET_ID');
  if(!destId)return;
  if(destId===id)throw Error('AI context destination must be isolated from the intake source');
  gsP0IntakePrivate_(DriveApp.getFileById(destId));
  const ss=SpreadsheetApp.openById(id),form=ss.getSheetByName('Form Responses 1'),tickets=ss.getSheetByName('Tickets'),cases=ss.getSheetByName('Case Updates');
  const context=SpreadsheetApp.openById(destId).getSheetByName('AI Intake Context');
  if(!form||!tickets||!cases||!context)throw Error('Intake schema mismatch');
  gsP0IntakeHeader_(tickets,'A1:B1',['Ticket ID','Intake row']);
  gsP0IntakeHeader_(cases,'A1:B1',['Ticket ID','Status']);
  gsP0IntakeHeader_(context,'A1:G1',GS_AI_INTAKE_HEADERS_);
  if(!String(form.getRange('E1').getDisplayValue()).includes('Your question')||!String(form.getRange('G1').getDisplayValue()).includes('Preferred reply language'))throw Error('Intake schema mismatch');
  if([form,tickets,cases,context].some(s=>s.getLastRow()>10000))throw Error('Intake capacity review required');
  if([form,tickets,cases].some(s=>s.getLastRow()<2))return;
  const folderId=props.getProperty('GS_AI_CONTEXT_FOLDER_ID');let folder=null;
  // Only use an explicitly configured dedicated owner-private destination folder (never the existing briefs folder).
  if(folderId){folder=DriveApp.getFolderById(folderId);gsP0IntakePrivate_(folder);}
  const index=tickets.getRange(2,1,tickets.getLastRow()-1,2).getDisplayValues(),statuses=cases.getRange(2,1,cases.getLastRow()-1,2).getDisplayValues();
  const countIds=new Map(),states=new Map();
  for(const [ticket] of index)countIds.set(ticket,(countIds.get(ticket)||0)+1);
  for(const [ticket,state] of statuses)states.set(ticket,states.has(ticket)?null:state);
  const done=new Set(context.getLastRow()>1?context.getRange(2,1,context.getLastRow()-1,1).getDisplayValues().flat():[]);
  let count=0;
  for(const [ticket,rowText] of index){
   if(count>=20)break;
   const row=Number(rowText),state=states.get(ticket);
   if(!/^GS-[A-Z0-9-]{4,64}$/.test(ticket)||countIds.get(ticket)!==1||done.has(ticket)||!Number.isInteger(row)||row<2||row>form.getLastRow()||!['RESEARCHING','HUMAN REQUIRED'].includes(state))continue;
   const raw=form.getRange(row,5).getDisplayValue();if(/\bTEST ONLY\b/i.test(raw))continue;
   const data=GS_INTAKE.parseIntake(raw);if(!data)continue;
   const langText=form.getRange(row,7).getDisplayValue();const language=/English|इंग्रजी|अंग्रेज़ी/i.test(langText)?'en':/Hindi|हिंदी|हिन्दी/i.test(langText)?'hi':'mr';
   const markdown=GS_INTAKE.intakeMarkdown(ticket,data,{replyLanguage:language});if(!markdown)continue;
   // The leading fixed Markdown heading prevents spreadsheet-formula interpretation.
   const link=gsP0IntakeContextFile_(folder,ticket,markdown);
   context.appendRow([ticket,state,language,markdown,link,new Date().toISOString(),'OWNER DE-IDENTIFICATION REQUIRED']);done.add(ticket);count++;
  }
  SpreadsheetApp.flush();
 }finally{lock.releaseLock();}
}
function gsP0StopIntakeContext(){for(const t of ScriptApp.getProjectTriggers())if(t.getHandlerFunction()==='gsP0BuildIntakeContexts')ScriptApp.deleteTrigger(t);}
