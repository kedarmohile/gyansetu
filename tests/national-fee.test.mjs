import {test} from 'node:test';import assert from 'node:assert/strict';
import {FEE_QUOTES,getFeeQuote,filterFeeQuotes,fetchCOMEDKFees,combineFeeQuotes} from '../institutions/fee-evidence.mjs';
import {findRecords,validateManifest,districtRecords} from '../institutions/national-directory.mjs';
test('86 dated fee observations are unique, exact and route-specific',()=>{assert.equal(FEE_QUOTES.length,86);assert.equal(new Set(FEE_QUOTES.map(x=>x.id)).size,86);for(const q of FEE_QUOTES){assert.ok(q.amount>0);assert.ok(q.source.startsWith('https://'));if(q.tuition!==undefined)assert.equal(q.tuition+q.other,q.amount)}assert.equal(getFeeQuote('comedk26-2').amount,235000);assert.equal(filterFeeQuotes({year:'2026-27',query:'Chikodi'}).length,4);assert.equal(getFeeQuote('missing'),null)});
test('directory validates totals, path and size and safely searches only loaded rows',async()=>{const d={name:'North Goa',count:1,file:'school-0123456789abcdefabcd.json'},s={name:'Goa',count:1,districts:[d]},c={...s,districts:[{...d,file:d.file.replace('school','college')}]};const m={schema:1,sources:{school:{},college:{}},kinds:{school:{count:1,states:[s]},college:{count:1,states:[c]}}};assert.equal(validateManifest(m),m);assert.throws(()=>validateManifest({...m,kinds:{...m.kinds,school:{...m.kinds.school,count:2}}}));const records=await districtRecords('school',d,async()=>({ok:true,json:async()=>[['123456','Example School','403001','1-10']]}));assert.equal(findRecords(records,'403001').count,1);await assert.rejects(districtRecords('school',{...d,file:'../../secret'},async()=>{throw Error('must not fetch')}));await assert.rejects(districtRecords('school',d,async()=>({ok:true,json:async()=>[]})))});

test('Goa DHE first-year and DTE annualized schedules preserve their scopes and maths',()=>{
 const goa=filterFeeQuotes({query:'Goa'});assert.equal(goa.length,39);
 for(const q of goa){assert.equal(q.state,'Goa');assert.equal(q.tuition+q.other,q.amount);assert.ok(q.note.includes('Confirm'))}
 assert.equal(getFeeQuote('goa-dhe26-0').amount,9550);
 assert.deepEqual(getFeeQuote('goa-dhe26-0').yearAmounts,[9550,8370,8120]);
 assert.equal(getFeeQuote('goa-dhe26-20').amount,96000);
 assert.equal(getFeeQuote('goa-dte26-0').amount,166000);
 assert.equal(getFeeQuote('goa-dte26-2').amount,106000);
 assert.ok(getFeeQuote('goa-dte26-0').note.includes('excludes'));
});
test('COMEDK browser feed checks source, all pages, unique ids, fee and seat totals; fallback independent',async()=>{
 const source='https://comedk.org/uploads/Engineering-Final-Seat-Availability%20%26%20Fee-before-start-of-Round-1.%20Notified-on-14.07.2026.pdf';
 // Synthetic validation fixture: never used as published fee evidence.
 const rows=Array.from({length:500},(_,i)=>{const code='E'+String(i+1).padStart(3,'0'),page=i%51+1,gmSeats=i===499?377:41,kkrSeats=i===499?246:7;return {id:'comedk-2026-27-2026-07-14-'+code+'-CS',code,courseCode:'CS',institution:'Fixture',program:'Fixture course',route:'Fixture route',year:'2026-27',noticeDate:'2026-07-14',state:'Karnataka',round:1,currency:'INR',period:'year',page,source:source+'#page='+page,tuition:100000,other:20000,amount:120000,seats:gmSeats+kkrSeats,gmSeats,kkrSeats}});
 // 499*41+378=20837; 499*7+246=3739
 rows[499].gmSeats=378;rows[499].seats=624;
 const d={schema:1,source,academicYear:'2026-27',noticeDate:'2026-07-14',round:1,inputType:'pdf',inputSha256:'a'.repeat(64),pageCount:51,rowCount:500,seatTotal:24576,records:rows};
 const fetcher=async()=>({ok:true,json:async()=>d});
 const good=await fetchCOMEDKFees(fetcher);assert.equal(good.records.length,500);
 assert.equal(combineFeeQuotes({comedk:good.records}).length,575);assert.ok(combineFeeQuotes({fra:[{id:'fra-demo'}]}).some(x=>x.id==='comedk26-0'));assert.equal(combineFeeQuotes().length,86);
 rows[0].amount++;await assert.rejects(fetchCOMEDKFees(fetcher));rows[0].amount--;
 rows[1].id=rows[0].id;await assert.rejects(fetchCOMEDKFees(fetcher));
});
