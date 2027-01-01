// Owner-only analytics report. The Supabase Auth server validates the caller's session.
const origin="https://gyansetuindia.org";
const OWNER="dnyansetu5@gmail.com";
Deno.serve(async(req)=>{
  if(req.headers.get("origin")!==origin)return new Response(null,{status:403});
  const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST,OPTIONS","Access-Control-Allow-Headers":"authorization,apikey,content-type","Cache-Control":"no-store","Vary":"Origin","Content-Type":"application/json"};
  const send=(status,body)=>new Response(body===undefined?null:JSON.stringify(body),{status,headers});
  if(req.method==="OPTIONS")return send(204);
  if(req.method!=="POST")return send(405,{error:"Method not allowed"});
  const bearer=req.headers.get("authorization");
  if(!bearer||!bearer.startsWith("Bearer ")||bearer.length>8192)return send(401,{error:"Sign in required"});
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service)return send(503,{error:"Report unavailable"});
  try{
    const auth=await fetch(url+"/auth/v1/user",{headers:{"apikey":anon,"Authorization":bearer}});
    if(!auth.ok)return send(401,{error:"Sign in again"});
    const user=await auth.json();
    if(typeof user.email!=="string"||user.email.toLowerCase()!==OWNER||!user.email_confirmed_at||
      !(user.app_metadata?.provider==="google"||user.app_metadata?.providers?.includes("google")))return send(403,{error:"This Google account is not authorized"});
    const raw=await req.text();if(raw.length>64)return send(400,{error:"Invalid date range"});
    const body=JSON.parse(raw);
    if(!body||Object.keys(body).length!==1||![1,7,30,90].includes(body.days))return send(400,{error:"Invalid date range"});
    const result=await fetch(url+"/rest/v1/rpc/gyansetu_traffic_report_v3",{method:"POST",headers:{"apikey":service,"Authorization":"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({p_days:body.days})});
    if(!result.ok)return send(503,{error:"Report unavailable"});
    const report=await result.json();
    // Unique collection was launched on Jan 1 in the database's IST reporting timezone.
    report.uniqueAvailableSince="2027-01-01";
    try{
      const ip=await fetch(url+"/rest/v1/rpc/gyansetu_traffic_ip_report_v1",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({p_days:body.days})});
      if(ip.ok){const details=await ip.json();report.ipMeasurement=details.ipMeasurement;report.geography=details.geography;}
    }catch{}
    return send(200,report);
  }catch{return send(503,{error:"Report unavailable"});}
});