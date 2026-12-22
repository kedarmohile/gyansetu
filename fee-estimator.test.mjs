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
