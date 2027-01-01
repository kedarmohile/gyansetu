// Dormant, provider-neutral gate. No runtime imports, network requests, or logging.
// A future transport must implement verified Meta media retrieval and a vetted
// transcription provider, and enforce the caller's AbortSignal.
import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
const digits=s=>typeof s==='string'&&/^\d{8,25}$/.test(s);
const wamid=s=>typeof s==='string'&&/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(s);
const senderId=s=>typeof s==='string'&&/^\d{8,15}$/.test(s);
const langs=new Set(['mr','hi','en']);
const limit=2*1024*1024; // Deliberately stricter local resource ceiling.
const MIME='audio/ogg';
const same=(a,b)=>a.length===b.length&&timingSafeEqual(a,b);
const invalid=()=>({state:'TEXT_FALLBACK'});
const statuses=['TEXT_FALLBACK','CONSENT_REQUIRED','CONFIRM_TRANSCRIPT'];
function validDigest(s){return typeof s==='string'&&/^[A-Za-z0-9+/]{43}=$/.test(s)&&Buffer.from(s,'base64').length===32;}
export function readVerifiedVoice({raw,signature,appSecret,wabaId,phoneNumberId,now=Date.now()}){
 if(!Buffer.isBuffer(raw)||raw.length>256*1024||typeof appSecret!=='string'||appSecret.length<32||!/^sha256=[a-f0-9]{64}$/i.test(signature??'')||!digits(wabaId)||!digits(phoneNumberId))return [];
 const actual=createHmac('sha256',appSecret).update(raw).digest();
 if(!same(actual,Buffer.from(signature.slice(7),'hex')))return [];
 try{
  const payload=JSON.parse(raw);if(payload.object!=='whatsapp_business_account'||!Array.isArray(payload.entry))return [];
  const records=[];
  for(const e of payload.entry){if(e.id!==wabaId||!Array.isArray(e.changes))continue;
   for(const c of e.changes){if(c.field!=='messages'||c.value?.metadata?.phone_number_id!==phoneNumberId||!Array.isArray(c.value.messages))continue;
    for(const m of c.value.messages){const a=m.audio,t=Number(m.timestamp)*1000;
     if(m.type!=='audio'||!senderId(m.from)||!wamid(m.id)||!digits(a?.id)||!validDigest(a?.sha256)||!['audio/ogg','audio/ogg; codecs=opus'].includes(a?.mime_type)||!Number.isSafeInteger(t)||t>now||now-t>300000)continue;
     records.push(Object.freeze({sender:m.from,messageId:m.id,mediaId:a.id,digest:a.sha256,phoneNumberId,wabaId,timestamp:t}));
    }
   }
  }
  return records.length<=8?records:[];
 }catch{return [];}
}
export async function withVoiceConsent({raw,signature,appSecret,wabaId,phoneNumberId,language,verifyConsent,claimOnce,download,transcribe,now=Date.now(),timeoutMs=8000}){
 if(!langs.has(language)||![verifyConsent,claimOnce,download,transcribe].every(x=>typeof x==='function'))return invalid();
 const records=readVerifiedVoice({raw,signature,appSecret,wabaId,phoneNumberId,now});if(records.length!==1)return invalid();
 const r=records[0],controller=new AbortController();
 let timer;const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('deadline'));},Math.min(8000,Math.max(1,Number.isFinite(timeoutMs)?timeoutMs:8000)))});
 const run=async()=>{
  // Consent authority must independently verify adult/guardian authorization and
  // an explicit single-message voice-processing opt-in; caller checkbox is insufficient.
  const consent=await verifyConsent(r,controller.signal);
  if(controller.signal.aborted||consent?.approved!==true||consent?.adultVerified!==true||consent?.sender!==r.sender||consent?.messageId!==r.messageId||consent?.phoneNumberId!==r.phoneNumberId||consent?.wabaId!==r.wabaId||!Number.isSafeInteger(consent.expiresAt)||consent.expiresAt<=now||consent.expiresAt>now+300000)return {state:'CONSENT_REQUIRED'};
  if((await claimOnce(r,controller.signal))!==true||controller.signal.aborted)return invalid();
  // The transport may only supply the signed media ID; never accept arbitrary URLs.
  const media=await download(r.mediaId,controller.signal);
  if(controller.signal.aborted||media?.mime!==MIME||!media?.chunks?.[Symbol.asyncIterator])return invalid();
  const buf=Buffer.alloc(limit);let used=0;
  try{
   for await(const chunk of media.chunks){if(controller.signal.aborted||!(chunk instanceof Uint8Array)||chunk.byteLength>limit-used)return invalid();buf.set(chunk,used);used+=chunk.byteLength;}
   if(used<4||buf.subarray(0,4).toString('ascii')!=='OggS'||!same(createHash('sha256').update(buf.subarray(0,used)).digest(),Buffer.from(r.digest,'base64')))return invalid();
   if(controller.signal.aborted)return invalid();
   // No identifiers or consent evidence go to speech processor.
   const result=await transcribe({audio:buf.subarray(0,used),mime:MIME,language,signal:controller.signal});
   if(controller.signal.aborted||typeof result?.text!=='string'||result.text.length>600)return invalid();
   const text=result.text.normalize('NFC').replace(/[\u0000-\u001f\u007f]/g,' ').trim();
   // Never execute text or reply automatically: learner must explicitly confirm.
   return text?{state:'CONFIRM_TRANSCRIPT',text}:invalid();
  }finally{buf.fill(0)}
 };
 try{const result=await Promise.race([run(),timeout]);return statuses.includes(result?.state)?result:invalid();}
 catch{return invalid()}finally{clearTimeout(timer);controller.abort();}
}
