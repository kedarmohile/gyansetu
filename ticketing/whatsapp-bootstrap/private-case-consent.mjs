// Server-side verifier for evidence signed by an independently authenticated
// owner/identity/consent authority. No proof issuer, public endpoint or live hook.
import {createPublicKey,verify,createHash} from 'node:crypto';
import {normalizePhone} from './routing.mjs';
const DAY=86400000;
const id=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const int=v=>Number.isSafeInteger(v)&&v>=0;
const fields=new Set(['eventId','authorityId','ticketId','sender','caseRevision','grantVersion','verificationMethod','adultVerified','consentConfirmed','verifiedAt','consentedAt','expiresAt','purpose']);
const methods=new Set(['OWNER_VERIFIED_ADULT','VERIFIED_ACCOUNT_BINDING']);
const purpose='private_whatsapp_case_guidance';
const exact=v=>v&&typeof v==='object'&&Object.keys(v).length===fields.size&&Object.keys(v).every(k=>fields.has(k));
function valid(e,now){
 return int(now)&&exact(e)&&id(e.eventId)&&typeof e.authorityId==='string'&&/^[a-z][a-z0-9-]{5,63}$/.test(e.authorityId)&&typeof e.ticketId==='string'&&/^GS-[A-Z0-9-]{4,64}$/.test(e.ticketId)&&!!e.sender&&normalizePhone(e.sender)===e.sender&&int(e.caseRevision)&&e.caseRevision>0&&int(e.grantVersion)&&e.grantVersion>0&&methods.has(e.verificationMethod)&&e.adultVerified===true&&e.consentConfirmed===true&&e.purpose===purpose&&int(e.verifiedAt)&&int(e.consentedAt)&&int(e.expiresAt)&&e.verifiedAt<=now&&e.consentedAt>=e.verifiedAt&&e.consentedAt<=now&&e.expiresAt>now&&e.expiresAt<=e.verifiedAt+DAY;
}
// Canonical versioned payload. Only signed scalar claims, not raw identity
// documents, raw questions, contact history or identity evidence.
export function consentEvidenceBytes(e){
 return Buffer.from(JSON.stringify(['GS-PRIVATE-CONSENT-v1',e.eventId,e.authorityId,e.ticketId,e.sender,e.caseRevision,e.grantVersion,e.verificationMethod,e.adultVerified,e.consentConfirmed,e.verifiedAt,e.consentedAt,e.expiresAt,e.purpose]),'utf8');
}
// Requires independently vetted authority public key supplied from trusted
// server config. Never trust a key, signature claim or sender from a form/user.
export function verifyPrivateCaseConsent({evidence,signature,authorities,now=Date.now()}={}){
 if(!valid(evidence,now)||typeof signature!=='string'||!/^[a-f0-9]{128}$/.test(signature)||!authorities||!Object.hasOwn(authorities,evidence.authorityId))return null;
 try{
  const key=createPublicKey(authorities[evidence.authorityId]);
  if(key.asymmetricKeyType!=='ed25519'||!verify(null,consentEvidenceBytes(evidence),key,Buffer.from(signature,'hex')))return null;
  return Object.freeze({
   caseRevision:evidence.caseRevision,
   grant:Object.freeze({grantId:createHash('sha256').update(JSON.stringify(['GS-PRIVATE-CONSENT-GRANT-v1',evidence.authorityId,evidence.eventId])).digest('hex'),ticketId:evidence.ticketId,sender:evidence.sender,grantVersion:evidence.grantVersion,verificationMethod:evidence.verificationMethod,adultVerified:true,consentConfirmed:true,verifiedAt:evidence.verifiedAt,consentedAt:evidence.consentedAt,expiresAt:evidence.expiresAt,revokedAt:null})
  });
 }catch{return null}
}
// Store must transactionally verify current case revision, sender, active
// consent, opt-out status, and reject duplicate/old grant versions before
// insertion. This is intentionally not a grant issuance or identity service.
