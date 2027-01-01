import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NORTHERN_FEE_ADMISSIONS as rows} from '../institutions/northern-fees-2027.mjs';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {scoreStatus,filterRows,STREAMS} from '../institutions/explorer-core.mjs';
import {details} from '../institutions/institution-contacts.mjs';
const get=id=>rows.find(r=>r.id===id);
const sh=rows.filter(r=>r.state==='Himachal Pradesh');
const cu=rows.filter(r=>r.state==='Punjab');
test('177 distinct 2027–28 fee records with 148 Himachal Pradesh and 29 Punjab observations, no programme duplication',()=>{
 assert.equal(rows.length,177);
 assert.equal(sh.length,148);
 assert.equal(cu.length,29);
 assert.ok(rows.every(r=>r.year==='2027–28'&&r.amount>0&&r.streams.length&&r.streams.every(s=>s in STREAMS)&&r.source.startsWith('https://')&&r.additionalSources.every(s=>s.url.startsWith('https://'))&&DOMESTIC_ADMISSIONS.some(x=>x.id===r.id)));
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.equal(sh.filter(r=>r.program==='PhD Management').length,1);
 assert.ok(!rows.some(r=>/Melbourne/.test(r.program)));
});
test('Shoolini fees use non-domicile base, separate alternate domicile and refundable security',()=>{
 for(const r of sh){
  const c=r.components;
  assert.equal(r.amount,2*c.semesterFee+c.refundableAcademicSecurity);
  assert.equal(c.hpJkFirstYearAcademic,2*c.hpJkSemesterFee+c.refundableAcademicSecurity);
  assert.match(r.note,/5% annually/);
 }
 assert.equal(get('shoolini-2027-b-com-hons').amount,176000);
 assert.equal(get('shoolini-2027-b-com-hons').components.hpJkFirstYearAcademic,151000);
 assert.equal(get('shoolini-2027-b-tech-cse').amount,288000);
 assert.equal(get('shoolini-2027-mba-finance').amount,506000);
 assert.ok(sh.filter(r=>/LEET/.test(r.program)).every(r=>r.requirements.length===0&&/lateral-entry/.test(r.note)));
});
test('Chandigarh annualization excludes fees with unverified timing',()=>{
 for(const r of cu)assert.equal(r.amount,2*r.components.semesterFee);
 assert.equal(get('cuchd-2027-bcom').amount,179800);
 assert.equal(get('cuchd-2027-be-cse').amount,330000);
 assert.equal(get('cuchd-2027-be-cse').components.uniformFeeListed,2500);
 assert.equal(get('cuchd-2027-travel').amount,125000);
 assert.ok(cu.every(r=>/no award is assumed/.test(r.note)));
});
test('Actual score rule only matches verified applicable threshold; other scores remain unknown or incomplete',()=>{
 assert.equal(scoreStatus(get('shoolini-2027-b-com-hons'),{exam:'board',score:50}),'minimum-met');
 assert.equal(scoreStatus(get('shoolini-2027-bba-general'),{exam:'board',score:54}),'below-minimum');
 assert.equal(scoreStatus(get('shoolini-2027-b-pharmacy'),{exam:'pcb',score:65}),'minimum-met');
 assert.equal(scoreStatus(get('shoolini-2027-bsc-hons-agriculture'),{exam:'board',score:90}),'unknown');
 assert.equal(scoreStatus(get('cuchd-2027-bsc-cs'),{exam:'board',score:90}),'incomplete');
 assert.equal(scoreStatus(get('cuchd-2027-bcom'),{exam:'board',score:50}),'minimum-met');
 assert.equal(scoreStatus(get('cuchd-2027-bcom'),{exam:'cat',score:99}),'unknown');
 assert.equal(scoreStatus(get('cuchd-2027-be-cse'),{exam:'board',score:95}),'unknown');
 assert.ok(filterRows(rows,{state:'Punjab',budget:150000,includeUnknownFee:false}).every(r=>r.amount<=150000));
 assert.ok(filterRows(rows,{state:'Himachal Pradesh',exam:'board',score:55,onlyMatches:true}).every(r=>scoreStatus(r,{exam:'board',score:55})==='minimum-met'));
});
test('official admissions contacts independently match both campuses; wrong state must not borrow a phone',()=>{
 const a=details(sh[0].institution,sh[0].state);
 assert.equal(a.email,'admissions@shooliniuniversity.com'); assert.match(a.address,/173229/); assert.match(a.phone,/^\+91/);
 const b=details(cu[0].institution,cu[0].state);
 assert.equal(b.email,'admissions@cumail.in'); assert.match(b.address,/140413/); assert.match(b.map,/google.com\/maps/);
 assert.equal(details('Chandigarh University','Uttar Pradesh').phone,'');
 assert.equal(details('Shoolini University','Punjab').email,'');
});

