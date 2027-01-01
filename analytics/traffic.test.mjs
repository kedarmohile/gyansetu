import test from 'node:test';
import assert from 'node:assert/strict';
import {buildEvent,report,OPT_OUT} from '../assets/gyansetu-traffic-v1.mjs';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const h='https://gyansetuindia.org';
test('records approved public routes and validated career only',()=>{
 assert.deepEqual(buildEvent(h+'/journeys/?path=pilot&lang=hi&pin=416507&query=secret','','mr'),{page:'career:pilot',language:'hi',source:'direct-or-unknown'});
 assert.equal(buildEvent(h+'/journeys/?path=private-name','','mr').page,'journeys');
 for(const id of ["science","commerce","arts","after10","after12","fyjc-admission","polytechnic","doctor","pilot","engineer","collector-professor","collector","professor","nurse","law","ca","scientist","architecture-design","veterinary","jee","neet","mhtcet","cuet","upsc","mpsc","ssc","defence","bank","railway","police","college","scholarship","abroad","funding","bsc-agri","soil","agritech","farming","dairy","business","startup","export","food","machinery","iti","jobs","resume","interview","english","genai","digital","adult","teacher","parent","career-change","hotel","tourism","adventure-career","merchant-navy","chef","events","cabin-crew","business-setup","tech-startup","iit","iim","phd","net","military","computer-science","civil-engineering","mechanical-engineering","electronics-engineering","ai-data-science"]){
  assert.equal(buildEvent(h+'/journeys/?path=profile-'+id,'','en').page,'career:'+id);
  assert.equal(buildEvent(h+'/journeys/?path='+id,'','en').page,'career:'+id);
  assert.equal(buildEvent(h+'/journeys/?path=content-'+id+'-overview','','en').page,'career:'+id);
 }
 assert.equal(buildEvent(h+'/journeys/?path=profile-private-name','','en').page,'journeys');
 assert.equal(buildEvent(h+'/institutions/directory.html?kind=school','','en').page,'institutions-directory');
 assert.equal(buildEvent('https://kedarmohile.github.io/gyansetu/index.html','','en').page,'home');
 for(const p of ['/privacy.html','/data-deletion.html','/dashboard.html','/terms.html','/owner'])assert.equal(buildEvent(h+p,'','en'),null);
 assert.equal(buildEvent('https://not-gyansetu.example/index.html','','en'),null);
});
test('only broad referral classes; strip all other parameters',()=>{
 for(const [ref,source] of [[h+'/guide.html?secret=1','internal'],['https://www.google.co.in/search?q=private','search'],['https://wa.me/123456789','whatsapp'],['https://some.site/path/private','other-referral']])assert.equal(buildEvent(h+'/',ref,'en').source,source);
 assert.equal(buildEvent(h+'/?utm_source=qr','','en').source,'qr');
 assert.equal(buildEvent(h+'/?utm_source=whatsapp','','en').source,'whatsapp');
 assert.equal(buildEvent(h+'/?analytics_test=1','','en').source,'verification');
});
test('preferences, bots, untracked pages, unavailable storage and offline do not interfere',async()=>{
 let calls=0;
 const input={href:h+'/',referrer:'',documentLang:'en',storage:{getItem:()=>null},nav:{},fetcher:async()=>{calls++}};
 for(const nav of [{globalPrivacyControl:true},{doNotTrack:'1'},{webdriver:true}])assert.equal(await report({...input,nav}),false);
 assert.equal(await report({...input,storage:{getItem:k=>{assert.equal(k,OPT_OUT);return '1'}}}),false);
 assert.equal(await report({...input,href:h+'/privacy.html'}),false);
 assert.equal(await report({...input,storage:{getItem:()=>{throw Error('blocked')}}}),false);
 assert.equal(calls,0);
 assert.equal(await report({...input,fetcher:async()=>{throw Error('offline')}}),false);
});
test('network payload has exactly four fields and does not transmit browser referrer or cookies',async()=>{
 const input={href:h+'/journeys/?path=doctor&token=secret&lang=mr',referrer:'https://external.example/sensitive',documentLang:'en',storage:{getItem:()=>null},nav:{},fetcher:async(url,init)=>{
 assert.match(url,/\/functions\/v1\/gyansetu-traffic-v2$/);
 assert.deepEqual(JSON.parse(init.body),{page:'career:doctor',language:'mr',source:'other-referral',unique:false});
 assert.equal(init.credentials,'omit');assert.equal(init.referrerPolicy,'no-referrer');assert.equal(init.keepalive,true);
 }};
 assert.equal(await report(input),true);
});
test('collector authorization boundary, validation and success/cap routing',async()=>{
 let handler,calls=0,accepted=true;
 const Deno={serve:fn=>{handler=fn},env:{get:n=>n==='SUPABASE_URL'?'https://example.supabase.co':'server-test-key'}};
 vm.runInNewContext(readFileSync(new URL('./collector.ts',import.meta.url),'utf8'),{Deno,Set,Response,fetch:async(url,opts)=>{calls++;assert.match(url,/gyansetu_traffic_increment_v1$/);assert.equal(opts.headers.Authorization,'Bearer server-test-key');assert.deepEqual(JSON.parse(opts.body),{p_page:'home',p_language:'en',p_source:'verification'});return new Response(JSON.stringify(accepted),{status:200})}});
 const req=(origin,body,method='POST')=>new Request('https://example.supabase.co/function',{method,headers:{origin,'content-type':'application/json'},...(method==='POST'?{body:JSON.stringify(body)}:{})});
 const good={page:'home',language:'en',source:'verification'};
 assert.equal((await handler(req('https://bad.example',good))).status,403);
 assert.equal((await handler(req(h,good,'OPTIONS'))).status,204);
 assert.equal((await handler(req(h,{...good,page:'private'}))).status,400);
 assert.equal((await handler(req(h,{...good,pin:'416507'}))).status,400);
 assert.equal(calls,0);
 assert.equal((await handler(req(h,good))).status,204);
 accepted=false;assert.equal((await handler(req(h,good))).status,429);
 assert.equal(calls,2);
});

