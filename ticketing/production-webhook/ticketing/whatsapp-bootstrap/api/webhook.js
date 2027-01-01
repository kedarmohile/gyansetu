import { createHmac, timingSafeEqual } from "node:crypto";
import { probeSheet } from "../oidc-probe.mjs";
import { runConfiguredTest } from "../test-runtime.mjs";
import { runConfiguredProduction } from "../production-runtime.mjs";

// GyanSetu callback bootstrap. The signed dashboard test mode parses and discards
// events without storing or logging personal information or replying to users. Never enable it for live traffic.
const headers = {"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8"};
const reply = (text,status=200) => new Response(text,{status,headers});
function matches(a,b) {
 if(typeof a!=="string"||typeof b!=="string"||!b||a.length>512) return false;
 const x=Buffer.from(a),y=Buffer.from(b);
 return x.length===y.length && timingSafeEqual(x,y);
}
export function GET(req) {
 const params=new URL(req.url).searchParams;
 if(!params.has("hub.mode")) return reply(process.env.GS_WHATSAPP_PRODUCTION_INBOUND==="1"?"GyanSetu webhook — inbound service mode configured":"GyanSetu webhook — strict Sheets authentication test v2; live messaging disabled");
 const token=process.env.META_WEBHOOK_VERIFY_TOKEN;
 if(!token) return reply("Temporarily unavailable",503);
 const challenge=params.get("hub.challenge");
 if(params.getAll("hub.mode").length!==1||params.getAll("hub.verify_token").length!==1||params.getAll("hub.challenge").length!==1||params.get("hub.mode")!=="subscribe"||!matches(params.get("hub.verify_token"),token)||!challenge||!/^[0-9]{1,100}$/.test(challenge)) return reply("Forbidden",403);
 return reply(challenge);
}
export async function POST(req) {
 console.info("GS_PATH","CALLBACK_POST_RECEIVED");
 // Production mode is separate and disabled unless deliberately configured.
 const secret=process.env.META_APP_SECRET;
 const production=process.env.GS_WHATSAPP_PRODUCTION_INBOUND==="1";
 const testMode=process.env.META_WEBHOOK_TEST_MODE==="1";
 if(production&&(testMode||process.env.GS_WHATSAPP_TEST_DELIVERY==="1"))return reply("Message handling disabled",503);
 if((!testMode&&!production)||!secret) {console.info("GS_PATH","CALLBACK_GATE_DISABLED");return reply("Message handling disabled",503);}
 const signature=req.headers.get("x-hub-signature-256");
 if(!signature||!/^sha256=[0-9a-f]{64}$/.test(signature)) {console.info("GS_PATH","CALLBACK_SIGNATURE_MISSING");return reply("Forbidden",403);}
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
 if(!matches(signature,expected)) {console.info("GS_PATH","CALLBACK_SIGNATURE_REJECTED");return reply("Forbidden",403);}
 console.info("GS_PATH","CALLBACK_SIGNATURE_OK");
 let event;
 try {event=JSON.parse(raw.toString("utf8"));} catch {return reply("Bad request",400);}
 if(event?.object!=="whatsapp_business_account"||!Array.isArray(event.entry)||!event.entry.length) return reply("Bad request",400);
 // Both modes accept only authenticated messages events. Test mode also requires a Sheets header probe.
 if(!event.entry.some(e=>Array.isArray(e?.changes)&&e.changes.some(c=>c?.field==="messages"))) {
  console.info("GS_SHEETS_PROBE","NOT_MESSAGES");
  return reply("Expected a messages test event",400);
 }
 if(production){
  try{const outcome=await runConfiguredProduction(event);console.info("GS_PRODUCTION_INBOUND",outcome.processed??0,outcome.accepted??0,outcome.uncertain??0);return reply("INBOUND_OK");}
  catch{console.info("GS_PRODUCTION_INBOUND","UNAVAILABLE");return reply("Temporarily unavailable",503);}
 }
 const config=process.env.GYANSETU_SHEETS_CONFIG;
 if(!config) {
  console.info("GS_SHEETS_PROBE","CONFIG_MISSING");
  return reply("Authentication check pending",503);
 }
 const result=await probeSheet(config);
 console.info("GS_SHEETS_PROBE",result.stage);
 if(!result.ok)return reply("Authentication check pending",503);
 if(process.env.GS_WHATSAPP_TEST_DELIVERY==="1"){
  try {const result=await runConfiguredTest(event); console.info("GS_TEST_DELIVERY",result.processed??0,result.accepted??0,result.uncertain??0);}
  catch {console.info("GS_TEST_DELIVERY","UNAVAILABLE");return reply("Test workflow unavailable",503);}
 }
 console.info("GS_PATH","CALLBACK_COMPLETED");
 return reply("SHEETS_AUTH_OK");
}


