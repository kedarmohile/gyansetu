// Public, bounded aggregate counter; never records a visitor identifier or raw URL.
const allowedOrigins = new Set(["https://gyansetuindia.org","https://www.gyansetuindia.org","https://kedarmohile.github.io"]);
const pages = new Set(["home","guidance","fees","opportunities","international","journeys","institutions-programmes","institutions-directory","career:science","career:commerce","career:arts","career:after10","career:after12","career:fyjc-admission","career:polytechnic","career:doctor","career:pilot","career:engineer","career:collector-professor","career:collector","career:professor","career:nurse","career:law","career:ca","career:scientist","career:architecture-design","career:veterinary","career:jee","career:neet","career:mhtcet","career:cuet","career:upsc","career:mpsc","career:ssc","career:defence","career:bank","career:railway","career:police","career:college","career:scholarship","career:abroad","career:funding","career:bsc-agri","career:soil","career:agritech","career:farming","career:dairy","career:business","career:startup","career:export","career:food","career:machinery","career:iti","career:jobs","career:resume","career:interview","career:english","career:genai","career:digital","career:adult","career:teacher","career:parent","career:career-change","career:hotel","career:tourism","career:adventure-career","career:merchant-navy","career:chef","career:events","career:cabin-crew","career:business-setup","career:tech-startup","career:iit","career:iim","career:phd","career:net","career:military","career:computer-science","career:civil-engineering","career:mechanical-engineering","career:electronics-engineering","career:ai-data-science"]);
const langs = new Set(["en","mr","hi","unknown"]);
const sources = new Set(["direct-or-unknown","internal","search","whatsapp","qr","other-referral","verification"]);
Deno.serve(async (req) => {
  const origin=req.headers.get("origin") || "";
  if (!allowedOrigins.has(origin)) return new Response(null,{status:403});
  const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST,OPTIONS","Access-Control-Allow-Headers":"authorization,apikey,content-type","Vary":"Origin","Cache-Control":"no-store"};
  const respond=(status)=>new Response(null,{status,headers});
  if(req.method==="OPTIONS")return respond(204);
  if(req.method!=="POST")return respond(405);
  // Supabase gateway verifies the public anon JWT before forwarding.
  if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return respond(415);
  if(Number(req.headers.get("content-length")||0)>512)return respond(413);
  try{
    const raw=await req.text();
    if(raw.length>512)return respond(413);
    const v=JSON.parse(raw);
    if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==4||typeof v.unique!=="boolean"||
       !pages.has(v.page)||!langs.has(v.language)||!sources.has(v.source))return respond(400);
    const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const url=Deno.env.get("SUPABASE_URL");
    if(!key||!url)return respond(503);
    const reply=await fetch(url+"/rest/v1/rpc/gyansetu_traffic_increment_v2",{
      method:"POST",headers:{"apikey":key,"Authorization":"Bearer "+key,"Content-Type":"application/json"},
      body:JSON.stringify({p_page:v.page,p_language:v.language,p_source:v.source,p_unique:v.unique})
    });
    if(!reply.ok)return respond(503);
    return respond((await reply.json())===true?204:429);
  }catch{return respond(400);}
});