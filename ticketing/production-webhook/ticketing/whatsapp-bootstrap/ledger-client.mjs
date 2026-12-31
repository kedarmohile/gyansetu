import {createHmac} from 'node:crypto';
// Authenticated owner-ledger bridge. Configure URL and shared key privately in Vercel.
export async function ledgerCall({url,secret,request,fetchImpl=globalThis.fetch,now=Date.now()}){
 if(typeof secret!=='string'||!/^[a-f0-9]{64}$/i.test(secret))throw Error('ledger configuration missing');
 const endpoint=new URL(url);if(endpoint.protocol!=='https:'||endpoint.hostname!=='script.google.com'||!/^\/macros\/s\/[-\w]+\/exec$/.test(endpoint.pathname)||endpoint.search||endpoint.hash||endpoint.username||endpoint.password||endpoint.port)throw Error('invalid ledger URL');
 // Sign ASCII-only JSON for consistent text encoding across Node and Apps Script.
 const data=JSON.stringify(request).replace(/[\u007f-\uffff]/g,ch=>'\\u'+ch.charCodeAt(0).toString(16).padStart(4,'0'));const sig=createHmac('sha256',secret).update(String(now)+'\n'+data).digest('hex');
 // Apps Script ContentService uses a Google-hosted 302. Follow only the expected host, as GET, no request body or credentials.
 const first=await fetchImpl(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ts:now,data,sig}),redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(12000)});
 let response=first;
 if([301,302,303].includes(first.status)){const redirect=new URL(first.headers.get('location')??'',endpoint);if(redirect.protocol!=='https:'||redirect.hostname!=='script.googleusercontent.com'||redirect.username||redirect.password||redirect.port)throw Error('unexpected ledger redirect');response=await fetchImpl(redirect,{method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});}
 if(!response.ok)throw Error('ledger unavailable');let v;try{v=await response.json();}catch{throw Error('ledger unavailable');}if(v?.ok!==true)throw Error('ledger rejected operation');return v;
}

