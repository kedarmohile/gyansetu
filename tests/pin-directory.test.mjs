import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lookupPin,matchPinDistricts,validPin} from '../institutions/pin-directory.mjs';
test('PIN format and fixed destination; rejects malformed source',async()=>{
 assert.equal(validPin('416507'),true);assert.equal(validPin('../123'),false);
 await assert.rejects(lookupPin('../123',()=>{throw Error('must not fetch')}));
 const records=await lookupPin('416507',async(url,options)=>{assert.equal(url,'https://raw.githubusercontent.com/IndiaPost/pin/master/api/v01/json/416507.json');assert.equal(options.credentials,'omit');return {ok:true,json:async()=>[{pincode:'416507',officename:'Turkewadi B.O',Districtname:'Kolhapur',statename:'MAHARASHTRA'}]}});
 assert.equal(records[0].district,'Kolhapur');assert.equal(matchPinDistricts({kinds:{college:{states:[{name:'Maharashtra',districts:[{name:'Kolhapur',count:201}]}]}}},'college',records)[0].count,201);
 await assert.rejects(lookupPin('416507',async()=>({ok:true,json:async()=>[{pincode:'111111'}]})));
 await assert.rejects(lookupPin('416507',async()=>({ok:false})));
 assert.deepEqual(matchPinDistricts({kinds:{}},'college',records),[]);
});
test('live official source shape', {skip:process.env.GS_TEST_LIVE_PIN!=='1'},async()=>{
 const records=await lookupPin('416507');assert.ok(records.some(x=>x.district==='Kolhapur'));assert.ok(records.some(x=>x.office.includes('Turkewadi')));
});
