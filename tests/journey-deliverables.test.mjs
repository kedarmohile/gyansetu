import assert from 'node:assert/strict';
import { PHASE_ACTIONS as base } from '../journeys/phase-actions.mjs';
import {PHASE_ACTIONS as detailed, PHASE_DELIVERABLES as artifacts} from '../journeys/phase-deliverables.mjs';

assert.equal(Object.keys(base).length, 74);
assert.deepEqual(Object.keys(artifacts).sort(),Object.keys(base).sort());
const seen=new Set();
let phasesVerified=0;
for (const [slug, phases] of Object.entries(detailed)) {
  assert.equal(phases.length,6,slug);
  for (const [index, phase] of phases.entries()) {
    const old=base[slug][index], item=artifacts[slug][index];
    for (const lang of ['en','mr','hi']) {
      assert(item[lang]?.trim().length>=10,slug+'/'+index+'/'+lang);
      assert(phase.steps[0][lang].includes(item[lang]),slug+'/'+index+'/'+lang);
      assert(phase.done[lang].includes(item[lang]));
      assert(phase.done[lang].includes(old.done[lang]));
    }
    assert(!seen.has(item.en),slug+'/'+index+' duplicate deliverable');
    seen.add(item.en);
    assert.deepEqual(phase.steps.slice(1),old.steps);
    assert.deepEqual(phase.links,old.links);
    assert.deepEqual(phase.routes,old.routes);
    assert.deepEqual(phase.when,old.when);
    phasesVerified++;
  }
}
assert.equal(phasesVerified,444);
console.log('74 pathways, 444 unique stage deliverables, 1,332 translated evidence gates; all old actions, milestones, routes and links preserved.');
