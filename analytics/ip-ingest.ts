const publicKey="MCowBQYDK2VwAyEAGPjc0507IE8+RL1nmBOJwKNSj5wBdRlDMTYjhyOi/Nw=";
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
Deno.serve(async(req)=>{
 const send=(status)=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
 if(req.method!=="POST")return send(405);
 if(Number(req.headers.get("content-length")||0)>1024)return send(413);
 const signature=req.headers.get("x-gs-relay-signature");
 if(!signature||!/^[A-Za-z0-9+/]{86}==$/.test(signature))return send(401);
 try{
  const raw=await req.text();if(raw.length>1024)return send(413);
  const key=await crypto.subtle.importKey("spki",decode(publicKey),"Ed25519",false,["verify"]);
  if(!await crypto.subtle.verify("Ed25519",key,decode(signature),new TextEncoder().encode(raw)))return send(403);
  const p=JSON.parse(raw),day=new Date(Date.now()+19800000).toISOString().slice(0,10);
  if(!p||Object.keys(p).length!==8||p.day!==day||typeof p.ts!=="number"||Math.abs(Date.now()-p.ts)>60000||!(/^[a-f0-9]{64}$/.test(p.ip)&&/^[a-f0-9]{64}$/.test(p.combined))||!(/^[A-Z]{2}$/.test(p.country))||typeof p.region!=="string"||p.region.length>80||typeof p.city!=="string"||p.city.length>80||typeof p.verification!=="boolean")return send(400);
  const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),url=Deno.env.get("SUPABASE_URL");if(!service||!url)return send(503);
  const r=await fetch(url+"/rest/v1/rpc/gyansetu_traffic_ip_increment_v1",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({p_day:p.day,p_ip:p.ip,p_combined:p.combined,p_country:p.country,p_region:p.region,p_city:p.city,p_verification:p.verification})});
  return send(r.ok&&await r.json()===true?204:429);
 }catch{return send(400);}
});
