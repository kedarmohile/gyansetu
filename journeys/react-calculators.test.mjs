import test from 'node:test';
import assert from 'node:assert/strict';
import {careerCashflow,ECONOMICS_FIELDS,evidenceFor} from './career-economics.mjs';
import {hourPlan,HOUR_FIELDS,HOUR_REFERENCES,PILOT_HOUR_ROUTES} from './pilot-hour-building.mjs';
import {calculatorComponents} from './react-calculators.mjs';

function mock(values=[]){
 let i=0;const state=values.slice();
 return {state,React:{createElement:(type,props,...children)=>({type,props:props??{},children}),Fragment:'fragment',useState:init=>{const k=i++;if(state[k]===undefined)state[k]=init;return [state[k],next=>state[k]=typeof next==='function'?next(state[k]):next]}}}
}
const flatten=n=>n==null||typeof n==='boolean'?[]:Array.isArray(n)?n.flatMap(flatten):typeof n==='object'?[n,...n.children.flatMap(flatten)]:[n];
test('Career cashflow React keeps all inputs, blank validation and all localized references',()=>{
 for(const lang of ['mr','hi','en']){
  const m=mock();const {CareerEconomics}=calculatorComponents(m.React);const tree=flatten(CareerEconomics({profileId:'doctor',lang}));
  const input=tree.filter(x=>x.type==='input');assert.equal(input.length,14);
  assert.deepEqual(input.map(x=>x.props.id),ECONOMICS_FIELDS.map(([id])=>'economics-'+id));
  assert.ok(input.every(x=>x.props.value===''));
  tree.find(x=>x.type==='button').props.onClick();assert.equal(m.state[2],true);
  for(const r of evidenceFor('doctor'))assert.ok(tree.some(x=>x.type==='a'&&x.props.href===r.url))
 }
 const v=Object.fromEntries(ECONOMICS_FIELDS.map(([id])=>[id,'0']));Object.assign(v,{fees:'1000',living:'100',months:'12',delay:'3',income:'500',ongoing:'200',savings:'500'});
 const cash=careerCashflow(v);assert.equal(cash.peak,2500);assert.equal(cash.gap,2000);
 const m=mock([v]);const tree=flatten(calculatorComponents(m.React).CareerEconomics({profileId:'pilot',lang:'en'}));tree.find(x=>x.type==='button').props.onClick();assert.deepEqual(m.state[1],cash);assert.equal(m.state[2],false);
});
test('Hour-building React retains references, defaults and authorization requirement',()=>{
 const m=mock();const tree=flatten(calculatorComponents(m.React).HourBuilding());assert.equal(tree.filter(x=>x.type==='input').length,10);
 assert.equal(tree.find(x=>x.props?.id==='hour-current').props.value,'250');
 assert.equal(tree.find(x=>x.props?.id==='hour-target').props.value,'1500');
 assert.equal(tree.find(x=>x.props?.id==='hour-work').props.value,'unknown');
 for(const [, ,url] of PILOT_HOUR_ROUTES)assert.ok(tree.some(x=>x.type==='a'&&x.props.href===url));
 for(const [,url] of HOUR_REFERENCES)assert.ok(tree.some(x=>x.type==='a'&&x.props.href===url));
 const v=Object.fromEntries(HOUR_FIELDS.map(([id])=>[id,'0']));Object.assign(v,{current:'250',target:'1500',paid:'50',rental:'10',rate:'185',wage:'30'});
 assert.equal(hourPlan({...v,work:'unknown'}),null);
 const result=hourPlan({...v,work:'confirmed'});assert.equal(result.remaining,1250);assert.equal(result.months,21);
 const populated=flatten(calculatorComponents(mock([v,'USD','confirmed',true]).React).HourBuilding());assert.ok(populated.some(x=>typeof x==='string'&&x.includes('Hours remaining: 1250')&&x.includes('Flying months: 21')));
});
