// Read-only operator diagnostics. Run as a Vercel build command; do not expose as an HTTP handler.
// Never print configuration values, contact details, token values, provider responses or error stacks.
import {createHmac} from 'node:crypto';
import {probeSheet} from './oidc-probe.mjs';
const env=process.env;
const log=(path,stage)=>console.info('GS_PATH',path,stage);
const required=['META_WEBHOOK_VERIFY_TOKEN','META_APP_SECRET','META_WEBHOOK_TEST_MODE','GYANSETU_SHEETS_CONFIG','GS_LEDGER_URL','GS_LEDGER_HMAC','GS_TEST_PHONE_NUMBER_ID','GS_TEST_WABA_ID','GS_TEST_RECIPIENT','META_WHATSAPP_ACCESS_TOKEN','GS_WHATSAPP_TEST_DELIVERY'];
for(const key of required)log('CONFIG_'+key,env[key]?'PRESENT':'MISSING');
log('TEST_GATES',env.META_WEBHOOK_TEST_MODE==='1'&&env.GS_WHATSAPP_TEST_DELIVERY==='1'?'ENABLED':'DISABLED');
log('TEST_RECIPIENT_FORMAT',/^[1-9]\d{7,14}$/.test(env.GS_TEST_RECIPIENT??'')?'VALID':'INVALID');
async function meta(path,check){
 if(!env.META_WHATSAPP_ACCESS_TOKEN){log(path.includes('/subscribed_apps')?'META_WABA_SUBSCRIPTION':'META_TEST_NUMBER','MISSING_TOKEN');return}
 try{
  const result=await fetch('https://graph.facebook.com/v27.0/'+path,{headers:{Authorization:'Bearer '+env.META_WHATSAPP_ACCESS_TOKEN},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!result.ok){log(path.includes('/subscribed_apps')?'META_WABA_SUBSCRIPTION':'META_TEST_NUMBER','HTTP_'+result.status);return;}
  const data=await result.json();log(path.includes('/subscribed_apps')?'META_WABA_SUBSCRIPTION':'META_TEST_NUMBER',check(data)?'OK':'MISMATCH');
 }catch{log(path.includes('/subscribed_apps')?'META_WABA_SUBSCRIPTION':'META_TEST_NUMBER','UNAVAILABLE')}
}
async function ledger(){
 try {
  const secret=env.GS_LEDGER_HMAC??'';
  if(!/^[a-f0-9]{64}$/i.test(secret)){log('LEDGER','SECRET_FORMAT_INVALID');return;}
  const u=new URL(env.GS_LEDGER_URL??'');
  if(u.protocol!=='https:'||u.hostname!=='script.google.com'||!/^\/macros\/s\/[-\w]+\/exec$/.test(u.pathname)||u.search||u.hash||u.username||u.password||u.port){log('LEDGER','URL_FORMAT_INVALID');return;}
  // Unsupported action with no key cannot mutate any ledger entry. The expected rejection proves authenticated execution and sheet access.
  const data=JSON.stringify({action:'diagnostic_read_only'}),ts=Date.now(),sig=createHmac('sha256',secret).update(String(ts)+'\n'+data).digest('hex');
  let res=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ts,data,sig}),redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(12000)});
  if([301,302,303].includes(res.status)){
   const next=new URL(res.headers.get('location')??'',u);
   if(next.protocol!=='https:'||next.hostname!=='script.googleusercontent.com'||next.username||next.password||next.port){log('LEDGER','REDIRECT_UNEXPECTED');return;}
   res=await fetch(next,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
  }
  if(!res.ok){log('LEDGER','HTTP_'+res.status);return;}
  let value;try{value=await res.json()}catch{log('LEDGER','NOT_JSON');return}
  log('LEDGER',value?.error==='invalid operation'?'AUTH_AND_SCHEMA_OK':value?.error==='unauthorized'?'AUTH_REJECTED':value?.error==='ledger unavailable'?'SCHEMA_OR_ACCESS_ERROR':value?.error==='busy'?'BUSY':'UNEXPECTED_RESPONSE');
 }catch{log('LEDGER','UNAVAILABLE')}
}
async function sheets(){const v=await probeSheet(env.GYANSETU_SHEETS_CONFIG);log('GOOGLE_SHEETS',v.stage);}
const jobs=[ledger(),sheets()];
if(/^[0-9]{8,25}$/.test(env.GS_TEST_PHONE_NUMBER_ID??''))jobs.push(meta(env.GS_TEST_PHONE_NUMBER_ID+'?fields=id',data=>String(data.id)===env.GS_TEST_PHONE_NUMBER_ID));else log('META_TEST_NUMBER','ID_INVALID');
if(/^[0-9]{8,25}$/.test(env.GS_TEST_WABA_ID??''))jobs.push(meta(env.GS_TEST_WABA_ID+'/subscribed_apps',data=>Array.isArray(data.data)&&data.data.some(x=>String(x.whatsapp_business_api_data?.id)==='1204283815604468')));else log('META_WABA_SUBSCRIPTION','ID_INVALID');
await Promise.allSettled(jobs);
log('DONE','NO_MESSAGE_SENT');
