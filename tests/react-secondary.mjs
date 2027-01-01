// Run from the repository root with Playwright and Chromium installed: node tests/react-secondary.mjs
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+sep))return res.writeHead(403).end();const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox']});
 for(const width of [375,1440]){
  const page=await browser.newPage({viewport:{width,height:850},acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await page.goto(origin+'/opportunities.html?lang=en');await page.locator('[data-react-app="calendar"]').waitFor();
  const events=page.locator('#events .cal-card');assert.ok(await events.count()>0);
  async function languages(){for(const lang of ['mr','hi','en']){await page.locator(`[data-lang="${lang}"]`).click();assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.locator(`[data-lang="${lang}"]`).getAttribute('aria-pressed'),'true');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));}}
  await languages();await page.locator('#search').fill('no-results-search-xyz');assert.equal(await events.count(),0);assert.ok(await page.locator('#export').isDisabled());await page.locator('#search').fill('');assert.ok(await events.count()>0);
  await page.locator('#past').check();assert.ok(await page.locator('#export').isEnabled());
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);assert.equal(download.suggestedFilename(),'gyansetu-opportunities.ics');assert.match(await readFile(await download.path(),'utf8'),/BEGIN:VCALENDAR/);
  for(const selector of ['#category','#type']){const options=await page.locator(selector+' option').evaluateAll(els=>els.map(el=>el.value));assert.ok(options.length>1);await page.locator(selector).selectOption(options[1]);assert.equal(await page.locator(selector).inputValue(),options[1]);await page.locator(selector).selectOption('');}
  await page.goto(origin+'/international.html?lang=en');await page.locator('[data-react-app="international"]').waitFor();await page.locator('#questions .int-q').first().waitFor();await languages();
  for(const exam of ['gmat','gre','ielts','toefl','sat']){await page.locator(`.int-practice-nav [data-exam="${exam}"]`).click();assert.ok(await page.locator('#questions .int-q').count()>0);}
  await page.locator('.int-practice-nav [data-exam="gmat"]').click();const feedback=page.locator('#questions [role="status"]').first(),check=page.locator('[data-check]').first();await check.click();assert.ok(await feedback.isVisible());await page.locator('#questions input[type="radio"]').first().check();await check.click();assert.ok(await feedback.isVisible());await page.locator('#reset').click();assert.ok(!(await feedback.isVisible()));
  await page.locator('#field-fx').fill('0');assert.ok(await page.locator('#totals [role="alert"]').isVisible());await page.locator('#field-fx').fill('85');assert.equal(await page.locator('#totals .int-summary strong').count(),3);
  for(const selector of ['#country','#scenario']){for(const choice of await page.locator(selector+' option').evaluateAll(els=>els.map(el=>el.value))){await page.locator(selector).selectOption(choice);assert.equal(await page.locator('#totals .int-summary strong').count(),3);}}
  assert.deepEqual(errors,[]);await page.close();console.log(`${width}px: calendars, 3 languages, ICS export, exam practice, 5 countries and 3 cost scenarios passed`);
 }
 const fallback=await browser.newPage();await fallback.route('**/*',r=>r.request().url().includes('-react.mjs')?r.abort():r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await fallback.goto(origin+'/opportunities.html?lang=en');await fallback.locator('#events .cal-card').first().waitFor();assert.equal(await fallback.locator('[data-react-app]').count(),0);
 await fallback.goto(origin+'/international.html?lang=en');await fallback.locator('#questions .int-q').first().waitFor();assert.equal(await fallback.locator('[data-react-app]').count(),0);await fallback.close();console.log('Blocked React asset: both legacy interactive fallbacks passed');
}finally{await browser?.close();server.close();}
