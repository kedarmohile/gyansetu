import assert from 'node:assert/strict';
import {costKeys,costTotals,scenarioAmounts} from './react-study-panels.mjs';
import {budgetFor,COST_ROWS} from './budget.mjs';

const blank=scenarioAmounts(null,'blank');
assert.ok(Object.values(blank).every(v=>v==='0'));
assert.deepEqual(Object.keys(blank),costKeys);
assert.equal(costTotals({...blank,fee:'12345',grant:'1000',family:'2000'}).shortfall,9345);
assert.equal(costTotals({...blank,fee:'500',grant:'1000',family:'2000'}).shortfall,0);
for(const profileId of ['engineer','doctor','abroad','science','polytechnic','iti']){
 const b=budgetFor(profileId);if(!b?.scenarios)continue;
 for(const [i,row] of b.scenarios.entries()){
  const values=scenarioAmounts(b,String(i));
  assert.ok(COST_ROWS.every(([k])=>Number(values[k])>=0));
  assert.equal(costTotals({...values,grant:'0',family:'0'}).total,row.courseCash,profileId+' scenario '+i);
 }
}
console.log('Journey study cost panels: scenario totals, blank/reset and shortfall tests passed.');
