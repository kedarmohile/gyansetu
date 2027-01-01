import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EVENTS,SOURCES,selectEvents,calendarICS,indiaDate,CATEGORIES,TYPES} from './calendar.mjs';
test('unique dates, source provenance and translations',()=>{
 assert.equal(EVENTS.length,93);assert.equal(new Set(EVENTS.map(e=>e.id)).size,EVENTS.length);
 for(const e of EVENTS){assert.match(e.date,/^\d{4}-\d{2}-\d{2}$/);assert.ok(!e.end||e.end>=e.date);assert.ok(SOURCES[e.source].url.startsWith('https://')); assert.ok(CATEGORIES[e.category]&&TYPES[e.type]); for(const l of ['en','mr','hi'])assert.ok(e.title[l]);}
});
test('India dates are not UTC dates at midnight boundary',()=>assert.equal(indiaDate(new Date('2026-12-24T19:00:00Z')),'2026-12-25'));
test('filters retain ongoing windows, omit past, match language and do not invent application dates',()=>{
 assert.equal(selectEvents({today:'2026-12-25'}).length,89);
 assert.equal(selectEvents({today:'2026-12-25',query:'COMEDK',type:'application'}).length,0);
 assert.equal(selectEvents({today:'2027-04-20',query:'MHT CET'}).length,1);
 assert.equal(selectEvents({today:'2027-04-27',query:'MHT CET'}).length,0);
 assert.ok(selectEvents({today:'2027-01-01',query:'नागरी सेवा'}).length>0);
 assert.equal(selectEvents({today:'2028-01-01'}).length,0);
});
test('calendar file contains correct exclusive end dates and tentative flags',()=>{
 const events=selectEvents({today:'2027-04-20',query:'MHT CET'});
 const ics=calendarICS(events,new Date('2026-12-25T00:00:00Z'));
 assert.match(ics,/DTSTART;VALUE=DATE:20270416/);assert.match(ics,/DTEND;VALUE=DATE:20270427/);assert.match(ics,/STATUS:TENTATIVE/);
 assert.ok(ics.split('\r\n').every(l=>Buffer.byteLength(l)<=75));assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});

test('new routes preserve official milestones and counselling windows',()=>{
 assert.equal(selectEvents({today:'2026-12-26',category:'business',type:'counselling'}).length,2);
 assert.equal(selectEvents({today:'2026-12-26',query:'IPMAT',type:'application'}).length,0);
 assert.match(calendarICS(selectEvents({today:'2027-06-14',query:'BUMAT',type:'counselling'})),/DTEND;VALUE=DATE:20270616/);
 assert.equal(selectEvents({today:'2027-06-15',query:'BUMAT',type:'counselling'}).length,1);
});

test('NSP student deadlines are tentative, dated, and not represented as exam or verification dates',()=>{
 const rows=selectEvents({today:'2026-12-27',category:'scholarships'});assert.equal(rows.length,6);
 assert.ok(rows.every(e=>e.type==='application'&&e.date==='2026-12-31'&&e.certainty==='provisional'&&e.source==='nsp'));
 assert.equal(selectEvents({today:'2027-01-01',category:'scholarships'}).length,0);
});

test('new national engineering routes are source-labelled and respect paper gaps',()=>{
 const jee=selectEvents({query:'JEE Main',type:'exam',today:'2026-12-31'});
 assert.equal(jee.length,3);
 assert.equal(jee.find(e=>e.id==='jee-main-paper1-exam-first').end,'2027-01-24');
 assert.ok(jee.every(e=>e.date!=='2027-01-25'));
 assert.equal(selectEvents({query:'JEE Main',type:'city',today:'2026-12-31'}).length,0);
 assert.equal(selectEvents({query:'JEE Main',type:'city',includePast:true}).length,1);
 assert.equal(selectEvents({query:'BITSAT',type:'application',today:'2026-12-31'}).length,2);
 assert.equal(selectEvents({query:'BITSAT',type:'slot',today:'2027-04-09'}).length,2);
 assert.equal(selectEvents({query:'VITEEE',type:'exam',today:'2027-05-02'}).length,1);
 assert.equal(selectEvents({query:'SRMJEEE',type:'exam',today:'2027-06-20'}).length,1);
});

 test('School innovation submission deadline is distinct from admission and examination',()=>{
 const rows=selectEvents({today:'2027-01-01',category:'school',type:'submission'}); assert.equal(rows.length,1);
 assert.equal(rows[0].date,'2027-01-31');assert.equal(rows[0].source,'aimMarathon');assert.equal(rows[0].certainty,'announced');
 assert.equal(selectEvents({today:'2027-02-01',category:'school'}).length,0);
 assert.equal(selectEvents({today:'2027-01-01',category:'school',type:'exam'}).length,0);
 assert.match(calendarICS(rows),/DTEND;VALUE=DATE:20270201/);
 });
