import { createHmac, timingSafeEqual } from "node:crypto";
import { probeSheet } from "../oidc-probe.mjs";

// GyanSetu callback bootstrap. The signed dashboard test mode parses and discards
// events without storing, logging or replying. Never enable it for live traffic.
const headers = {"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8"};
const reply = (text,status=200) => new Response(text,{status,headers});
function matches(a,b) {
 if(typeof a!=="string"||typeof b!=="string"||!b||a.length>512) return false;
 const x=Buffer.from(a),y=Buffer.from(b);
 return x.length===y.length && timingSafeEqual(x,y);
}
export function GET(req) {
 const params=new URL(req.url).searchParams;
 if(!params.has("hub.mode")) return reply("GyanSetu webhook bootstrap — message handling disabled");
 const token=process.env.META_WEBHOOK_VERIFY_TOKEN;
 if(!token) return reply("Temporarily unavailable",503);
 const challenge=params.get("hub.challenge");
 if(params.getAll("hub.mode").length!==1||params.getAll("hub.verify_token").length!==1||params.getAll("hub.challenge").length!==1||params.get("hub.mode")!=="subscribe"||!matches(params.get("hub.verify_token"),token)||!challenge||!/^[0-9]{1,100}$/.test(challenge)) return reply("Forbidden",403);
 return reply(challenge);
}
export async function POST(req) {
 // This is an explicit dashboard-test-only mode; production must use durable intake.
 const secret=process.env.META_APP_SECRET;
 if(process.env.META_WEBHOOK_TEST_MODE!=="1"||!secret) return reply("Message handling disabled",503);
 const signature=req.headers.get("x-hub-signature-256");
 if(!signature||!/^sha256=[0-9a-f]{64}$/.test(signature)) return reply("Forbidden",403);
 const reader=req.body?.getReader();
 if(!reader) return reply("Bad request",400);
 const parts=[];let size=0;
 try {
  while(true){
   const {done,value}=await reader.read();if(done)break;
   size+=value.byteLength;
   if(size>256*1024){await reader.cancel();return reply("Payload too large",413);}
   parts.push(Buffer.from(value));
  }
 } catch {return reply("Bad request",400);}
 const raw=Buffer.concat(parts);
 const expected="sha256="+createHmac("sha256",secret).update(raw).digest("hex");
 if(!matches(signature,expected)) return reply("Forbidden",403);
 let event;
 try {event=JSON.parse(raw.toString("utf8"));} catch {return reply("Bad request",400);}
 if(event?.object!=="whatsapp_business_account"||!Array.isArray(event.entry)||!event.entry.length) return reply("Bad request",400);
 // Only a signed dashboard-test event may trigger a header-only authentication diagnostic.
 if(process.env.GYANSETU_SHEETS_CONFIG && event.entry.some(e=>Array.isArray(e?.changes)&&e.changes.some(c=>c?.field==="messages"))) {
  const result=await probeSheet(process.env.GYANSETU_SHEETS_CONFIG);
  console.info("GS_SHEETS_PROBE",result.stage);
  if(!result.ok)return reply("Authentication check pending",503);
  return reply("SHEETS_AUTH_OK");
 }
 // Signed dashboard test acknowledged; no message body or sender retained.
 return reply("EVENT_RECEIVED");
}

