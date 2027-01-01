import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {queuePrivateCaseReply,claimPrivateCaseReply,completePrivateCaseReply,recordPrivateDelivery,confirmPrivateResolution} from './private-case-workflow.mjs';

// Disk-backed synthetic acceptance harness only. Never use this on Vercel,
// a production ledger, actual student data, or as an owner identity service.
function openFixture(file) {
 const db = new DatabaseSync(file);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=1000;
 CREATE TABLE IF NOT EXISTS grants(id TEXT PRIMARY KEY, sender TEXT, ticket TEXT, value TEXT);
 CREATE TABLE IF NOT EXISTS cases(ticket TEXT PRIMARY KEY, value TEXT);
 CREATE TABLE IF NOT EXISTS opted(sender TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS outbox(event TEXT PRIMARY KEY, once_key TEXT NOT NULL UNIQUE, provider TEXT UNIQUE, value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS confirmations(event TEXT PRIMARY KEY, ticket TEXT NOT NULL, revision INTEGER NOT NULL, value TEXT NOT NULL, UNIQUE(ticket,revision));`);
 const decode = row => row ? JSON.parse(row.value) : null;
 const one = (sql,...args) => decode(db.prepare(sql).get(...args));
 const tx = {
  isOptedOut: async s => !!db.prepare('SELECT 1 FROM opted WHERE sender=?').get(s),
  findGrants: async (s,t) => db.prepare('SELECT value FROM grants WHERE sender=? AND ticket=?').all(s,t).map(decode),
  getCase: async t => one('SELECT value FROM cases WHERE ticket=?',t),
  getOutbox: async e => one('SELECT value FROM outbox WHERE event=?',e),
  getByOnceKey: async k => one('SELECT value FROM outbox WHERE once_key=?',k),
  insertOutbox: async r => db.prepare('INSERT INTO outbox VALUES(?,?,?,?)').run(r.eventKey,r.onceKey,r.providerId,JSON.stringify(r)),
  updateOutbox: async (e,p) => {
   const old=one('SELECT value FROM outbox WHERE event=?',e);
   assert(old); const row={...old,...p};
   db.prepare('UPDATE outbox SET provider=?,value=? WHERE event=?').run(row.providerId,JSON.stringify(row),e);
  },
  findByProvider: async p => db.prepare('SELECT value FROM outbox WHERE provider=?').all(p).map(decode),
  getResolution:async e=>one('SELECT value FROM confirmations WHERE event=?',e),
  closeCase:async(ticket,revision,evidence)=>{
   const c=one('SELECT value FROM cases WHERE ticket=?',ticket);
   if(!c||c.revision!==revision)return false;
   db.prepare('INSERT INTO confirmations VALUES(?,?,?,?)').run(evidence.eventKey,ticket,revision,JSON.stringify(evidence));
   db.prepare('UPDATE cases SET value=? WHERE ticket=?').run(JSON.stringify({...c,status:'closed',revision:revision+1}),ticket);
   return true;
  }
 };
 let tail=Promise.resolve();
 return {
  db, tx,
  transaction(fn) {
   const work=tail.then(async()=>{
    db.exec('BEGIN IMMEDIATE');
    try { const result=await fn(tx); db.exec('COMMIT'); return result; }
    catch(e) { db.exec('ROLLBACK'); throw e; }
   });
   tail=work.catch(()=>{}); return work;
  },
  close(){db.close()}
 };
}
const now=1797909000000, sender='12025550123', ticketId='GS-FIXTURE';
const config={privateCaseEnabled:true,wabaId:'10000002',phoneNumberId:'10000001'};
const request={eventKey:'b'.repeat(64),ticketId,sender,action:'receipt',language:'en',timestamp:now,wabaId:config.wabaId,phoneNumberId:config.phoneNumberId};
const grant={grantId:'a'.repeat(64),ticketId,sender,grantVersion:1,verificationMethod:'OWNER_VERIFIED_ADULT',adultVerified:true,consentConfirmed:true,verifiedAt:now-1000,consentedAt:now-1000,expiresAt:now+3600000,revokedAt:null};
const c={ticketId,sender,revision:1,consentActive:true,status:'review'};
function setup(t){
 const dir=mkdtempSync(join(tmpdir(),'gs-synthetic-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const file=join(dir,'fixture.sqlite'); const s=openFixture(file);
 s.db.prepare('INSERT INTO grants VALUES(?,?,?,?)').run(grant.grantId,sender,ticketId,JSON.stringify(grant));
 s.db.prepare('INSERT INTO cases VALUES(?,?)').run(ticketId,JSON.stringify(c));
 return {file,s};
}
const queue=(store,r=request)=>queuePrivateCaseReply({store,request:r,config,now});
const claim=(store)=>claimPrivateCaseReply({store,eventKey:request.eventKey,config,now});
test('durable receipt, restart, unique logical receipt, accepted vs delivered',async t=>{
 const {file,s}=setup(t);
 assert.deepEqual((await Promise.all([queue(s),queue(s,{...request,eventKey:'c'.repeat(64)})])).map(x=>x.state).sort(),['DUPLICATE','READY NOT SENT']);
 s.close(); const reopened=openFixture(file);
 try {
  assert.equal((await claim(reopened)).state,'CLAIMED');
  assert.equal((await claim(reopened)).state,'HOLD');
  assert.equal((await completePrivateCaseReply({store:reopened,eventKey:request.eventKey,outcome:'accepted',providerMessageId:'wamid.FIXTURE'})).state,'ACCEPTED');
  assert.equal((await reopened.tx.getOutbox(request.eventKey)).body,'');
  assert.equal((await recordPrivateDelivery({store:reopened,config,wabaId:config.wabaId,phoneNumberId:config.phoneNumberId,providerMessageId:'wamid.FIXTURE',status:'delivered'})).state,'DELIVERED');
 } finally {reopened.close()}
});
test('revocation between queue and restart suppresses without disclosure',async t=>{
 const {file,s}=setup(t); await queue(s);
 s.db.prepare('UPDATE grants SET value=? WHERE id=?').run(JSON.stringify({...grant,revokedAt:now}),grant.grantId);
 s.close(); const reopened=openFixture(file);
 try {
  assert.equal((await claim(reopened)).state,'HOLD');
  const r=await reopened.tx.getOutbox(request.eventKey);
  assert.equal(r.state,'SUPPRESSED');assert.equal(r.body,'');
 } finally {reopened.close()}
});
test('partial write rolled back on failure; uncertain attempt never retried after reopening',async t=>{
 const {file,s}=setup(t);
 await assert.rejects(s.transaction(async tx=>{
  await tx.insertOutbox({eventKey:request.eventKey,onceKey:'d'.repeat(64),providerId:null});
  throw new Error('synthetic failure');
 }));
 assert.equal(await s.tx.getOutbox(request.eventKey),null);
 await queue(s);await claim(s);s.close();
 const reopened=openFixture(file);
 try {
  assert.equal((await claim(reopened)).state,'HOLD');
  assert.equal((await queue(reopened)).state,'DUPLICATE');
  assert.equal((await completePrivateCaseReply({store:reopened,eventKey:request.eventKey,outcome:'ambiguous'})).state,'RECONCILE');
  assert.equal((await reopened.tx.getOutbox(request.eventKey)).body,'');
 } finally {reopened.close()}
});

test('delivered approved answer and later confirmation close durably after restart; rollback preserves open case',async t=>{
 const {file,s}=setup(t);
 const approved={...c,answer:{ticketId,caseRevision:1,version:1,approvedAt:now-10,ownerApproved:true,text:'Read the official course page.'}};
 s.db.prepare('UPDATE cases SET value=? WHERE ticket=?').run(JSON.stringify(approved),ticketId);
 await queue(s,{...request,action:'answer'});await claim(s);
 await completePrivateCaseReply({store:s,eventKey:request.eventKey,outcome:'accepted',providerMessageId:'wamid.FIXTURE'});
 const confirmation={...request,action:'confirm-resolution',eventKey:'e'.repeat(64),answerEventKey:request.eventKey,confirmedResolution:true,timestamp:now+200};
 const close=store=>confirmPrivateResolution({store,request:confirmation,config,now:now+200});
 assert.equal((await close(s)).state,'HOLD');
 await recordPrivateDelivery({store:s,config,wabaId:config.wabaId,phoneNumberId:config.phoneNumberId,providerMessageId:'wamid.FIXTURE',status:'delivered',now:now+100});
 s.close();const reopened=openFixture(file);
 try{
  await assert.rejects(reopened.transaction(async tx=>{
   await tx.closeCase(ticketId,1,{eventKey:confirmation.eventKey});
   throw Error('synthetic partial write');
  }));
  assert.equal((await reopened.tx.getCase(ticketId)).status,'review');assert.equal(await reopened.tx.getResolution(confirmation.eventKey),null);
  assert.equal((await close(reopened)).state,'CLOSED');
 }finally{reopened.close();}
 const final=openFixture(file);
 try{
  assert.equal((await final.tx.getCase(ticketId)).status,'closed');
  assert.equal((await close(final)).state,'DUPLICATE');
  assert.equal(final.db.prepare('SELECT count(*) n FROM confirmations').get().n,1);
 } finally{final.close();}
});
