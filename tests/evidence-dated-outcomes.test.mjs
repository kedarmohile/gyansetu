import test from 'node:test';
import assert from 'node:assert/strict';
import {EDUCATION_EVIDENCE as E} from '../journeys/enrichment-education.mjs';
import {LIVELIHOOD_EVIDENCE as L} from '../journeys/enrichment-livelihood.mjs';
const expected={
 'computer-science':['COEP Pune: Computer Science','IIT Madras online data-science programme'],
 'civil-engineering':['COEP Pune: Civil Engineering'],
 'mechanical-engineering':['COEP Pune: Mechanical Engineering'],
 'electronics-engineering':['COEP Pune: Electronics & Telecommunication'],
 'engineer':['COEP Pune: public engineering','Goa College of Engineering','BITS Pilani Goa','NIT Karnataka: 2024–25'],
 'iim':['IIM Ahmedabad: audited 2025'],
 'architecture-design':['NID 2024–25'],
 'law':['NLSIU Bengaluru'],
 'veterinary':['KVAFSU Karnataka'],
 'nurse':['Delhi nursing officer'],
 'pilot':['DGCA output: commercial pilot'],
 'ai-data-science':['IIT Madras online data-science','Karya:'],
 'dairy':['Anisha Samant: Goa'],
 'farming':['Goa Khola chilli'],
 'genai':['Karya:','Bleetech Innovations:'],
 'teacher':['Bleetech Innovations:'],
 'merchant-navy':['IMU Chennai:'],
 'hotel':['IHM Goa:','Apprenticeships in Maharashtra'],
 'iti':['Apprenticeships in Maharashtra'],
 'business-setup':['PM Vishwakarma: September'],
 'startup':['NIT Karnataka: startup incubation']
};
const records=id=>[...(E[id]||[]),...(L[id]||[])];
test('new records are trilingual and have official HTTPS sources with correct case/outcome categories',()=>{
 for(const [id,prefixes] of Object.entries(expected))for(const prefix of prefixes){
  const found=records(id).filter(r=>r.title.en.startsWith(prefix));
  assert.equal(found.length,1,`${id}: ${prefix}`);
  const r=found[0];assert.ok(['case','outcome'].includes(r.kind));
  assert.equal(new URL(r.url).protocol,'https:');
  for(const lang of ['en','mr','hi'])assert.ok(r.title[lang]&&r.body[lang]?.length>50,`${id}: ${lang}`);
 }
});
test('branch-specific denominators cannot accidentally share a different branch’s placement figures',()=>{
 const values={'computer-science':[159,146],'civil-engineering':[65,40],'mechanical-engineering':[124,105],'electronics-engineering':[73,60]};
 for(const [id,[total,placed]] of Object.entries(values)){
   const r=records(id).find(x=>x.title.en.startsWith('COEP Pune:'));
   assert.ok(r.body.en.includes(`${placed} placements among ${total}`));
   assert.ok(r.body.en.includes('not a national rate'));
 }
});
test('programme metrics distinguish licence, registration, experience and placement outcomes',()=>{
 for(const [id,prefix,qualifier] of [
 ['pilot','DGCA output','not an airline hiring count'],
 ['merchant-navy','IMU Chennai','does not prove sea-time berths'],
 ['business-setup','PM Vishwakarma: September','not loan sanction'],
 ['iti','Apprenticeships in Maharashtra','not permanent jobs'],
 ['iim','IIM Ahmedabad: audited 2025','not take-home salary'],
 ['nurse','Delhi nursing officer','not annual vacancies']
 ]) assert.ok(records(id).find(r=>r.title.en.startsWith(prefix)).body.en.includes(qualifier));
});