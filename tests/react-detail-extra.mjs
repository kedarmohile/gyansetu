import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+sep))return res.writeHead(403).end();res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(await readFile(file));}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--disable-dev-shm-usage','--no-sandbox']});
 for(const width of [375,1440]){
  const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await page.goto(origin+'/journeys/index.html?path=pilot&lang=en');const hours=page.locator('#pilot-hour-building[data-react-owned=true]');await hours.waitFor();
  const hourValues={current:250,target:1500,paid:50,rental:10,rate:185,wage:30,rating:100,living:100,delay:3,other:100};
  for(const [id,val] of Object.entries(hourValues))await hours.locator('#hour-'+id).fill(String(val));
  await hours.locator('#hour-work').selectOption('unknown');assert.match(await hours.locator('[aria-live]').textContent(),/paid hours require confirmed/);
  await hours.locator('#hour-work').selectOption('confirmed');assert.match(await hours.locator('[aria-live]').textContent(),/Hours remaining: 1250 · Flying months: 21/);
  for(const lang of ['mr','hi','en']){
   await page.goto(origin+'/journeys/index.html?path=doctor&lang='+lang);
   const cash=page.locator('#career-economics[data-react-owned=true]');await cash.waitFor();assert.equal(await cash.locator('input').count(),14);
   const quote=page.locator('#provider-quote-compare');
   await quote.locator('summary').click();
   assert.equal(await quote.locator('input').count(),14);
   for(const input of await quote.locator('input').all())await input.fill('0');
   await quote.locator('#quote-a-base').fill('10000');
   await quote.locator('#quote-a-extra0').fill('1500');
   await quote.locator('#quote-a-deposit').fill('2000');
   const quoteResult=await quote.locator('.progression-grid').textContent();
   assert.match(quoteResult,/(13,500|१३,५००)/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await quote.locator('button').click();
   assert.equal(await quote.locator('#quote-a-base').inputValue(),'');
   await quote.locator('summary').click();

   await cash.locator('button').click();assert.ok((await cash.locator('.economics-results').textContent()).length>0);
   for(const input of await cash.locator('input').all())await input.fill('0');
   for(const [id,val] of Object.entries({fees:1000,living:100,months:12,delay:3,income:500,ongoing:200,savings:500}))await cash.locator('#economics-'+id).fill(String(val));
   await cash.locator('button').click();assert.equal(await cash.locator('.economics-results article').count(),5);
   await cash.locator('#economics-paidMonths').fill('13');await cash.locator('button').click();assert.equal(await cash.locator('.economics-results article').count(),0);
  }
  async function selectProfile(id,view){
   await page.goto(origin+'/guide.html?lang=en&topic=study');
   await page.locator('.pathway-card').first().waitFor({state:'attached'});
   const info=await page.evaluate(async({id,view})=>{
    const {PROFILES}=await import('/knowledge/engine.mjs');
    const { UI }=await import('/knowledge/enrichment/study/navigator.mjs');
    const {REGIONAL_UI}=await import('/knowledge/enrichment/study/regional.mjs');
    const {SUPPORT_UI}=await import('/knowledge/enrichment/study/support.mjs');
    return {title:PROFILES.find(p=>p.id===id).label.en,view:({study:UI.title.en,regional:REGIONAL_UI.title.en,scholarships:SUPPORT_UI.scholarships.en,fundcompare:SUPPORT_UI.funding.en})[view]}
   },{id,view});
   await page.locator('#pathway-cards details').evaluateAll(ds=>ds.forEach(d=>d.open=true));
   await page.locator('.pathway-card').filter({has:page.getByText(info.title,{exact:true})}).first().click();
   const btn=view==='study'?page.getByRole('button',{name:info.view,exact:true}):page.locator('#panel button.secondary-action').last();
   await btn.click();const panel=page.locator('#panel[data-react=guide]');await panel.waitFor();return panel
  }
  const regional=await selectProfile('college','regional');await regional.locator('#regional-region').waitFor();
  const regionOpts=await regional.locator('#regional-region option').evaluateAll(es=>es.map(e=>e.value));assert.ok(regionOpts.length>1);
  await regional.locator('#regional-region').selectOption(regionOpts[1]);assert.equal(await regional.locator('#regional-region').inputValue(),regionOpts[1]);assert.equal(await page.evaluate(()=>document.activeElement.id),'regional-region');
  await regional.locator('#regional-region').selectOption(regionOpts[0]);await regional.locator('.stage-link').first().click();assert.ok(await regional.locator('h3').count()>1);assert.ok(await regional.locator('a[target=_blank]').count()>0);
  const scholarships=await selectProfile('scholarship','scholarships');await scholarships.locator('#support-stage').waitFor();await scholarships.locator('.stage-link').first().click();assert.ok(await scholarships.locator('h3').count()>3);assert.ok(await scholarships.locator('a[target=_blank]').count()>0);
  const funds=await selectProfile('funding','fundcompare');await funds.locator('#support-where').waitFor();
  const compare=await page.evaluate(async()=>{const {SUPPORT_UI}=await import('/knowledge/enrichment/study/support.mjs');return SUPPORT_UI.compareTwo.en});
  await funds.getByRole('button',{name:compare,exact:true}).click();await funds.locator('#support-first').waitFor();assert.equal(await funds.locator('.loan-compare article').count(),2);
  const first=await funds.locator('#support-first').inputValue();await funds.locator('#support-second').selectOption(first);assert.equal(await funds.locator('.loan-compare').count(),0);
  const study=await selectProfile('college','study');assert.ok(await study.locator('.stage-link').count()||await study.locator('form').count());
  if(await study.locator('.stage-link').count())await study.locator('.stage-link').first().click();
  assert.ok(await study.locator('h3').count()>0);
  await page.goto(origin+'/guide.html?lang=en');
  await page.locator('#q').fill('zzzzzzunmatchedtest');
  await page.locator('#search-button').click();
  const results=page.locator('#search-results[data-react=guide]');
  await results.locator('.notice').waitFor();
  await results.locator('button.small').click();
  await page.locator('#panel[data-react=guide] a[href^="https://wa.me/12622196714"]').waitFor({state:'attached'});
  assert.deepEqual(errors,[]);await page.close();console.log(width+'px: React cashflow, pilot hour-building, regional filters/cutoffs, scholarships, loan comparison and study wizard passed');
 }
 // The optional module must not disable the guide when blocked.
 const fallback=await browser.newPage();
 let releaseOptional;const optionalGate=new Promise(resolve=>{releaseOptional=resolve});
 await fallback.route('**/*',async r=>{
  if(r.request().url().includes('guide-specialized-react.mjs')){await optionalGate;return r.abort()}
  return r.request().url().startsWith(origin+'/')?r.continue():r.abort();
 });
 try{
  await fallback.goto(origin+'/guide.html?lang=en&topic=study',{waitUntil:'commit'});
  await fallback.locator('#q').waitFor();
  assert.equal(await fallback.locator('#q').isDisabled(),true,'static form must not submit before the runtime binds');
  assert.equal(await fallback.locator('#search-button').isDisabled(),true);
 }finally{releaseOptional()}
 await fallback.locator('.pathway-card').first().waitFor({state:'attached'});
 assert.equal(await fallback.locator('#q').isEnabled(),true,'legacy specialized fallback keeps guide search usable');
 assert.equal(await fallback.locator('#search-button').isEnabled(),true);
 await fallback.close();
}finally{await browser?.close();server.close();}

