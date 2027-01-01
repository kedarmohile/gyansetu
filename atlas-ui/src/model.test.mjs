import test from 'node:test';import assert from 'node:assert/strict';
import {tools,searchItems,toolUrl,catalogItems,url} from './model.mjs';
test('all discovery modules have three labels, unique ids and local paths',()=>{assert.equal(new Set(tools.map(t=>t.id)).size,tools.length);for(const t of tools){assert.ok(t.label.en&&t.label.mr&&t.label.hi);assert.ok(!t.path.startsWith('http'));}});
test('school and college links differ, PIN only in hash',()=>{assert.equal(toolUrl(tools[0],'mr','416509'),'./institutions/directory.html?lang=mr&kind=school#pin=416509');assert.equal(toolUrl(tools[1],'en'),'./institutions/directory.html?lang=en&kind=college');assert.ok(!toolUrl(tools[2],'hi','416509').includes('416509'));assert.ok(!toolUrl(tools[0],'mr','invalid').includes('#'));});
test('multilingual and alias search returns relevant tools',()=>{for(const [q,l,id] of [['school','en','schools'],['शाळा','mr','schools'],['IELTS','en','international'],['collateral','en','funding'],['soil','en','farm'],['नौकरी','hi','training']])assert.ok(searchItems(q,tools,l).some(x=>x.id===id),q);assert.deepEqual(searchItems('zzzzzz',tools,'en'),[]);});
test('catalog profile links retain stable path ids',()=>{const [p]=catalogItems([], [{id:'pilot',group:'careers',label:{en:'Pilot',mr:'पायलट',hi:'पायलट'},aliases:['aviation']}]).slice(-1);assert.equal(toolUrl(p,'en'),'./journeys/index.html?path=profile-pilot&lang=en');assert.equal(searchItems('aviation',[p],'en')[0].id,'profile-pilot');});

import {GROUPS,PROFILES} from '../../knowledge/catalog.mjs';
import contentA from '../../journeys/content-a.mjs';
import contentB from '../../journeys/content-b.mjs';
import {EXTRA_JOURNEYS} from './extra-journeys.mjs';
import {journeyProfiles,calendar} from './model.mjs';
test('universal search includes canonical 74 pathways in all three languages',()=>{
 const profiles=journeyProfiles(PROFILES,EXTRA_JOURNEYS);
 const items=catalogItems(GROUPS,profiles);
 assert.equal(profiles.length,74);
 assert.equal(new Set(items.map(p=>p.id)).size,items.length);
 const known=new Set([...PROFILES.map(p=>p.id),...GROUPS.map(g=>'group-'+g.id)]);
 assert.deepEqual(EXTRA_JOURNEYS.map(p=>p.id),[...contentA,...contentB].filter(p=>{if(known.has(p.id))return false;known.add(p.id);return true;}).map(p=>p.id));
 for(const p of profiles)for(const l of ['en','mr','hi']){
  assert.ok(p.label[l],p.id+' '+l);
  const hit=searchItems(p.label[l],items,l).find(x=>x.id==='profile-'+p.id);
  assert.ok(hit,p.id+' '+l);
  assert.equal(toolUrl(hit,l),'./journeys/index.html?path=profile-'+p.id+'&lang='+l);
 }
 for(const [q,id] of [['cse','computer-science'],['civil','civil-engineering'],['mechanical','mechanical-engineering'],['ece','electronics-engineering'],['machine learning','ai-data-science']]){
  assert.ok(searchItems(q,items,'en').some(x=>x.id==='profile-'+id),q);
 }
 assert.ok(searchItems('calendar',items,'en').some(x=>x.id===calendar.id));
 assert.equal(toolUrl(calendar,'mr'),'./opportunities.html?lang=mr');
});
