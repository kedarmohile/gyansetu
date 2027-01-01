import {createHmac,createPrivateKey,sign} from 'node:crypto';
import {isIP} from 'node:net';
const allowed=new Set(['https://gyansetuindia.org','https://www.gyansetuindia.org','https://kedarmohile.github.io']);
const upstream='https://eojcvuizhvqlnoksjuur.supabase.co/functions/v1/gyansetu-traffic-ip-v1';
export function makeProof(headers,verification,secret,now=Date.now()){
 const raw=headers['x-forwarded-for'];
 // Vercel overwrites this header at its own edge. No client-body or alternate forwarded header fallback.
 if(typeof raw!=='string'||!isIP(raw))return null;
 const ip=isIP(raw)===6?new URL('http://['+raw+']/').hostname.slice(1,-1):raw;
 const day=new Date(now+19800000).toISOString().slice(0,10);
 const ua=String(headers['user-agent']||'').slice(0,512);
 if(!verification&&/bot\b|crawler|spider|headlesschrome|curl\/|wget\/|python-requests/i.test(ua))return null;
 const digest=(kind,value)=>createHmac('sha256',secret).update(day+':'+kind+':'+value).digest('hex');
 const country=/^[A-Z]{2}$/.test(headers['x-vercel-ip-country']||'')?headers['x-vercel-ip-country']:'ZZ';
 const safe=(v)=>{try{const t=decodeURIComponent(String(v||'')).normalize('NFC').trim();return t.length<=80&&/^[\p{L}\p{N} .'-]+$/u.test(t)?t:'unknown'}catch{return 'unknown'}};
 return {day,ts:now,ip:digest('ip',ip),combined:digest('ip-browser',ip+'\0'+ua),country,region:safe(headers['x-vercel-ip-country-region']),city:safe(headers['x-vercel-ip-city']),verification};
}
export default async function handler(req,res){
 const origin=req.headers.origin;
 if(!allowed.has(origin))return res.status(403).end();
 res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','content-type');res.setHeader('Vary','Origin');res.setHeader('Cache-Control','no-store');
 if(req.method==='OPTIONS')return res.status(204).end();
 if(req.method!=='POST')return res.status(405).end();
 if(Number(req.headers['content-length']||0)>128)return res.status(413).end();
 try{
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
   if(!body||Object.keys(body).length!==1||typeof body.verification!=='boolean')return res.status(400).end();
   if(!process.env.GS_RELAY_IP_HMAC||!process.env.GS_RELAY_SIGNING_KEY)return res.status(503).end();
   const proof=makeProof(req.headers,body.verification,Buffer.from(process.env.GS_RELAY_IP_HMAC,'base64'));
   if(!proof)return res.status(204).end();
   const payload=JSON.stringify(proof);
   const key=createPrivateKey({key:Buffer.from(process.env.GS_RELAY_SIGNING_KEY,'base64'),format:'der',type:'pkcs8'});
   const signature=sign(null,Buffer.from(payload),key).toString('base64');
   const r=await fetch(upstream,{method:'POST',headers:{'Content-Type':'application/json','x-gs-relay-signature':signature},body:payload,signal:AbortSignal.timeout(5000)});
   return res.status(r.ok?204:503).end();
 }catch{return res.status(503).end();}
}
