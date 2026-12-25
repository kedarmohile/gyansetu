// Regression tests of React-owned component state and interactions, using the real
// admission and directory modules and deterministic network fixtures. This harness
// does not replace browser/device visual and event-dispatch acceptance checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
let harness,generation=0;
const shim=`export const React=globalThis.__gsReactHarness.React;
export const createRoot=globalThis.__gsReactHarness.createRoot;`;
const mockedURL='data:text/javascript,'+encodeURIComponent(shim);
registerHooks({resolve(specifier,context,next){if(specifier.endsWith('/assets/react-runtime.mjs'))return {url:mockedURL+"#"+generation,shortCircuit:true};return next(specifier,context)}});
function setup(search,hash=''){
 generation++;
 let component,state=[],index=0,tree,effects=[];
 const React={Fragment:Symbol('fragment'),createElement(type,props,...children){return {type,props:props||{},children}},useState(initial){let i=index++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return [state[i],next=>state[i]=typeof next==='function'?next(state[i]):next]},useRef(value){let i=index++;if(!(i in state))state[i]={current:value};return state[i]},useEffect(effect){let i=index++;if(!(i in state)){state[i]=true;effects.push(effect)}}};
 function draw(){index=0;tree=component.type(component.props);for(const effect of effects.splice(0))effect();return tree}
 function find(node,id){if(!node||typeof node!=='object')return null;if(Array.isArray(node)){for(const child of node){const x=find(child,id);if(x)return x}return null}if(node.props?.id===id)return node;return find(node.children,id)}
 function x(id){const node=find(draw(),id);assert.ok(node,'missing element '+id);return node}
 function change(id,value){x(id).props.onChange({target:{value,checked:value}});draw()}
 async function click(id){await x(id).props.onClick();draw()}
 globalThis.document={documentElement:{},querySelector:()=>({})};
 globalThis.location={search,hash,href:'https://gyansetuindia.org/institutions/explore.html'+search,origin:'https://gyansetuindia.org'};
 globalThis.__gsReactHarness=harness={React,createRoot(){return {render(el){component=el;draw()}}},x,change,click,draw,text(node){if(node==null||typeof node==='boolean')return '';if(typeof node!=='object')return String(node);if(Array.isArray(node))return node.map(harness.text).join('');if(typeof node.type==='function')return harness.text(node.type(node.props));return harness.text(node.children)}};
 return harness
}
const file=(kind)=>kind+'-01234567890123456789.json';
const manifest={schema:1,built:'fixture',sources:{school:{edition:'School fixture'},college:{edition:'College fixture'}},kinds:Object.fromEntries(['school','college'].map(kind=>[kind,{count:2,states:[{name:'Karnataka',count:2,districts:[{name:'Belagavi',count:2,file:file(kind)}]}]}]))};
const requests=[];
globalThis.fetch=async url=>{
 const u=String(url);requests.push(u);
 const json=u.endsWith('manifest.json')?manifest:u.endsWith(file('college'))?[['GS-1','Fixture College','','Karnataka'],['GS-2','Fixture Institute','','Karnataka']]:u.endsWith(file('school'))?[['GS-S1','Fixture School','590001','Karnataka'],['GS-S2','Other School','','Karnataka']]:u.endsWith('590001.json')?[{pincode:'590001',officename:'Belgaum',Districtname:'Belgaum',statename:'Karnataka'}]:null;
 return {ok:json!==null,json:async()=>json}
};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('directory: language, kind, district load, text search, explicit PIN lookup and result application',async()=>{
 const H=setup('?kind=school&lang=en','#pin=590001');
 await import('../institutions/directory-react.mjs?integration');
 await flush();
 assert.equal(H.x('kind').props.value,'school');
 assert.equal(H.x('language').props.value,'en');
 assert.equal(H.x('pin').props.value,'590001');
 assert.ok(!requests.some(x=>x.endsWith('590001.json')),'PIN never fetched before explicit click');
 H.change('state','0');H.change('district','0');await H.click('load');
 assert.match(H.text(H.x('records')),/Fixture School/);
 H.change('query','Other');assert.doesNotMatch(H.text(H.x('records')),/Fixture School/);assert.match(H.text(H.x('records')),/Other School/);
 H.change('kind','college');assert.equal(H.x('state').props.value,'');
 await H.click('pin-find');const pinBox=H.x('pin-results');assert.match(H.text(pinBox),/Belgaum/);
 const apply=pinBox.children.flat(Infinity).find(x=>x?.type==='button');assert.ok(apply);await apply.props.onClick();await flush();
 assert.equal(H.x('state').props.value,'0');assert.equal(H.x('district').props.value,'0');assert.match(H.text(H.x('records')),/Fixture College/);
 H.change('language','mr');assert.match(H.text(H.x('title')),/भारत संस्था निर्देशिका/);assert.equal(H.x('state').props.value,'');
});
test('programme explorer: path preset, score validation, component requirements, filters, reset and directory lookup',async()=>{
 const H=setup('?path=doctor');
 await import('../institutions/explorer-react.mjs?integration');
 await flush();
 assert.equal(H.x('stream').props.value,'medical');
 H.change('stream','international');H.change('exam','ielts');
 assert.equal(H.x('bands').props.hidden,false);
 assert.equal(H.x('listening').props.max,9);
 H.change('score','10');assert.equal(H.x('score').props['aria-invalid'],true);
 assert.match(H.text(H.x('status')),/valid score/);
 H.change('score','7');for(const id of ['listening','reading','speaking','writing'])H.change(id,'7');
 assert.equal(H.x('score').props['aria-invalid'],false);
 H.change('matches',true);assert.match(H.text(H.x('status')),/evidence matches/);
 // Selection uses the same row and evidence model as search.
 H.change('matches',false);
 H.change('budget','-100');assert.equal(H.x('budget').props['aria-invalid'],true);
 await H.click('reset');assert.equal(H.x('stream').props.value,'medical');assert.equal(H.x('exam').props.value,'');
 H.change('stream','all');const cards=H.x('results').children.flat(Infinity).filter(x=>x?.props?.onCompare);
 assert.ok(cards.length>=3,'at least three comparison candidates');
 for(const card of cards.slice(0,3)){card.props.onCompare();H.draw()}
 assert.match(H.text(H.x('programme-compare')),/3 \/ 3 selected/);
 assert.match(H.text(H.x('programme-compare')),/Official source/);
 H.change('query','unmatched-query');assert.match(H.text(H.x('programme-compare')),/3 \/ 3 selected/);
 await H.click('compare-remove-0');assert.match(H.text(H.x('programme-compare')),/2 \/ 3 selected/);
 await H.click('compare-clear');assert.match(H.text(H.x('programme-compare')),/0 \/ 3 selected/);
 H.change('pin','590001');await H.click('pin-find');await flush();assert.equal(H.x('country').props.value,'India');assert.equal(H.x('state').props.value,'Karnataka');
 assert.match(H.text(H.x('directory-results')),/Fixture College/);
});
