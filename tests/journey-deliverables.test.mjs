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

import {AUDITS} from '../journeys/practical-audit.mjs';
import {PILOT_DIRECTORY,PILOT_FEES,PILOT_PROVIDER_ELIGIBILITY,PILOT_CONVERSION_PROVIDERS,pilotTotal} from '../journeys/practical-pilot.mjs';
assert.deepEqual(Object.keys(AUDITS).sort(),Object.keys(base).sort());
for(const [slug,items] of Object.entries(AUDITS)){
 assert.equal(items.length,4,slug);
 for(const item of items)assert(typeof item==='string'&&item.length>=40,slug);
}
assert.equal(PILOT_DIRECTORY.length,42);
assert.equal(new Set(PILOT_DIRECTORY.map(x=>x[0])).size,42);
assert.equal(PILOT_FEES.length,4);
assert.equal(PILOT_PROVIDER_ELIGIBILITY.length,4);
assert.equal(PILOT_CONVERSION_PROVIDERS.length,7);
const costs={package:5500000,kit:250000,monthly:17000,months:18,extraSE:0,rateSE:0,extraME:0,rateME:0,external:0,other:0,contingency:0};
assert.equal(pilotTotal(costs).total,6056000);
assert.equal(pilotTotal({...costs,extraSE:10,rateSE:23500}).total,6291000);
assert.equal(pilotTotal({...costs,monthly:''}),null);
assert.equal(pilotTotal({...costs,other:-1}),null);
assert.equal(pilotTotal({...costs,contingency:101}),null);
console.log('74 pathway audit records, 42 flying organisations, four official CPL fee examples, seven conversion programmes and cost arithmetic validated.');

import {CAREER_PROGRESSION} from '../journeys/career-progression.mjs';
import {PILOT_HOUR_ROUTES,hourPlan} from '../journeys/pilot-hour-building.mjs';
assert.deepEqual(Object.keys(CAREER_PROGRESSION).sort(),Object.keys(base).filter(k=>k!=='pilot').sort());
for(const [k,v] of Object.entries(CAREER_PROGRESSION)){assert.equal(v.length,3,k);for(const x of v)assert(x.length>40,k);}
assert(PILOT_HOUR_ROUTES.length>=10);
const plan={current:250,target:1500,paid:60,rental:0,rate:185,wage:30,rating:7995,living:1500,delay:2,other:1000,work:'confirmed'};
assert.deepEqual(hourPlan(plan),{remaining:1250,months:21,paidHours:1250,rentalHours:0,gross:43495,income:37500,net:5995,elapsed:23});
assert.equal(hourPlan({...plan,work:'unknown'}),null);
assert.equal(hourPlan({...plan,wage:''}),null);
assert.equal(hourPlan({...plan,target:200}),null);
assert.equal(hourPlan({...plan,paid:0,rental:60,wage:0,work:'unknown'}).gross,274745);
console.log('73 career progression paths and paid/rental hour-building, authorization gate and cost models validated.');

import {careerCashflow,evidenceFor} from '../journeys/career-economics.mjs';
const cash={fees:100000,equipment:10000,exams:5000,move:5000,living:10000,months:12,delay:3,stipend:8000,paidMonths:6,grant:20000,savings:50000,income:30000,ongoing:12000,debt:3000};
assert.deepEqual(careerCashflow(cash),{peak:202000,net:202000,gap:152000,surplus:15000,recovery:14,stressGap:182000,stressSurplus:9000});
assert.throws(()=>careerCashflow({...cash,fees:''}));assert.throws(()=>careerCashflow({...cash,paidMonths:13}));assert.throws(()=>careerCashflow({...cash,months:1.5}));assert.throws(()=>careerCashflow({...cash,living:-1}));assert.equal(careerCashflow({...cash,income:0}).recovery,null);assert(evidenceFor('doctor').length>=4);assert(evidenceFor('iti').length>0);assert(evidenceFor('nurse').length>0);assert(evidenceFor('merchant-navy').length>0);console.log('Conservative cash-flow, invalid input, downside and official evidence checks passed.');
