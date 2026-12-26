import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {PROFILES} from '../knowledge/catalog.mjs';
import {buildTree} from '../knowledge/tree.mjs';
import {findById} from '../journeys/journey-core.mjs';
import contentA from '../journeys/content-a.mjs';
import contentB from '../journeys/content-b.mjs';
import {chromium} from 'playwright';
const root=resolve(new URL('..',import.meta.url).pathname);
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.json':'application/json'};
const server=createServer(async(req,res)=>{try{
 const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+sep))return res.writeHead(403).end();
 const body=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(body)
}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const baseTree=buildTree(),ids=[...new Set([...PROFILES.map(p=>p.id),...[...contentA,...contentB].filter(p=>p.id&&!findById(baseTree,p.id)).map(p=>p.id)])];
assert.equal(ids.length,74);
let browser,views=0,interactions=0;
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--disable-dev-shm-usage','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:375,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 for(const path of ids){
  await page.goto(origin+'/journeys/index.html?path='+encodeURIComponent(path)+'&lang=en');
  for(const lang of ['en','mr','hi']){
   if(lang!=='en')await page.locator('#languages [data-lang="'+lang+'"]').click();
   await page.locator('[data-visual="timeline"]').waitFor();
   assert.ok(await page.locator('[data-visual="timeline"] button').count()>=3,path);
   assert.ok(await page.locator('[data-visual="connections"] a').count()>0,path);
   assert.equal(await page.locator('#first-job-plan .gs-progress-check input').count(),4,path);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path+' '+lang+' horizontal overflow');
   views++;
  }
 }
 // Validate the actual rendered homepage photos at mobile and desktop widths in all languages.
 for(const width of [375,1440]){
  await page.setViewportSize({width,height:850});
  for(const lang of ['mr','hi','en']){
   await page.goto(origin+'/index.html?lang='+lang);
   await page.locator('.journey-card [data-photo]').first().waitFor();
   const cards=await page.locator('.journey-card [data-photo]').evaluateAll(async els=>Promise.all(els.map(async el=>{
    const background=getComputedStyle(el).backgroundImage;
    const src=background.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    if(!src)return {id:el.dataset.photo,background,loaded:false};
    const img=new Image();img.src=src;
    try{await img.decode();return {id:el.dataset.photo,background,loaded:img.naturalWidth>0}}catch{return {id:el.dataset.photo,background,loaded:false}}
   })));
   assert.equal(cards.length,9,lang+' '+width);
   assert.equal(new Set(cards.map(c=>c.background)).size,9,lang+' '+width+' duplicate photos');
   assert.ok(cards.every(c=>c.loaded),lang+' '+width+' broken photos');
  }
 }
 // Verify actual controls, not merely DOM existence.
 await page.setViewportSize({width:1440,height:900});
 await page.goto(origin+'/journeys/index.html?path=pilot&lang=en');
 await page.locator('[data-visual="timeline"] button').nth(3).click();
 assert.ok(await page.locator('#phases .journey-list details').nth(3).evaluate(d=>d.open));interactions++;
 const check=page.locator('#first-job-plan .gs-progress-check input').first();await check.check();
 assert.equal(await page.locator('[data-visual="progress"] progress').evaluate(p=>p.value),1);interactions++;
 await check.uncheck();assert.equal(await page.locator('[data-visual="progress"] progress').evaluate(p=>p.value),0);interactions++;
 await page.goto(origin+'/fees.html?lang=en');
 await page.locator('[data-visual="funding"]').waitFor();
 const funding=page.locator('[data-visual="funding"]');
 const prev=await funding.locator('.gs-funding-row').first().innerText();
 await page.locator('#fields input').last().fill('1500');
 assert.notEqual(await funding.locator('.gs-funding-row').first().innerText(),prev);interactions++;
 assert.match(await funding.locator('.gs-funding-row').first().innerText(),/1,500/);
 for(const lang of ['mr','hi','en']){await page.locator('#lang').selectOption(lang);assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.ok(await funding.isVisible())}
 await page.setViewportSize({width:375,height:850});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 assert.deepEqual(errors,[]);console.log(JSON.stringify({localizedMobileViews:views,interactions,runtimeErrors:errors.length}));
}finally{await browser?.close();server.close()}
