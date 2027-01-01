// Real browser component regression. Run from repo root:
// CHROMIUM_PATH=/usr/bin/chromium node tests/react-journey-browser.mjs
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import {buildActionChecklist} from '../journeys/first-job.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><html lang="en"><title>Journey React tests</title><section id="phases"></section><section id="first-job-plan"></section></html>');return}
  if(url.pathname==='/favicon.ico'){res.writeHead(204).end();return}
  const path=resolve(root,'.'+decodeURIComponent(url.pathname));
  if(!path.startsWith(root+sep))return res.writeHead(403).end();
  res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'}).end(await readFile(path))
 }catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({acceptDownloads:true});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);
 const result=await page.evaluate(async()=>{
  const {React,createRoot,flushSync}=await import('/assets/react-runtime.mjs');
  const {createJourneyReact}=await import('/journeys/react-journey.mjs');
  const {ACTION_PLANS,actionPlanView}=await import('/journeys/first-job.mjs');
  const {createProviderQuote}=await import('/journeys/provider-quotes.mjs');
  const ProviderQuote=createProviderQuote(React);
  const renderer=createJourneyReact(React,createRoot,flushSync);
  const target=document.querySelector('#first-job-plan'),phase=document.querySelector('#phases');
  let plans=0,downloads=0,phaseActions=0,quotes=0;
  const quoteTarget=document.createElement('div');document.body.append(quoteTarget);const quoteRoot=createRoot(quoteTarget);
  for(const profileId of Object.keys(ACTION_PLANS))for(const lang of ['en','mr','hi']){
   renderer.mountActionPlan(target,profileId,lang);
   const view=actionPlanView(profileId,lang);
   if(target.dataset.reactOwned!=='true')throw Error('Missing React-owned plan');
   if(target.querySelector('h3').textContent!==view.title)throw Error(profileId+' title');
   const cards=[...target.querySelectorAll('article')];
   if(cards.length!==4||cards.some((card,i)=>card.querySelector('h4').textContent!==view.steps[i].label||card.querySelector('p').textContent!==view.steps[i].text))throw Error(profileId+' '+lang+' action mismatch');
   const link=target.querySelector('a');
   if(link.getAttribute('href')!==view.sourceUrl||link.rel!=='noopener noreferrer')throw Error(profileId+' source mismatch');
   if(target.querySelector('button').textContent!==view.downloadLabel)throw Error(profileId+' missing download');
   flushSync(()=>quoteRoot.render(React.createElement(ProviderQuote,{profileId,lang,key:profileId+lang})));
   if(quoteTarget.querySelectorAll('#provider-quote-compare input').length!==14)throw Error(profileId+' '+lang+' quote input mismatch');quotes++;
   plans++;renderer.unmountAll();
   if(target.childNodes.length||target.dataset.reactOwned)throw Error('React cleanup failed');
  }
  quoteRoot.unmount();quoteTarget.remove();if(quotes!==222)throw Error('Quote route coverage');
  const model={title:'Journey',expand:'Open all',collapse:'Collapse all',notice:'Plan carefully',labels:{when:'When',tasks:'Tasks',done:'Complete',sources:'Official resources',next:'Continue'},phases:Array.from({length:6},(_,i)=>({title:'Phase '+(i+1),step:{when:'Before applying',tasks:['Task A','Task B'],done:'Verified evidence',hasLinks:true,links:[{url:'https://example.org/',label:'Official resource',external:true,period:'2026'}],routes:[{url:'/journeys/index.html?path=science',label:'Science'}]}}))};
  renderer.mountPhases(phase,model);
  if(phase.querySelectorAll('.phase-checklist').length!==6||phase.querySelectorAll('.phase-task-list li').length!==12||phase.querySelectorAll('.phase-done').length!==6)throw Error('Missing phase actions');
  const details=()=>[...phase.querySelectorAll('details')];
  if(details().filter(d=>d.open).length!==1)throw Error('Incorrect initial expansion');
  const [expand,collapse]=phase.querySelectorAll('button');
  expand.click();phaseActions++;if(details().filter(d=>d.open).length!==6)throw Error('Expand all failed');
  collapse.click();phaseActions++;if(details().some(d=>d.open))throw Error('Collapse all failed');
  renderer.unmountAll();
  renderer.mountActionPlan(target,'pilot','mr');
  return {plans,phaseActions};
 });
 assert.equal(result.plans,222);assert.equal(result.phaseActions,2);
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#first-job-plan button').click()]);
 assert.equal(download.suggestedFilename(),'gyansetu-pilot-mr.txt');
 assert.equal((await readFile(await download.path(),'utf8')).replace(/^\uFEFF/,''),buildActionChecklist('pilot','mr'));
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({...result,downloads:1,runtimeErrors:errors.length}));
}finally{await browser.close();server.close()}

