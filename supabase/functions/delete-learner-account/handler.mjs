// Server-only deletion boundary. The client never supplies a user identifier.
// Keep disabled until real OAuth, session revocation and cascade acceptance pass.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CONFIRM='DELETE_MY_GYANSETU_ACCOUNT';
export function createDeleteHandler({authenticate,revoke,erase,enabled=false,origin='https://gyansetuindia.org',now=()=>Math.floor(Date.now()/1000)}){
 const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const reply=(status,code)=>new Response(JSON.stringify({code}),{status,headers:{...cors,'Content-Type':'application/json'}});
 return async req=>{
  if(req.headers.get('origin')!==origin)return new Response(null,{status:403});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return reply(405,'method');
  if(!enabled)return reply(503,'disabled');
  const auth=req.headers.get('authorization')||'';
  if(!/^Bearer [A-Za-z0-9._-]+$/.test(auth)||auth.length>8192)return reply(401,'sign_in');
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return reply(415,'json_required');
  let body;try{
   // Limit streamed body, not just Content-Length (which can be absent).
   const reader=req.body?.getReader();if(!reader)return reply(400,'confirmation');
   const decoder=new TextDecoder();let text='',bytes=0;
   for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>256){await reader.cancel();return reply(413,'body_too_large')}text+=decoder.decode(value,{stream:true})}
   body=JSON.parse(text+decoder.decode());
  }catch{return reply(400,'confirmation')}
  if(!body||Object.keys(body).length!==1||body.confirmation!==CONFIRM)return reply(400,'confirmation');
  const token=auth.slice(7);
  try{
   const ctx=await authenticate(token);
   if(!ctx||!UUID.test(ctx.id)||ctx.anonymous!==false||ctx.role!=='authenticated'||ctx.subject!==ctx.id||!UUID.test(ctx.sessionId))return reply(401,'sign_in');
   // Shared project contains analytics identities. No self-deletion without explicit
   // server-assigned learner-only classification AND protected-subject check.
   if(ctx.learnerOnly!==true||ctx.protectedSubject!==false)return reply(403,'identity_not_eligible');
   // A refreshed token is NOT recent authentication. Require a fresh verified OAuth AMR.
   const seconds=now();
   if(!Array.isArray(ctx.amr)||!ctx.amr.some(a=>a?.method==='oauth'&&Number.isInteger(a.timestamp)&&a.timestamp<=seconds&&seconds-a.timestamp<=300))return reply(403,'reauthenticate');
   // Revoke refresh tokens first. Failure stops deletion. Already issued access tokens
   // may last until expiry; DB foreign-key cascade prevents recreating deleted preferences.
   await revoke(token);
   await erase(ctx.id);
   return reply(200,'deleted');
  }catch{return reply(503,'not_confirmed')}
 };
}
