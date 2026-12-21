import { timingSafeEqual } from "node:crypto";

// GyanSetu verification-only callback. No messages, contacts or ticket data are read,
// stored, logged or sent in this bootstrap deployment.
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
export function POST() {
 // Fail closed until authentic Meta signatures and durable private intake are implemented.
 return reply("Message handling disabled",503);
}
