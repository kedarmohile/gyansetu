import test from 'node:test';import assert from 'node:assert/strict';import {summarizeImpact,validSnapshot} from './metrics-policy.mjs';
test('low counts disclose nothing',()=>assert.deepEqual(summarizeImpact(19,12,'2026-12'),{period:'2026-12',state:'collecting',requests:null,resolved:null}));
test('small complementary category suppresses resolution',()=>{assert.equal(summarizeImpact(45,42,'2026-12').resolved,null);assert.equal(summarizeImpact(45,3,'2026-12').resolved,null);});
test('sufficient groups show bands only',()=>assert.deepEqual(summarizeImpact(65,25,'2026-12'),{period:'2026-12',state:'reported',requests:'50–99',resolved:'20–49'}));
test('invalid aggregate and unexpected keys rejected',()=>{assert.throws(()=>summarizeImpact(1,2,'2026-12'));assert.throws(()=>summarizeImpact(5,2,'2026-13'));assert.equal(validSnapshot({...summarizeImpact(0,0,'2026-12'),email:'x'}),false);});
test('allowlisted snapshots only',()=>{assert.equal(validSnapshot(summarizeImpact(0,0,'2026-12')),true);assert.equal(validSnapshot(summarizeImpact(100,20,'2026-12')),true);assert.equal(validSnapshot({period:'2026-12',state:'reported',requests:'2',resolved:null}),false);});

import {readFileSync} from 'node:fs';
test('committed public snapshot contains only approved aggregate fields',()=>assert.equal(validSnapshot(JSON.parse(readFileSync(new URL('../public-progress.json',import.meta.url),'utf8'))),true));
