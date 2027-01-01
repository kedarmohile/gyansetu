// Local browser regression only. Run from the site root with Chromium + Playwright installed:
// node tests/journey-mobile.mjs
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import {PROFILES} from '../knowledge/catalog.mjs';
import a from '../journeys/content-a.mjs';
import b from '../journeys/content-b.mjs';
import {PHASE_ACTIONS} from '../journeys/phase-actions.mjs';
import {ACTION_PLANS,buildActionChecklist} from '../journeys/first-job.mjs';
import '../journeys/study-panels.test.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=createServer(async (req,res)=>{
 try {
   const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
   if(req.url==='/favicon.ico'){res.writeHead(204).end();return}
   if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return}
   let p=path;if((await stat(p)).isDirectory())p=resolve(p,'index.html');
   const data=await readFile(p);
   res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);
 }catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const ids=[...new Set([...PROFILES.map(p=>p.id),...[...a,...b].filter(p=>!p.id.startsWith('group-')).map(p=>p.id)])];
assert.equal(ids.length,74);
const selectedIds=process.env.ACTION_PHASES_ONLY==='1'?ids.filter(id=>PHASE_ACTIONS[id]):ids;
const widths=[320,375,390,768],langs=['en','mr','hi'];
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--disable-dev-shm-usage']});
const failures=[],counts={profiles:0,layouts:0,interactions:0,tables:0,scrollable:0,runtimeErrors:0,actionPlans:0,checklistDownloads:0};
async function check(page,id,lang,width,stage){
 await page.setViewportSize({width,height:850});
 const info=await page.evaluate(()=>{
  const d=document.documentElement, width=d.clientWidth;
  const tables=[...document.querySelectorAll('.table-scroll')];
  const visible=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'});
  const overflow=visible.filter(e=>!e.closest('.table-scroll,.skip,.visually-hidden')&&e.tagName!=='LEGEND').filter(e=>{const r=e.getBoundingClientRect();return r.left< -1.1||r.right>width+1.1}).slice(0,5).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,60),right:Math.round(e.getBoundingClientRect().right),left:Math.round(e.getBoundingClientRect().left)}));
  const tableBad=tables.filter(e=>{const r=e.getBoundingClientRect();return r.right>width+1.1||r.left< -1.1||!['auto','scroll'].includes(getComputedStyle(e).overflowX)}).length;
  const controls=[...document.querySelectorAll('button,input,select,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0}).filter(e=>e.getBoundingClientRect().height<41).map(e=>e.tagName+':'+Math.round(e.getBoundingClientRect().height)).slice(0,6);
  return {width,scroll:d.scrollWidth,bodyScroll:document.body.scrollWidth,overflow,tableBad,controls,tables:tables.length,scrollable:tables.filter(t=>t.scrollWidth>t.clientWidth+1).length,h1:document.querySelectorAll('h1').length,lang:d.lang,evidence:!!document.querySelector('#evidence'),budget:!!document.querySelector('#preparation-budget')};
 });
 counts.layouts++;counts.tables+=info.tables;counts.scrollable+=info.scrollable;
 const issues=[];
 if(info.width!==width||info.scroll>width+1||info.bodyScroll>width+1||info.overflow.length)issues.push('horizontal overflow');
 if(info.tableBad)issues.push('table container');
 if(info.controls.length)issues.push('small touch controls');
 if(info.h1!==1||info.lang!==lang||!info.evidence||!info.budget)issues.push('missing expected content');
 if(issues.length)failures.push({id,lang,width,stage,issues,...info});
}
let cursor=0;
async function worker(){
 const context=await browser.newContext({viewport:{width:390,height:850},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 const page=await context.newPage();
 let active='';page.on('pageerror',e=>{counts.runtimeErrors++;failures.push({id:active,error:e.message})});
 page.on('response',r=>{if(r.url().startsWith(origin+'/')&&!r.ok()&&r.status()!==304)failures.push({id:active,url:r.url(),status:r.status()})});
 try{
  for(;;){
   const index=cursor++;if(index>=selectedIds.length)break;
   const id=selectedIds[index];active=id;
   await page.goto(origin+'/journeys/index.html?path='+encodeURIComponent(id)+'&lang=en',{waitUntil:'domcontentloaded'});
   await page.locator('#evidence').waitFor();
   await page.locator('#phases[data-react-owned=true]').waitFor();
   await page.locator('#first-job-plan[data-react-owned=true]').waitFor();
   for(const lang of langs){
    // Real language buttons, not URL-only rendering; verify active state and layout.
    if(lang!=='en'){await page.locator('#languages button[data-lang='+lang+']').click();counts.interactions++}
    assert.equal(await page.locator('#languages button[data-lang='+lang+']').getAttribute('aria-pressed'),'true',id+':'+lang);
    await page.locator('#phases[data-react-owned=true]').waitFor();
    await page.locator('#first-job-plan[data-react-owned=true]').waitFor();
    // Expand every disclosure to expose long multilingual content and validate responsive containment.
    await page.evaluate(()=>document.querySelectorAll('#app details').forEach(d=>{d.open=true}));
    if(PHASE_ACTIONS[id]){
     assert.equal(await page.locator('.phase-checklist').count(),6,id+' checklist count');
     assert.equal(await page.locator('.phase-done').count(),6,id+' completion criteria');
     assert.equal(await page.locator('.phase-when').count(),6,id+' timing criteria');
     assert.ok(await page.locator('.phase-task-list > li').count()>=12,id+' actions');
    }
    // Check the new action plan and direct jump in every language, using the actual DOM.
    const photo=page.locator('.hero-visual [data-path-photo] img');
    await photo.waitFor();
    assert.equal(await photo.getAttribute('src'),'./photos/'+id+'.webp',id+' pathway image');
    assert.equal(await photo.evaluate(async img=>{await img.decode();return img.naturalWidth>0}),true,id+' decoded image');
    const plan=page.locator('#first-job-plan');
    assert.equal(await plan.count(),1,id+' action plan '+lang);
    assert.equal(await page.locator('a[href="#first-job-plan"]').count(),1,id+' direct action link');
    assert.equal(await plan.locator('article').count(),4,id+' four milestones');
    const texts=await plan.locator('article p').allTextContents();
    assert.deepEqual(texts,ACTION_PLANS[id].steps.map(s=>s[lang]),id+' localized milestones');
    assert.equal(await plan.locator('a').getAttribute('href'),ACTION_PLANS[id].url,id+' official reference');
    counts.actionPlans++;
    if(id==='science'||id==='pilot'){
     const [download]=await Promise.all([page.waitForEvent('download'),plan.locator('button').click()]);
     assert.equal(download.suggestedFilename(),'gyansetu-'+id+'-'+lang+'.txt');
     assert.equal((await readFile(await download.path(),'utf8')).replace(/^\uFEFF/,''),buildActionChecklist(id,lang));
     counts.checklistDownloads++;
    }
    for(const width of widths)await check(page,id,lang,width,'expanded');
    // Exercise genuine phase controls and check collapse and expansion on a phone width.
    await page.setViewportSize({width:390,height:850});
    const phaseButtons=page.locator('.phase-actions button');
    if(await phaseButtons.count()>=2){
     // Programmatic click triggers the same DOM events; avoids scrolling very tall pages.
     await phaseButtons.nth(1).evaluate(e=>e.click());counts.interactions++;
     assert.equal(await page.locator('.journey-list details[open]').count(),0,id+' phase collapse');
     await phaseButtons.nth(0).evaluate(e=>e.click());counts.interactions++;
     assert.equal(await page.locator('.journey-list details[open]').count(),await page.locator('.journey-list details').count(),id+' phase expansion');
    }
    // Every emitted study panel is React-owned, with retained section/label IDs.
    for(const sectionId of ['costs','scholarships','funding','institution-directory','regional']){
     const panel=page.locator('#'+sectionId);
     if(await panel.count())assert.equal(await panel.getAttribute('data-react-owned'),'true',id+':'+lang+' '+sectionId);
    }
    const directory=page.locator('#institution-query');
    if((id==='science'||id==='abroad')&&await directory.count()){
     const results=page.locator('#institution-directory .cards-small').last();
     await directory.fill('zzzz-no-such-institution-zzzz');
     assert.equal(await results.locator('details').count(),0,id+' empty shortlist');
     await directory.fill('');
     counts.interactions+=2;
    }
    // Verify every emitted interactive select can update, without navigating external links.
    for(const select of await page.locator('#app select').all()){
     const value=await select.locator('option').last().getAttribute('value');
     if(value!==null){await select.selectOption(value);counts.interactions++}
    }
    const cost=page.locator('#cost-fee');
    if(await cost.count()){
     // Clear all estimate fields, then exercise actual calculator input and output.
     assert.ok(await page.locator('.cost-form input[type=number]').evaluateAll(es=>es.every(e=>e.value==='0')),id+' blank calculator '+lang);
     await cost.fill('12345');counts.interactions++;
     const total=await page.locator('.cost-totals output').first().innerText();
     const ascii=total.replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/[^0-9]/g,'');
     assert.equal(Number(ascii),12345,id+' calculator '+lang+': '+total);
     await page.locator('#cost-grant').fill('1000');
     await page.locator('#cost-family').fill('2000');
     const remaining=await page.locator('.cost-totals output').last().innerText();
     assert.equal(Number(remaining.replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/[^0-9]/g,'')),9345,id+' shortfall '+lang);
     counts.interactions+=2;
    }
   }
   counts.profiles++;
   if(counts.profiles%10===0)console.log('Progress',counts.profiles+'/74', 'layout checks',counts.layouts,'failures',failures.length);
  }
 }finally{await context.close()}
}

