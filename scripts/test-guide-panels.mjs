// Fixture tests of React panel render and interaction callbacks; no browser visual claim.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../guide.mjs',import.meta.url),'utf8');
const panelSource=source.slice(source.indexOf('function ReactGuidePanel('),source.indexOf('const groupCount=id=>'));
const helpSource=source.slice(source.indexOf('function helpCopy('),source.indexOf('function showHelp('));
const h=(type,props,...children)=>({type,props:props||{},children});
function flat(node){if(node==null||typeof node==='boolean')return [];if(Array.isArray(node))return node.flatMap(flat);if(typeof node!=='object')return [node];return [node,...node.children.flatMap(flat)]}
const fixture=()=>{let pdf=false,calls=[];
 const p={title:'Pilot',overview:'Overview evidence',action:'Action',reviewed:'2026',sources:[{id:'flight',name:'Official licensing',kind:'official',url:'https://example.org/license.pdf'}],notices:[{title:{en:'Exam notice'},cycle:'2026',deadline:'31 Dec',checked:'1 Dec',url:'https://example.org/notice'}]};
 const context={reactRuntime:{React:{createElement:h,Fragment:'fragment',useState:()=>[pdf,next=>{pdf=next}]}},selectedAnswer:()=>p,selectedRoadmap:()=>({prepare:'Prepare equipment',process:'Process details',docs:'Document checklist',sourceFocus:'Check licensing'}),selectedProfile:()=>({group:'careers'}),categoryDescriptions:()=>({back:'Back',start:'Start',next:'Next',help:'Get help',resolved:'Resolved',current:'Verify current data',resources:'Resources'}),label:x=>x,treeLabel:x=>x,selected:'pilot',selectedGroup:'careers',GROUPS:[{id:'careers',label:{en:'Careers'}}],language:'en',viewName:x=>x,STUDY_IDS:[],window:{},reviewRisk:true,currentRisk:true,FORM:'https://forms.example.org',WA:'https://wa.me/12622196714',PROJECT_DOCS:{},sourceId:'flight',input:{focus(){}},groupGrid:{querySelector:()=>null},showGroup:id=>calls.push(id),showHome:()=>calls.push('home'),selectView:(...args)=>calls.push(args),renderView:()=>calls.push('render'),plainInline:s=>s,URL};
 const ctx=vm.createContext(context);vm.runInContext(helpSource+panelSource+';globalThis.panel=ReactGuidePanel;',ctx);
 return {ctx,calls,render:view=>flat(ctx.panel({view}))}
};
test('overview preserves journey, cost and personalized help pathways',()=>{
 const {render,calls}=fixture(),nodes=render('overview');
 assert.ok(nodes.some(x=>x.type==='a'&&x.props.href==='journeys/index.html?path=pilot&lang=en'));
 assert.ok(nodes.some(x=>x.type==='a'&&x.props.href==='fees.html?lang=en'));
 const help=nodes.find(x=>x.type==='button'&&x.children[0]==='Get help');help.props.onClick();
 assert.deepEqual(Array.from(calls[0]),['pilot','help',null])
});
test('risk help keeps private form, production WhatsApp and both cautions; PDF is explicit opt-in',()=>{
 const {render}=fixture(),help=render('help');
 assert.ok(help.includes('risk'));assert.ok(help.includes('safety'));
 assert.ok(help.some(x=>x.type==='a'&&x.props.href==='https://forms.example.org'));
 assert.ok(help.some(x=>x.type==='a'&&x.props.href.startsWith('https://wa.me/12622196714?text=')));
 const before=render('source');assert.ok(!before.some(x=>x.type==='iframe'));
 before.find(x=>x.type==='button'&&x.children[0]==='pdfPreview').props.onClick();
 const frame=render('source').find(x=>x.type==='iframe');assert.equal(frame.props.sandbox,'allow-same-origin');assert.equal(frame.props.referrerPolicy,'no-referrer');
});
test('steps and source notices retain guidance, evidence and navigation',()=>{
 const {render,calls}=fixture();
 assert.ok(render('step').includes('Action'));
 const prepare=render('step').find(x=>x.type==='button'&&x.children[0]==='nextSection: prepare');
 prepare.props.onClick();assert.deepEqual(Array.from(calls[0]),['pilot','prepare',null]);
 assert.ok(render('sources').includes('Exam notice • 2026'));
 const doc=render('docs');assert.ok(doc.includes('Document checklist'));assert.ok(doc.includes('checklistNote'));
});


const searchSource=source.slice(source.indexOf('function ReactSearchResults('),source.indexOf('function renderSearchResults('));
test('React search results preserve pathway selection, empty state and localized help',()=>{
 const calls=[];const p={id:'pilot',label:{en:'Pilot',mr:'पायलट',hi:'पायलट'},overview:{en:'Flying',mr:'उड्डाण',hi:'उड़ान'}};
 const ctx=vm.createContext({reactRuntime:{React:{createElement:h,Fragment:'fragment'}},searchMode:'matches',matching:['pilot'],PROFILES:[p],language:'en',label:x=>x,selectView:(...args)=>calls.push(args),unknownSearchHelp:()=>calls.push('help')});
 vm.runInContext(searchSource+';globalThis.render=ReactSearchResults;',ctx);
 for(const lang of ['en','mr','hi']){
  ctx.language=lang;const nodes=flat(ctx.render());assert.ok(nodes.includes(p.label[lang]));assert.ok(nodes.includes(p.overview[lang]));nodes.find(x=>x.type==='button').props.onClick();assert.deepEqual(Array.from(calls.at(-1)),['pilot','overview']);
 }
 ctx.searchMode='unknown';const unknown=flat(ctx.render());assert.ok(unknown.includes('unknown'));unknown.find(x=>x.type==='button').props.onClick();assert.equal(calls.at(-1),'help');
 ctx.searchMode='';assert.equal(ctx.render(),null);
});
