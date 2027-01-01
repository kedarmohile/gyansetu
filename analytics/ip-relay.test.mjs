import test from 'node:test';
import assert from 'node:assert/strict';
import {makeProof} from './ip-relay/api/measure.mjs';
const key=Buffer.alloc(32,42), now=Date.parse('2027-01-01T12:00:00Z');
const base={'x-forwarded-for':'192.0.2.1','user-agent':'fixture browser','x-vercel-ip-country':'IN','x-vercel-ip-city':'Pune','x-vercel-ip-country-region':'MH'};
test('trusted ingress only; no raw IP or UA, day rotation',()=>{
 const a=makeProof(base,true,key,now);
 assert.match(a.ip,/^[a-f0-9]{64}$/);assert.notEqual(a.ip,a.combined);
 assert.doesNotMatch(JSON.stringify(a),/192\.0\.2\.1|fixture browser/);
 assert.equal(makeProof({...base,'x-real-ip':'192.0.2.2'},true,key,now).ip,a.ip);
 assert.notEqual(makeProof({...base,'user-agent':'another browser'},true,key,now).combined,a.combined);
 assert.equal(makeProof({...base,'user-agent':'another browser'},true,key,now).ip,a.ip);
 assert.notEqual(makeProof(base,true,key,now+86400000).ip,a.ip);
 assert.equal(makeProof({...base,'x-forwarded-for':'192.0.2.1, 192.0.2.2'},true,key,now),null);
 assert.equal(makeProof({'x-real-ip':'192.0.2.1'},true,key,now),null);
 assert.equal(makeProof({...base,'user-agent':'Googlebot'},false,key,now),null);
 assert.equal(makeProof({...base,'x-vercel-ip-city':'%3Cscript%3E'},true,key,now).city,'unknown');
});
test('IPv6 canonical form yields same daily digest',()=>{
 assert.equal(makeProof({...base,'x-forwarded-for':'2001:db8::1'},true,key,now).ip,makeProof({...base,'x-forwarded-for':'2001:0db8:0:0:0:0:0:1'},true,key,now).ip);
});

import {readFileSync} from 'node:fs';
import {generateKeyPairSync,sign} from 'node:crypto';
import vm from 'node:vm';
test('signed IP ingest rejects forged proof, stale proof and direct anonymous requests',async()=>{
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const pub=publicKey.export({type:'spki',format:'der'}).toString('base64');
 const source=readFileSync(new URL('./ip-ingest.ts',import.meta.url),'utf8').replace(/const publicKey="[^"]+"/,'const publicKey="'+pub+'"');
 let handle;const calls=[];
 vm.runInNewContext(source,{Deno:{serve:f=>handle=f,env:{get:k=>k==='SUPABASE_URL'?'https://fixture.invalid':'service-fixture'}},crypto,Response,atob,Uint8Array,TextEncoder,Date,fetch:async(url,opts)=>{calls.push({url,body:JSON.parse(opts.body)});return new Response('true')}});
 const send=(proof,signature)=>handle(new Request('https://fixture.invalid',{method:'POST',headers:signature?{'x-gs-relay-signature':signature}:{},body:proof}));
 const proof=JSON.stringify(makeProof(base,true,key,Date.now()));
 const sig=sign(null,Buffer.from(proof),privateKey).toString('base64');
 assert.equal((await send(proof,null)).status,401);
 assert.equal((await send(proof.replace('"IN"','"US"'),sig)).status,403);
 const old=JSON.stringify(makeProof(base,true,key,Date.now()-120000));
 assert.equal((await send(old,sign(null,Buffer.from(old),privateKey).toString('base64'))).status,400);
 assert.equal((await send(proof,sig)).status,204);
 assert.equal(calls.length,1);assert.match(calls[0].url,/ip_increment_v1$/);
 assert.doesNotMatch(JSON.stringify(calls[0].body),/192\.0\.2\.1|fixture browser/);
});