// Separate study-abroad page: verify actual UI at 12 viewport/language combinations.
async function internationalCheck(){
 const context=await browser.newContext({viewport:{width:390,height:850},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 const page=await context.newPage();
 page.on('pageerror',e=>failures.push({id:'international',error:e.message}));
 try{
  await page.goto(origin+'/international.html?lang=en',{waitUntil:'domcontentloaded'});
  await page.locator('#questions .int-q').first().waitFor();
  let layouts=0;
  for(const lang of langs){
   await page.locator('[data-lang="'+lang+'"]').click();
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   for(const width of widths){
    await page.setViewportSize({width,height:850});
    const size=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
    if(size.scroll>size.viewport+1)failures.push({id:'international',lang,width,issue:'horizontal overflow',...size});
    layouts++;
   }
   const first=page.locator('#questions .int-q').first();
   await first.locator('input[type=radio]').first().check();
   await first.locator('[data-check]').click();
   assert.ok(await first.locator('[role=status]').count()||await first.locator('[id^=feedback-]').isVisible());
   await page.locator('#field-fx').fill('0');
   assert.ok(await page.locator('#totals [role=alert]').isVisible());
   await page.locator('#field-fx').fill('85');
   assert.equal(await page.locator('#totals .int-summary strong').count(),3);
   for(const option of await page.locator('#country option').all()){
    await page.locator('#country').selectOption(await option.getAttribute('value'));
    assert.equal(await page.locator('#totals .int-summary strong').count(),3);
   }
  }
  console.log('International study centre:',layouts,'language/viewport checks; quiz, cost inputs and destinations passed');
 }finally{await context.close()}
}

try{
 await Promise.all(Array.from({length:Number(process.env.MOBILE_WORKERS)||4},()=>worker()));
 if(!process.env.ACTION_PHASES_ONLY)await internationalCheck();
 console.log('Mobile browser regression:',JSON.stringify(counts));
 if(failures.length){console.error(JSON.stringify(failures.slice(0,12),null,2));console.error('Total failures:',failures.length);process.exitCode=1}
 else console.log('All '+selectedIds.length+' selected pathways × 3 languages × 4 emulated mobile widths passed real Chromium layout checks.');
}finally{await browser.close();await new Promise(r=>server.close(r))}