import {campusPoint,pinReference,distanceToRow} from '../institutions/campus-distance.mjs';
test('177 current northern programme fee observations map only to their physical campus',()=>{
 assert.equal(rows.length,177);
 for(const row of rows){const point=campusPoint(row);assert(point,row.id);assert.equal(point.name,row.institution);assert.equal(point.state,row.state);assert(point.postalSource.startsWith('https://'));assert.equal(distanceToRow(row,point),0);}
});
test('campus references do not claim postal centroids or assign lookalike campuses',()=>{
 assert.equal(pinReference('173229')?.name,'Shoolini University, Solan');assert.equal(pinReference('140413')?.name,'Chandigarh University, Gharuan, Mohali');
 for(const row of [{country:'India',state:'Uttar Pradesh',institution:'Chandigarh University'},{country:'India',state:'Punjab',institution:'Chandigarh University'},{country:'India',state:'Himachal Pradesh',institution:'Shoolini University Online'},{country:'USA',state:'Punjab',institution:'Chandigarh University, Gharuan, Mohali'}])assert.equal(campusPoint(row),null);
});


test('six official metro campus points and one exact Goa alias cover their 74 programme observations',()=>{
 const groups=[
  ['Daulat Ram College, Delhi','Delhi',17,'110007',28.6881826,77.2057117],
  ['Deen Dayal Upadhyaya College, Delhi','Delhi',15,'110078',28.605602,77.037462],
  ['M.D. Shah Mahila College, Mumbai','Maharashtra',14,'400064',19.190806,72.842170],
  ['M.S. Ramaiah College of Arts, Science and Commerce, Bengaluru','Karnataka',14,'560054',13.031844,77.565902],
  ['Appasaheb Jedhe Arts, Commerce & Science College, Pune','Maharashtra',7,'411002',18.507315,73.856425],
  ['Manipal Institute of Technology, Manipal','Karnataka',1,'576104',13.352031,74.793832],
  ['St. Xavier’s College, Mapusa','Goa',6,'403507',15.597961,73.808095]
 ];
 for(const [institution,state,count,pin,lat,lon] of groups){
  const group=DOMESTIC_ADMISSIONS.filter(r=>r.institution===institution&&r.state===state);
  assert.equal(group.length,count,institution);
  for(const row of group){
   const point=campusPoint(row);assert(point,row.id);
   assert.equal(point.state,state);assert.equal(point.pin,pin);assert.equal(point.lat,lat);assert.equal(point.lon,lon);
   assert(point.source.startsWith('https://'));assert.equal(distanceToRow(row,point),0);
   assert.equal(campusPoint({...row,country:'USA'}),null);
   assert.equal(campusPoint({...row,state:'Odisha'}),null);
   assert.equal(campusPoint({...row,institution:institution+' other campus'}),null);
  }
 }
 assert.equal(pinReference('110078'),null,'Dwarka PIN is shared with NSUT');
 assert.equal(pinReference('560054'),null,'Ramaiah PIN is shared with the medical college');
 assert.equal(pinReference('411002')?.name,'Appasaheb Jedhe Arts, Commerce & Science College, Pune');
 assert.notEqual(campusPoint({country:'India',state:'Delhi',institution:'Netaji Subhas University of Technology (NSUT)'}),campusPoint({country:'India',state:'Delhi',institution:'Deen Dayal Upadhyaya College, Delhi'}));
 assert.notEqual(campusPoint({country:'India',state:'Karnataka',institution:'Manipal Institute of Technology, Bengaluru'}),campusPoint({country:'India',state:'Karnataka',institution:'Manipal Institute of Technology, Manipal'}));
 assert.equal(campusPoint({country:'India',state:'Maharashtra',institution:'HSNC University, Mumbai (campus varies by programme)'}),null);
});


