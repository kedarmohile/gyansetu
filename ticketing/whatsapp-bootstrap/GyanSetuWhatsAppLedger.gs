// Private owner-bound ledger for authenticated server-to-server requests only.
// No applicant question text. No tokens stored in cells. Never expose a public GET API.
const GS_LEDGER_HEADERS=['Event key','Kind','Sender','Reply draft','State','Expires UTC','Provider ID','Updated UTC'];
function gsP0InstallLedger(){
 const p=PropertiesService.getScriptProperties(),id=p.getProperty('GS_SPREADSHEET_ID');if(!id)throw Error('Install form triage first');
 const secret=p.getProperty('GS_LEDGER_HMAC');if(!secret||!/^[a-f0-9]{64}$/i.test(secret))throw Error('Set a random 32-byte hex GS_LEDGER_HMAC in Script Properties privately');
 const ss=SpreadsheetApp.openById(id);let sheet=ss.getSheetByName('WhatsApp Ledger');
 if(!sheet){sheet=ss.insertSheet('WhatsApp Ledger');sheet.getRange(1,1,1,GS_LEDGER_HEADERS.length).setValues([GS_LEDGER_HEADERS]);sheet.setFrozenRows(1);sheet.getRange('A:H').setNumberFormat('@');}
 else if(JSON.stringify(sheet.getRange('A1:H1').getDisplayValues()[0])!==JSON.stringify(GS_LEDGER_HEADERS))throw Error('Ledger schema mismatch');
}
function gsLedgerResponse_(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);}
function gsLedgerEqual_(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==64||b.length!==64)return false;let d=0;for(let i=0;i<64;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function gsLedgerDecode_(body,secret,now){
 if(typeof body!=='string'||body.length>20000||typeof secret!=='string'||!/^[a-f0-9]{64}$/i.test(secret))return null;
 try {const x=JSON.parse(body);if(!Number.isSafeInteger(x.ts)||Math.abs(now-x.ts)>120000||typeof x.data!=='string'||!/^([a-f0-9]{64})$/.test(x.sig))return null;
  const signature=Utilities.computeHmacSha256Signature(String(x.ts)+'\n'+x.data,secret).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');
  if(!gsLedgerEqual_(x.sig,signature))return null;const v=JSON.parse(x.data);return v&&typeof v==='object'?v:null;
 }catch{return null;}
}
function doPost(e){
 const p=PropertiesService.getScriptProperties();const req=gsLedgerDecode_(e?.postData?.contents,p.getProperty('GS_LEDGER_HMAC'),Date.now());if(!req)return gsLedgerResponse_({ok:false,error:'unauthorized'});
 const lock=LockService.getScriptLock();if(!lock.tryLock(5000))return gsLedgerResponse_({ok:false,error:'busy'});
 try {const ss=SpreadsheetApp.openById(p.getProperty('GS_SPREADSHEET_ID')),sheet=ss.getSheetByName('WhatsApp Ledger');
  if(!sheet||JSON.stringify(sheet.getRange('A1:H1').getDisplayValues()[0])!==JSON.stringify(GS_LEDGER_HEADERS)||sheet.getLastRow()>10000)return gsLedgerResponse_({ok:false,error:'ledger unavailable'});
  const rows=sheet.getLastRow()>1?sheet.getRange(2,1,sheet.getLastRow()-1,8).getDisplayValues():[];
  const result=gsLedgerApply_(sheet,rows,req,Date.now());SpreadsheetApp.flush();return gsLedgerResponse_(result);
 }catch{return gsLedgerResponse_({ok:false,error:'ledger unavailable'});}finally{lock.releaseLock();}
}
function gsLedgerApply_(sheet,rows,req,now){
 const ok=v=>({ok:true,...v}),bad=()=>({ok:false,error:'invalid operation'});const utc=new Date(now).toISOString();
 if(req.action==='deliveryByProvider'){
  if(!/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(req.providerId||''))return bad();
  const found=rows.filter(r=>r[6]===req.providerId);if(found.length!==1)return ok({state:'UNMATCHED'});
  req={...req,action:'delivery',key:found[0][0]};
 }
 if(!/^[a-f0-9]{64}$/.test(req.key||''))return bad();
 const matches=rows.map((r,i)=>({r,i:i+2})).filter(x=>x.r[0]===req.key);if(matches.length>1)return bad();const item=matches[0];
 const opted=s=>rows.some(r=>r[1]==='OPT_OUT'&&r[2]===s);
 if(req.action==='getLanguage'||req.action==='setLanguage'){
  if(!/^[1-9]\d{7,14}$/.test(req.sender||'')||(item&&(item.r[1]!=='LANGUAGE'||item.r[2]!==req.sender)))return bad();
  const allowed=['mr','hi','en'];
  const current=item&&allowed.includes(item.r[3])?item.r[3]:null;
  if(req.action==='getLanguage')return ok({language:current});
  if(!allowed.includes(req.language)||!Number.isSafeInteger(req.timestamp)||req.timestamp>now||req.timestamp<now-86400000||opted(req.sender))return bad();
  if(item&&Number(item.r[5])>=req.timestamp)return ok({language:current});
  const row=[req.key,'LANGUAGE',req.sender,req.language,'PREFERENCE',String(req.timestamp),'',utc];
  if(item)sheet.getRange(item.i,1,1,8).setValues([row]);else sheet.appendRow(row);
  return ok({language:req.language});
 }
 if(req.action==='enqueue'){
  if(item)return ok({state:'DUPLICATE'});
  if(!/^[1-9]\d{7,14}$/.test(req.sender||'')||typeof req.body!=='string'||req.body.length>1000||/^[=+\-@]/.test(req.body)||!Number.isSafeInteger(req.expiresAt))return bad();
  const opt=req.kind==='OPT_OUT';if(!opt&&req.kind!=='MESSAGE')return bad();
  const allowed=!opt&&!opted(req.sender)&&req.expiresAt>now&&req.expiresAt<=now+86400000&&!!req.body;
  const state=opt?'OPTED OUT':allowed?'READY NOT SENT':'SUPPRESSED';
  // One row is both durable receipt and outbox; no multi-row partial transaction.
  sheet.appendRow([req.key,req.kind,req.sender,allowed?req.body:'',state,String(req.expiresAt),'',utc]);return ok({state});
 }
 if(!item)return bad();const [key,kind,sender,body,state,expires,provider]=item.r;
 function write(s,p=provider){sheet.getRange(item.i,5,1,4).setValues([[s,expires,p,utc]]);return ok({state:s});}
 if(req.action==='claim'){
  if(state!=='READY NOT SENT')return ok({state});
  if(opted(sender)||Number(expires)<=now)return write('SUPPRESSED');
  write('SENDING');return ok({state:'CLAIMED',sender,body,expiresAt:Number(expires)});
 }
 if(req.action==='complete'){
  if(state!=='SENDING')return ok({state});
  if(req.outcome==='accepted'&&/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(req.providerId||''))return write('ACCEPTED',req.providerId);
  if(req.outcome==='rejected')return write('FAILED');
  return write('RECONCILE');
 }
 if(req.action==='delivery'){
  if(provider!==req.providerId||!provider)return bad();
  if(state==='DELIVERED')return ok({state});
  if(!['ACCEPTED','RECONCILE'].includes(state))return ok({state});
  if(req.outcome==='delivered'||req.outcome==='read')return write('DELIVERED');
  if(req.outcome==='failed')return write('FAILED');
  return ok({state});
 }
 return bad();
}

