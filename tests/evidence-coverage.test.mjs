import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cycle,classify,summarize,buildReport} from '../scripts/evidence-coverage.mjs';
const now=new Date('2026-12-27T00:00:00Z');
test('cycle rollover and past-cycle flags',()=>{
 assert.equal(cycle(now),'2026-27');
 assert.equal(cycle(new Date('2027-06-30T00:00:00Z')),'2026-27');
 assert.equal(classify({year:'2025-26',source:'https://example.org'},now,'live').action,'find-current-cycle');
 assert.equal(classify({year:'2025-26',source:'https://example.org'},now,'historical').action,'retain-historical-label');
});
test('missing dates and unsafe or missing sources are never treated as verified',()=>{
 assert.equal(classify({year:'2026-27',source:'https://example.org'},now).action,'check-published-source');
 assert.equal(classify({source:'http://example.org'},now).action,'fix-source');
 assert.equal(classify({source:'https://user:pwd@example.org'},now).action,'fix-source');
 assert.equal(classify({source:'https://example.org',reviewed:'2026-07-01'},now).review,'review-due');
 assert.equal(classify({source:'https://example.org',reviewed:'2027-07-01'},now).review,'invalid-review-date');
});
test('deduplicates page anchors without collapsing records',()=>{
 const r=summarize([{source:'https://example.org/a#page=1'},{source:'https://example.org/a#page=2'}],now);
 assert.equal(r.records,2);assert.equal(r.sourceCount,1);assert.equal(r.review['not-dated'],2);
});
test('live repository report covers all data families without inventing bulk totals',()=>{
 const r=buildReport(now);
 assert.equal(Object.keys(r.datasets).length,10);
 assert.ok(r.datasets.domesticAdmissions.records>=237);
 assert.ok(r.datasets.embeddedFees.records>=313);
 assert.ok(r.datasets.otherCostSchedules.records>=6);
 assert.ok(r.datasets.officialContacts.records>50);
 assert.ok(r.examPackCount>=30);
 assert.ok(r.pathwayEvidenceKeys.length>30);
 assert.ok(r.notes.some(x=>x.includes('not included')));
});