test('six named campus points expand 34 previously unlocated programmes without cross-campus inference',()=>{
 const groups=[
  ['The ICFAI University, Mizoram, Aizawl','Mizoram',9,'796025',23.80064,92.72789],
  ['Manipur Institute of Technology, Manipur University, Canchipur','Manipur',18,'795003',24.7507,93.9336],
  ['Sharda University, Greater Noida','Uttar Pradesh',2,'201310',28.47384,77.484725],
  ['V. M. Salgaocar College of Law, Panaji','Goa',1,'403002',15.482287,73.811517],
  ['Birla Institute of Technology, Patna','Bihar',2,'800014',25.5956,85.0860],
  ['CHRIST University, Bangalore Central Campus','Karnataka',2,'560029',12.933743,77.606527]
 ];
 for(const [institution,state,count,pin,lat,lon] of groups){
  const matches=DOMESTIC_ADMISSIONS.filter(r=>r.institution===institution&&r.state===state);
  assert.equal(matches.length,count);
  for(const row of matches){
   const point=campusPoint(row);
   assert(point,row.id);assert.equal(point.pin,pin);assert.equal(point.lat,lat);assert.equal(point.lon,lon);
   assert.match(point.source,/^https:\/\//);assert.match(point.postalSource,/^https:\/\//);
   assert.equal(distanceToRow(row,point),0);assert.equal(campusPoint({...row,state:'Delhi'}),null);
   assert.equal(campusPoint({...row,country:'USA'}),null);assert.equal(campusPoint({...row,institution:institution+' other campus'}),null);
  }
 }
 const origin=pinReference('795003');
 assert.match(origin.name,/entrance/);
 assert.equal(campusPoint({country:'India',institution:'Manipur Institute of Technology, Takyelpat',state:'Manipur'}),null);
 assert.equal(campusPoint({country:'India',institution:'CHRIST University, Bangalore Kengeri Campus',state:'Karnataka'}),null);
});

test('new source-backed Chandigarh programme observations preserve fees, duration and conservative score handling',()=>{
 assert.equal(get('cuchd-2027-culinary').components.uniformFeeListed,6050);
 assert.equal(get('cuchd-2027-culinary').amount,225000);
 assert.equal(get('cuchd-2027-mba-business-analytics').amount,399800);
 assert.equal(get('cuchd-2027-be-cse-ai').amount,385000);
 assert.equal(scoreStatus(get('cuchd-2027-mca-data-science'),{exam:'gradPercent',score:55}),'incomplete');
 assert.equal(scoreStatus(get('cuchd-2027-be-cse-ai'),{exam:'board',score:70}),'incomplete');
 assert.equal(scoreStatus(get('cuchd-2027-physiotherapy'),{exam:'board',score:80}),'unknown');
 assert.equal(scoreStatus(get('cuchd-2027-medical-laboratory'),{exam:'board',score:80}),'unknown');
 assert.match(get('cuchd-2027-optometry').note,/medical officer/);
 assert.match(get('cuchd-2027-physiotherapy').note,/40%/);
 assert.match(get('cuchd-2027-bsc-medical').note,/not an MBBS/);
});
