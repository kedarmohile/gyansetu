import test from 'node:test';
import assert from 'node:assert/strict';
import {DOMESTIC_ADMISSIONS} from '../institutions/domestic-admissions.mjs';
import {CAMPUS_POINTS,campusPoint,pinReference,distanceToRow} from '../institutions/campus-distance.mjs';

const batch=[
 ['St. Xavier’s College Jaipur','Rajasthan','302029',9],
 ["St Xavier's College, Mapusa, Goa",'Goa','403507',5],
 ['VIT Chennai','Tamil Nadu','600127',3],
 ['VIT Bhopal','Madhya Pradesh','466114',5],
 ['VIT-AP, Amaravati','Andhra Pradesh','522241',3],
 ['Assam Agricultural University, Jorhat','Assam','785013',4],
 ['Biswanath College of Agriculture, Biswanath Chariali','Assam','784176',1],
 ['National Institute of Technology Srinagar','Jammu and Kashmir','190006',8]
];
test('published campus evidence expands domestic programme distance coverage',()=>{
 assert.ok(CAMPUS_POINTS.length>=43);
 assert.ok(DOMESTIC_ADMISSIONS.filter(campusPoint).length>=516);
 for(const [institution,state,pin,count] of batch){
  const row={institution,state,country:'India',program:'Example'};
  const point=campusPoint(row);
  assert.ok(point,institution);
  assert.equal(point.pin,pin);
  assert.match(point.source,/^https:\/\//);
  assert.equal(pinReference(pin),point);
  assert.equal(distanceToRow(row,point),0);
  const matching=DOMESTIC_ADMISSIONS.filter(r=>campusPoint(r)===point);
  assert.ok(matching.length>=count,institution);
  assert.equal(campusPoint({...row,country:'USA'}),null);
  assert.equal(campusPoint({...row,state:'Delhi'}),null);
  assert.equal(campusPoint({...row,institution:institution+' other campus'}),null);
 }
});
test('separate VIT and Assam sites and uncertain campuses do not share points',()=>{
 const row=(institution,state)=>({institution,state,country:'India',program:'Example'});
 assert.ok(distanceToRow(row('VIT Bhopal','Madhya Pradesh'),pinReference('600127'))>700);
 assert.ok(distanceToRow(row('Assam Agricultural University, Jorhat','Assam'),pinReference('784176'))>75);
 assert.equal(campusPoint(row('VIT','Tamil Nadu')),null);
 assert.equal(campusPoint(row('Assam Agricultural University','Assam')),null);
 assert.equal(campusPoint(row('HSNC University, Mumbai (campus varies by programme)','Maharashtra')),null);
 assert.equal(campusPoint(row('Sindhu Central University, Khaltse','Ladakh')),null);
});
