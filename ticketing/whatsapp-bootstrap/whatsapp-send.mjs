// Official Meta test-number transport, deliberately no production option here.
// Accept only a durable claimed row, an explicit allowlisted recipient, active user-initiated window and test flag.
import {normalizePhone} from './routing.mjs';
export async function sendTestText({claim,phoneNumberId,accessToken,allowedRecipient,testEnabled=false,apiVersion='v27.0',now=Date.now(),fetchImpl=globalThis.fetch}){
 if(!testEnabled||claim?.state!=='CLAIMED'||!/^[0-9]{8,25}$/.test(phoneNumberId??'')||!/^v\d{1,2}\.0$/.test(apiVersion)||typeof accessToken!=='string'||!accessToken||/\s/.test(accessToken))return {outcome:'rejected',diagnostic:'preflight_config'};
 const sender=normalizePhone(claim.sender),allowed=normalizePhone(allowedRecipient);if(!sender||!allowed||sender!==allowed||!Number.isSafeInteger(claim.expiresAt)||claim.expiresAt<=now||claim.expiresAt>now+86400000||typeof claim.body!=='string'||!claim.body||claim.body.length>1000)return {outcome:'rejected',diagnostic:'preflight_claim'};
 try{
  const r=await fetchImpl(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,{method:'POST',headers:{Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',recipient_type:'individual',to:sender,type:'text',text:{preview_url:false,body:claim.body}}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(r.status>=400&&r.status<500){
   // Never log provider text, headers, payloads or identifiers. Codes only.
   let errorCode=null,subcode=null;try{const e=(await r.json())?.error; if(Number.isSafeInteger(e?.code)&&e.code>=0&&e.code<=9999999)errorCode=e.code;if(Number.isSafeInteger(e?.error_subcode)&&e.error_subcode>=0&&e.error_subcode<=9999999)subcode=e.error_subcode;}catch{}
   return {outcome:'rejected',diagnostic:'meta_4xx',httpStatus:r.status,errorCode,subcode};
  }
  if(!r.ok)return {outcome:'ambiguous'};
  const body=await r.json();const id=body.messages?.[0]?.id;if(!/^wamid\.[A-Za-z0-9_+=/.-]{1,250}$/.test(id??''))return {outcome:'ambiguous'};return {outcome:'accepted',providerId:id};
 }catch{return {outcome:'ambiguous'};}
}