test('daily browser deduplication and verification separation',async()=>{
 const data=new Map(),events=[];
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const input={href:h+'/',referrer:'',documentLang:'en',storage,nav:{},fetcher:async(_u,opts)=>{events.push(JSON.parse(opts.body));return {ok:true}}};
 await report(input);await report({...input,href:h+'/guide.html'});await report({...input,href:h+'/?analytics_test=1'});
 assert.deepEqual(events.map(e=>e.unique),[true,false,true]);
});
test('failed collection releases browser-day marker',async()=>{
 const data=new Map();
 const input={href:h+'/',referrer:'',documentLang:'en',storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},nav:{},fetcher:async()=>({ok:false})};
 assert.equal(await report(input),false);assert.equal(data.size,0);
});


// Owner report authorization: run the actual handler with only the Auth and RPC
// network boundaries stubbed. No real identities, sessions or traffic are used.
const ownerReportSource=readFileSync(new URL('./owner-report.ts',import.meta.url),'utf8');
const ownerEmail='dnyansetu5@gmail.com';
const ownerIdentity={email:ownerEmail,email_confirmed_at:'2027-01-01T00:00:00Z',app_metadata:{provider:'google',providers:['google']}};
function ownerHarness({user=ownerIdentity,authStatus=200,rpcStatus=200,missingEnv=false}={}){
 let handler;
 const calls=[];
 const Deno={serve:fn=>{handler=fn},env:{get:n=>missingEnv?undefined:({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon-fixture',SUPABASE_SERVICE_ROLE_KEY:'service-fixture'})[n]}};
 vm.runInNewContext(ownerReportSource,{Deno,Response,fetch:async(url,opts)=>{
  calls.push({url,opts});
  if(url==='https://fixture.invalid/auth/v1/user'){
   assert.equal(opts.headers.apikey,'anon-fixture');
   assert.equal(opts.headers.Authorization,'Bearer test-session');
   return new Response(JSON.stringify(user),{status:authStatus});
  }
  assert.equal(url,'https://fixture.invalid/rest/v1/rpc/gyansetu_traffic_report_v1');
  assert.equal(opts.headers.Authorization,'Bearer service-fixture');
  assert.equal(opts.headers.apikey,'service-fixture');
  return new Response(JSON.stringify({daily:[{day:'2027-01-01',page_views:1}]}),{status:rpcStatus});
 }});
 const request=({origin=h,bearer='Bearer test-session',method='POST',body=JSON.stringify({days:30})}={})=>{
  const headers={origin,'content-type':'application/json'};
  if(bearer!==null)headers.authorization=bearer;
  return handler(new Request(h+'/analytics/',{method,headers,...(method==='POST'?{body}:{})}));
 };
 return {calls,request};
}
for(const [name,opts,req,expected,authCalls] of [
 ['anonymous visitor',{}, {bearer:null},401,0],
 ['wrong origin',{}, {origin:'https://untrusted.invalid'},403,0],
 ['wrong method',{}, {method:'GET'},405,0],
 ['malformed bearer',{}, {bearer:'Basic fixture'},401,0],
 ['oversized bearer',{}, {bearer:'Bearer '+ 'x'.repeat(8192)},401,0],
 ['rejected Auth session',{authStatus:401},{},401,1],
 ['unconfirmed owner',{user:{...ownerIdentity,email_confirmed_at:null}},{},403,1],
 ['another verified Google account',{user:{...ownerIdentity,email:'another@example.invalid'}},{},403,1],
 ['lookalike owner address',{user:{...ownerIdentity,email:ownerEmail+'.example.invalid'}},{},403,1],
 ['non-Google identity',{user:{...ownerIdentity,app_metadata:{provider:'email',providers:['email']}}},{},403,1],
 ['forged editable email/provider metadata',{user:{...ownerIdentity,email:'another@example.invalid',user_metadata:{email:ownerEmail,provider:'google'}}},{},403,1],
 ['unsupported range',{}, {body:'{"days":5}'},400,1],
 ['unexpected request fields',{}, {body:'{"days":30,"other":true}'},400,1],
 ['oversized request',{}, {body:' '.repeat(65)},400,1],
 ['missing server configuration',{missingEnv:true},{},503,0],
]){
 test('owner report denies '+name,async()=>{
  const {calls,request}=ownerHarness(opts);
  const response=await request(req);
  assert.equal(response.status,expected);
  assert.equal(calls.length,authCalls);
  assert.ok(calls.every(c=>c.url.endsWith('/auth/v1/user')));
  assert.doesNotMatch(await response.text(),/page_views|service-fixture/);
 });
}
test('owner report preflight discloses no report and does not call Auth',async()=>{
 const {calls,request}=ownerHarness();
 const response=await request({method:'OPTIONS',bearer:null});
 assert.equal(response.status,204);
 assert.equal(response.headers.get('access-control-allow-origin'),h);
 assert.equal(await response.text(),'');
 assert.equal(calls.length,0);
});
for(const days of [7,30,90])test('verified Google owner report: '+days+' days, no caching',async()=>{
 const {calls,request}=ownerHarness();
 const response=await request({body:JSON.stringify({days})});
 assert.equal(response.status,200);
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.equal(calls.length,2);
 assert.deepEqual(JSON.parse(calls[1].opts.body),{p_days:days});
 assert.equal((await response.json()).daily[0].page_views,1);
});
test('owner report fails closed on report RPC failure',async()=>{
 const {calls,request}=ownerHarness({rpcStatus:500});
 const response=await request();
 assert.equal(response.status,503);
 assert.equal(calls.length,2);
 assert.doesNotMatch(await response.text(),/page_views|service-fixture/);
});


// Run the actual browser module with a minimal DOM and controllable report
// responses. No real tokens, external requests or personal data are involved.
function ownerUiHarness(){
 const nodes=new Map(),pending=[],storage=new Map([['gsAnalyticsAccess','fixture-owner']]);
 function element(){
  return {hidden:false,value:'30',textContent:'',children:[],style:{},clientWidth:400,clientHeight:160,width:400,height:160,
   replaceChildren(...children){this.children=children;this.textContent='';},
   append(...children){this.children.push(...children);},
   getContext(){return new Proxy({},{get:()=>()=>{},set:()=>true});}};
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
 const date=new Date(Date.now()+19800000).toISOString().slice(0,10);
 const report=n=>({generatedAt:new Date().toISOString(),uniqueAvailableSince:'2027-01-01',daily:[{day:date,page_views:n,search_views:1,whatsapp_views:0,qr_views:0}],unique:[{day:date,browsers:1}],pages:[{page:'fixture',views:n}],sources:[{source:'search',views:n}],languages:[{language:'en',views:n}]});
 const fetch=()=>new Promise(resolve=>pending.push(resolve));
 const window={addEventListener(){}};
 vm.runInNewContext(readFileSync(new URL('./owner.mjs',import.meta.url),'utf8'),{document:{getElementById:get,createElement:element},sessionStorage:{getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)},location:{origin:h,search:''},URLSearchParams,window,devicePixelRatio:1,fetch,Date});
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 const respond=async(n,status=200)=>{const resolve=pending.shift();assert.ok(resolve);resolve({ok:status===200,status,json:async()=>report(n)});await settle();};
 return {get,pending,storage,settle,respond};
}
async function signedInUi(){
 const u=ownerUiHarness();await u.settle();await u.respond(37);assert.equal(u.get('dashboard').hidden,false);assert.equal(u.get('views').textContent,37);assert.ok(u.get('daily').children.length>0);return u;
}
function assertClearedUi(u){
 assert.equal(u.get('dashboard').hidden,true);assert.equal(u.get('login').hidden,false);
 assert.equal(u.get('views').textContent,'—');assert.equal(u.get('unique').textContent,'—');
 for(const id of ['sources','languages','pages','daily','countries','regions','cities','advancedDaily'])assert.equal(u.get(id).children.length,0);
 for(const id of ['asof','coverage','topdetail','ipcoverage'])assert.equal(u.get(id).textContent,'');
 assert.equal(u.storage.has('gsAnalyticsAccess'),false);
 assert.doesNotThrow(()=>u.get('csv').onclick());
}
test('owner sign-out clears rendered report, chart/table and export',async()=>{
 const u=await signedInUi();u.get('logout').onclick();assertClearedUi(u);
});
test('in-flight report cannot repopulate dashboard after local sign-out',async()=>{
 const u=await signedInUi();const refresh=u.get('refresh').onclick();u.get('logout').onclick();await u.respond(99);await refresh;assertClearedUi(u);
});
for(const status of [401,403])test('owner report '+status+' clears previously rendered traffic',async()=>{
 const u=await signedInUi();const refresh=u.get('refresh').onclick();await u.respond(0,status);await refresh;assertClearedUi(u);
 assert.match(u.get('status').textContent,/authorized GyanSetu/);
});
test('slower report response cannot overwrite a newer range selection',async()=>{
 const u=await signedInUi();const old=u.get('refresh').onclick();u.get('range').value='7';const latest=u.get('range').onchange();
 const newResolve=u.pending.pop();newResolve({ok:true,status:200,json:async()=>({daily:[],unique:[],pages:[],sources:[],languages:[],generatedAt:new Date().toISOString(),uniqueAvailableSince:'2027-01-01'})});await latest;
 await u.respond(99);await old;assert.equal(u.get('views').textContent,0);assert.equal(u.get('daily').children.length,7);
});

test('enhanced browser token stable per IST day, not raw URL or IP',async()=>{
 const map=new Map(), storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const sent=[];const fetcher=async(url,opts)=>{sent.push({url,...JSON.parse(opts.body)});return {ok:true}};
 const args={href:h+'/guide.html?secret=not-sent',referrer:'',documentLang:'en',storage,nav:{},fetcher,enhanced:true};
 await report(args);await report(args);
 assert.match(sent[0].url,/traffic-v3$/);assert.match(sent[0].browserDay,/^[0-9a-f]{32}$/);
 assert.equal(sent[0].browserDay,sent[1].browserDay);
 assert.equal(sent[0].unique,true);assert.equal(sent[1].unique,false);
 map.set('gsTrafficDailyToken','2000-01-01:'+sent[0].browserDay);
 await report(args);assert.notEqual(sent[2].browserDay,sent[0].browserDay);
 map.set(OPT_OUT,'1');assert.equal(await report(args),false);assert.equal(sent.length,3);
});
function v3Collector(){
 let handler;const calls=[];
 vm.runInNewContext(readFileSync(new URL('./collector-v3.ts',import.meta.url),'utf8'),{
 Deno:{serve:f=>handler=f,env:{get:k=>k==='SUPABASE_URL'?'https://fixture.invalid':'service-fixture'}},
 Response,crypto,TextEncoder,Uint8Array,Date,fetch:async(url,opts)=>{calls.push({url,body:JSON.parse(opts.body)});return new Response('true')}
 });
 const send=(body,ua='Mozilla/5.0 (Linux; Android 13; Mobile) Chrome/120 Safari/537')=>handler(new Request(h,{method:'POST',headers:{origin:h,'content-type':'application/json','user-agent':ua,'x-forwarded-for':'192.0.2.1'},body:JSON.stringify(body)}));
 return {calls,send};
}
test('v3 hashes token, excludes request IP, strips UA, categorizes device',async()=>{
 const {calls,send}=v3Collector(),event={page:'home',language:'en',source:'qr',unique:true,browserDay:'a'.repeat(32)};
 assert.equal((await send(event)).status,204);assert.equal((await send(event)).status,204);
 const b=calls[0].body;assert.match(calls[0].url,/increment_v3$/);assert.match(b.p_browser_key,/^[0-9a-f]{64}$/);
 assert.equal(b.p_browser_key,calls[1].body.p_browser_key);assert.notEqual(b.p_browser_key,event.browserDay);
 assert.equal(b.p_device,'mobile');assert.equal(b.p_browser,'chrome');assert.equal(b.p_os,'android');assert.equal(b.p_bot,false);
 assert.doesNotMatch(JSON.stringify(b),/192\.0\.2\.1|Mozilla|Android 13/);
 assert.equal((await send({...event,browserDay:'bad'})).status,400);
 assert.equal((await send({...event,ip:'192.0.2.1'})).status,400);
 assert.equal((await send({...event,browserDay:null},'Googlebot')).status,204);assert.equal(calls.at(-1).body.p_bot,true);
 assert.equal(calls.at(-1).body.p_browser_key,null);
});

test('IP relay receives only verification flag, never browser token, URL or credentials',async()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const sent=[];const fetcher=async(url,opts)=>{sent.push({url,...opts});if(url.includes('vercel.app'))throw Error('relay failed');return {ok:true}};
 const args={href:h+'/guide.html?analytics_test=1&secret=not-sent',referrer:'',documentLang:'en',storage,nav:{},fetcher,enhanced:true,ipRelay:true};
 assert.equal(await report(args),true);assert.equal(sent.length,2);
 assert.match(sent[1].url,/gyansetu-audience-relay\.vercel\.app\/api\/measure$/);
 assert.deepEqual(JSON.parse(sent[1].body),{verification:true});
 assert.equal(sent[1].credentials,'omit');assert.equal(sent[1].referrerPolicy,'no-referrer');
 assert.equal(sent[1].headers.Authorization,undefined);
 map.set(OPT_OUT,'1');assert.equal(await report(args),false);assert.equal(sent.length,2);
});
test('v4 owner report obtains only aggregate IP data after owner authentication',async()=>{
 let handler;const calls=[];
 vm.runInNewContext(readFileSync(new URL('./owner-report-v4.ts',import.meta.url),'utf8'),{Deno:{serve:f=>handler=f,env:{get:k=>k==='SUPABASE_URL'?'https://fixture.invalid':'fixture-key'}},Response,Date,fetch:async(url,opts)=>{
 calls.push(url);if(url.endsWith('/auth/v1/user'))return new Response(JSON.stringify(ownerIdentity));
 if(url.endsWith('/gyansetu_traffic_report_v3'))return new Response(JSON.stringify({daily:[]}));
 if(url.endsWith('/gyansetu_traffic_ip_report_v1'))return new Response(JSON.stringify({ipMeasurement:[{ips:7}],geography:[{kind:'country',value:'IN',views:7}]}));
 throw Error('unexpected');
 }});
 const req=token=>new Request(h,{method:'POST',headers:{origin:h,...(token?{authorization:'Bearer fixture'}:{})},body:'{"days":1}'});
 assert.equal((await handler(req(false))).status,401);assert.equal(calls.length,0);
 const res=await handler(req(true));assert.equal(res.status,200);assert.equal((await res.json()).ipMeasurement[0].ips,7);assert.equal(calls.length,3);
});
