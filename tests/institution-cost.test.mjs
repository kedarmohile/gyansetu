import test from 'node:test';
import assert from 'node:assert/strict';
import {costFactors,factorsToEstimate} from '../institutions/cost-factors.mjs';
import {directorySources,DATA_SOURCES} from '../institutions/sources.mjs';
import {estimate} from '../fee-estimator.mjs';
const quote={tuitionPerTerm:12000,terms:2,rentMonthly:2500,rentMonths:10,foodDaily:100,foodDays:220,roundTripFare:40,attendanceDays:220,passMonthly:400,passMonths:10,homeFare:500,homeTrips:4};
test('verified rates drive annual costs and transport choices',()=>{
 const daily=costFactors(quote,'daily'),pass=costFactors(quote,'pass');
 assert.deepEqual(daily,{tuition:24000,housing:25000,mealsAnnual:22000,localTravelAnnual:8800,homeTrips:2000});
 assert.equal(pass.localTravelAnnual,4000);
 const result=estimate({...factorsToEstimate(daily,10),months:10});
 assert.equal(result.rows.transport,8800);assert.equal(result.rows.meals,22000);
});
test('missing and out-of-range rates are rejected, not silently zero',()=>{
 assert.throws(()=>costFactors({...quote,foodDaily:''},'daily'));
 assert.throws(()=>costFactors({...quote,attendanceDays:367},'daily'));
 assert.throws(()=>costFactors({...quote,terms:2.5},'daily'));
 assert.equal(costFactors({...quote,foodDaily:0},'daily').mealsAnnual,0);
});
test('each region includes national directory plus its state evidence',()=>{
 for(const region of ['maharashtra','karnataka','goa']){
  const src=directorySources(region);assert.ok(src.some(x=>x.type==='school'));assert.ok(src.some(x=>x.region===region));
  assert.ok(src.every(x=>x.region==='all'||x.region===region));
 }
 for(const x of DATA_SOURCES){assert.ok(x.url.startsWith('https://'));for(const l of ['en','mr','hi'])assert.ok(x.purpose[l])}
});

import {SHORTLIST,searchShortlist} from '../institutions/shortlist.mjs';
test('dated real institution shortlist is searchable and state scoped',()=>{
 assert.equal(SHORTLIST.length,22);assert.equal(searchShortlist('goa').length,6);
 assert.equal(searchShortlist('maharashtra','pune').length,1);
 assert.equal(searchShortlist('all','hyderabad').length,3);
 assert.equal(searchShortlist('goa','delhi').length,0);
 for(const x of SHORTLIST)assert.ok(x.source.startsWith('https://')&&x.year&&x.city);
});
