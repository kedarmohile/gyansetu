import {test} from 'node:test';
import assert from 'node:assert/strict';
import {QUOTE_ITEMS} from '../journeys/provider-quote-data.mjs';
import {quoteRows,quoteTotals,compareQuotes} from '../journeys/provider-quotes.mjs';
import {EDUCATION} from '../journeys/practical-education.mjs';
import {CAREERS} from '../journeys/practical-careers.mjs';
import {OTHER} from '../journeys/practical-other.mjs';
test('all 74 audited routes have 3 unique trilingual extras and 7 distinct cost keys',()=>{
 assert.deepEqual(Object.keys(QUOTE_ITEMS).sort(),Object.keys({...EDUCATION,...CAREERS,...OTHER,pilot:true}).sort());
 assert.equal(Object.keys(QUOTE_ITEMS).length,74);
 for(const [id,items] of Object.entries(QUOTE_ITEMS)){
  assert.equal(items.length,3,id);
  for(const lang of ['en','mr','hi']){
   const rows=quoteRows(id,lang);
   assert.equal(rows.length,7);
   assert.equal(new Set(rows.map(r=>r.key)).size,7);
   assert.equal(new Set(rows.map(r=>r.label)).size,7);
   assert.ok(items.every(i=>i[lang]?.length>8));
  }
 }
 assert.equal(new Set(Object.values(QUOTE_ITEMS).map(v=>v.map(i=>i.en).join('|'))).size,74);
 assert.deepEqual(quoteRows('missing'),[]);
});
const valid={base:'100000',extra0:'5000',extra1:'1200.51',extra2:'0',living:'15000',other:'2000',deposit:'10000'};
test('full cash, actual expenses, extras and deposit do not mix refundable money',()=>{
 assert.deepEqual(quoteTotals(valid,'pilot'),{cash:133200.51,expense:123200.51,extras:23200.51,deposit:10000});
 assert.equal(compareQuotes(valid,{...valid,base:'99999.99'},'doctor').difference,-0.01);
});
test('no missing or malformed value passes as a zero or estimate',()=>{
 for(const v of [undefined,null,'',' ','-1','Infinity','NaN','1e4','1.001','0x10','1000000000000'])assert.equal(quoteTotals({...valid,extra2:v},'pilot'),null,String(v));
 assert.equal(quoteTotals(valid,'invalid'),null);
 assert.equal(compareQuotes(valid,{},'pilot').difference,null);
});
test('zero is valid when explicitly entered; comparison is independent',()=>{
 const zero=Object.fromEntries(quoteRows('dairy').map(r=>[r.key,'0']));
 assert.deepEqual(quoteTotals(zero,'dairy'),{expense:0,cash:0,extras:0,deposit:0});
 assert.deepEqual(compareQuotes({},zero,'dairy').second,quoteTotals(zero,'dairy'));
});
