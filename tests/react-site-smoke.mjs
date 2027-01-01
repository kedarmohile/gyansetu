import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const server=createServer(async(req,res)=>{try{let file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(file!==root&&!file.startsWith(root+sep))return res.writeHead(403).end();if((await stat(file)).isDirectory())file=resolve(file,'index.html');res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(await readFile(file));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;
try{
 browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage','--no-sandbox']});
 for(const width of [375,1440]){
 const page=await browser.newPage({viewport:{width,height:850}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await page.goto(origin+'/fees.html?lang=en');await page.locator('main[data-react=fees]').waitFor();
 assert.equal(await page.locator('#summary strong').count(),6);
 const before=await page.locator('#summary strong').first().textContent();
 await page.locator('#fields input').nth(2).fill('30000');
 assert.notEqual(await page.locator('#summary strong').first().textContent(),before);
 await page.locator('#fields input').nth(0).fill('0');
 await page.locator('#error').waitFor();assert.ok((await page.locator('#error').textContent()).trim());
 await page.locator('#fields input').nth(0).fill('3');await page.locator('#lang').selectOption('mr');assert.equal(await page.locator('html').getAttribute('lang'),'mr');
 await page.goto(origin+'/dashboard.html?lang=en');await page.locator('main[data-react=dashboard]').waitFor();
 assert.ok(Number(await page.locator('#path-count').textContent())>=67);await page.locator('[data-lang=hi]').click();assert.equal(await page.locator('html').getAttribute('lang'),'hi');
 await page.goto(origin+'/guide.html?lang=en');await page.locator('#discovery-groups[data-react=guide] .category-card').first().waitFor();
 await page.locator('#discovery-groups .category-card').first().click();await page.locator('#pathway-cards[data-react=guide] .pathway-card').first().waitFor({state:'attached'});
 await page.locator('#back-groups').click();await page.locator('#discovery-groups .category-card').first().waitFor();
 await page.goto(origin+'/institutions/directory.html?kind=school&lang=en');await page.locator('main[data-react-app=directory]').waitFor();assert.equal(await page.locator('#kind').inputValue(),'school');
 await page.locator('#language').selectOption('hi');assert.equal(await page.locator('html').getAttribute('lang'),'hi');
 await page.goto(origin+'/institutions/explore.html?path=doctor&lang=en');await page.locator('main[data-react-app=programmes]').waitFor();assert.ok(await page.locator('select').count()>3);
 await page.locator('#stream').selectOption('all');const compare=page.locator('.compare-toggle');await compare.first().waitFor();assert.ok(await compare.count()>=3);
 for(let i=0;i<3;i++)await compare.nth(i).click();
 assert.equal(await page.locator('#programme-compare .compare-table thead th').count(),4);
 assert.ok(await compare.nth(3).isDisabled());assert.ok(await page.locator('#programme-compare').innerText().then(t=>t.includes('3 / 3 selected')));
 await page.locator('#query').fill('unmatched-programme-xyz');assert.equal(await page.locator('#programme-compare .compare-table thead th').count(),4);
 await page.locator('#compare-remove-0').click();assert.equal(await page.locator('#programme-compare .compare-table thead th').count(),3);
 await page.locator('#compare-clear').click();assert.equal(await page.locator('#programme-compare .compare-table').count(),0);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));
 assert.deepEqual(errors,[]);console.log(width+'px fees, dashboard, guide, school directory, programme explorer passed');await page.close();
 }
}finally{await browser?.close();server.close();}
