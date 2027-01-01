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
