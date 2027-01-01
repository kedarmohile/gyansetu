import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estimate,DEFAULTS,PRESETS,LIVING} from './fee-estimator.mjs';
test('default home budget includes all line items and contingency',()=>{
 let r=estimate({});assert.equal(r.rows.transport,12000);assert.equal(r.rows.meals,12000);assert.equal(r.rows.data,3000);
 assert.equal(r.first.base,Object.values(r.rows).reduce((a,b)=>a+b,0)+r.once);
 assert.equal(r.first.gross,r.first.base+r.first.reserve);assert.equal(r.total,r.years.reduce((a,y)=>a+y.net,0));
});
test('hostel and rental exclude duplicate expense and deposits are cash only',()=>{
 let r=estimate({...LIVING.rental,years:2,inflation:0,buffer:0});
 assert.equal(r.rows.housing,36000);assert.equal(r.rows.utilities,5000);assert.equal(r.firstCash-r.first.gross,6000);assert.equal(r.courseCash-r.gross,6000);
});
test('aid is first year only and does not create negative costs',()=>{let r=estimate({award:999999});assert.equal(r.first.net,0);assert.equal(r.years[1].award,0);assert.equal(r.firstCash,r.first.gross+r.deposit);});
test('inflation and one-off expenses handled separately',()=>{let r=estimate({years:3,inflation:5,device:20000,application:1000,buffer:0});let recurring=Object.values(r.rows).reduce((a,b)=>a+b,0);assert.equal(r.years[0].base,recurring+21000);assert.equal(r.years[1].base,Math.round(recurring*1.05));});
test('reject invalid and fractional duration values',()=>{for(const x of [{fee:-1},{years:2.5},{months:13},{fee:NaN},{award:Infinity},{inflation:26}])assert.throws(()=>estimate(x),RangeError);});
test('published historical fee examples are correctly preserved',()=>{assert.equal(PRESETS.polytechnic.fee,8490);assert.equal(PRESETS.engineering.fee,25221);});

test('three-year cash flow separates refundable deposit from actual costs and confirmed aid',()=>{
 const r=estimate({years:3,months:10,fee:20000,housing:30000,utilities:500,meals:2500,transport:400,homeTrips:3000,exam:1000,books:1000,equipment:1000,data:200,personal:400,health:1000,other:1000,application:500,device:5000,deposit:6000,buffer:10,inflation:5,award:10000});
 assert.deepEqual(r.years.map(y=>y.base),[103500,102900,108045]);
 assert.deepEqual(r.years.map(y=>y.gross),[113850,113190,118850]);
 assert.deepEqual(r.years.map(y=>y.award),[10000,0,0]);
 assert.deepEqual(r.years.map(y=>y.deposit),[6000,0,0]);
 assert.deepEqual(r.years.map(y=>y.net),[103850,113190,118850]);
 assert.equal(r.firstCash,119850);assert.equal(r.firstNetCash,109850);
 assert.equal(r.total,335890);assert.equal(r.gross,345890);
 assert.equal(r.courseCash,351890);assert.equal(r.courseCashAfterAid,341890);
});
test('every course and living preset reconciles annual cash, net course and deposit independently',()=>{
 for(const course of Object.values(PRESETS))for(const living of Object.values(LIVING)){
  const r=estimate({...course,...living,award:20000});
  for(const y of r.years){
   assert.equal(y.gross,y.base+y.reserve);
   assert.equal(y.net,y.gross-y.award);
   assert.equal(y.cashBeforeAid,y.gross+y.deposit);
   assert.equal(y.cashAfterAid,y.net+y.deposit);
  }
  assert.equal(r.courseCashAfterAid,r.total+r.deposit);
  assert.equal(r.courseCash-r.courseCashAfterAid,r.first.award);
  assert.equal(r.years.reduce((sum,y)=>sum+y.cashBeforeAid,0),r.courseCash);
  assert.equal(r.years.reduce((sum,y)=>sum+y.cashAfterAid,0),r.courseCashAfterAid);
 }
});

test('fee page renders distinct cash and cost summaries and translated year tables',async()=>{
 // Minimal synthetic DOM fixture for the render contract, not a browser/layout test.
 const saved={document:globalThis.document,location:globalThis.location};
 class Element {
  constructor(tag='div'){this.tag=tag;this.children=[];this.textContent='';this.value='';this.style={};this.attributes={};this.listeners={};}
  addEventListener(event,listener){this.listeners[event]=listener;}
  setAttribute(name,value){this.attributes[name]=value;}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=[...children];}
 }
 const elements=new Map();
 const doc={documentElement:new Element('html'),createElement:tag=>new Element(tag),getElementById:id=>{
  if(!elements.has(id))elements.set(id,new Element());return elements.get(id);
 }};
 try{
  globalThis.document=doc;globalThis.location={search:'?lang=en'};
  await import('./fee-page.mjs?render-contract');
  const $=id=>doc.getElementById(id);
  assert.equal($('summary').children.length,6);
  assert.equal($('year-head').children.length,6);
  assert.equal($('years').children.length,3);
  assert.equal($('years').children[0].children.length,6);
  assert.equal($('breakdown').children.some(row=>row.children[0].textContent==='Meals (annual total)'),true);
  assert.match($('payment-timing').textContent,/before payment/);
  $('lang').value='hi';$('lang').onchange();
  assert.equal(doc.documentElement.lang,'hi');
  assert.equal($('breakdown').children.some(row=>row.children[0].textContent==='भोजन (वार्षिक कुल)'),true);
  assert.equal($('year-head').children[5].textContent,'सहायता के बाद नकद जरूरत*');
  $('lang').value='mr';$('lang').onchange();
  assert.equal(doc.documentElement.lang,'mr');
  assert.equal($('breakdown').children.some(row=>row.children[0].textContent==='जेवण (वार्षिक एकूण)'),true);
  assert.equal($('year-head').children[0].textContent,'वर्ष');
 } finally {
  for(const [name,value] of Object.entries(saved))if(value===undefined)delete globalThis[name];else globalThis[name]=value;
 }
});
