// node tests/react-fee-panels.mjs; pass CHROMIUM_PATH when using a system Chromium.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
import {FEE_QUOTES,getFeeQuote} from '../institutions/fee-evidence.mjs';
import {FACTOR_KEYS,costFactors,factorsToEstimate} from '../institutions/cost-factors.mjs';
import {FeeEvidencePanel,CostFactorsPanel} from '../institutions/fee-panels-react.mjs';
assert.equal(typeof FeeEvidencePanel,'function');assert.equal(typeof CostFactorsPanel,'function');
const fields={tuitionPerTerm:'10000',terms:'2',rentMonthly:'2000',rentMonths:'10',foodDaily:'100',foodDays:'240',roundTripFare:'40',attendanceDays:'240',passMonthly:'500',passMonths:'10',homeFare:'150',homeTrips:'4'};
assert.deepEqual(factorsToEstimate(costFactors(fields,'daily'),10),{fee:20000,housing:20000,meals:2400,transport:960,homeTrips:600});
assert.equal(factorsToEstimate(costFactors(fields,'pass'),10).transport,500);assert.throws(()=>costFactors({...fields,foodDays:''},'daily'));
if(process.env.DATA_ONLY==='1'){console.log('React exports and cost factor daily/pass/validation cases: PASS');process.exit(0)}
const {chromium}=createRequire(import.meta.url)('playwright');const root=resolve(new URL('..',import.meta.url).pathname);
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+sep))return res.writeHead(403).end();res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'}).end(await readFile(f));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;
try{browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [375,1440]){const page=await browser.newPage({viewport:{width,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await page.goto(origin+'/fees.html?lang=en');await page.locator('#rate-factors[data-react-panel]').waitFor();await page.locator('#fee-evidence[data-react-panel]').waitFor();
 const rates=page.locator('#rate-factors'),evidence=page.locator('#fee-evidence');const status=rates.locator('[role=status]');
 await rates.locator('button').click();assert.match(await status.textContent(),/Complete every applicable/);
 const inputs=rates.locator('input');for(const [i,k] of FACTOR_KEYS.entries())if(await inputs.nth(i).isEnabled())await inputs.nth(i).fill(fields[k]);
 await rates.locator('button').click();assert.match(await status.textContent(),/Rates applied/);assert.equal(await page.locator('#fields input').nth(2).inputValue(),'20000');
 await rates.locator('select').selectOption('pass');assert.ok(await inputs.nth(6).isDisabled());assert.ok(await inputs.nth(8).isEnabled());await inputs.nth(8).fill(fields.passMonthly);await inputs.nth(9).fill(fields.passMonths);await rates.locator('button').click();assert.match(await status.textContent(),/Rates applied/);
 const year=evidence.locator('select').nth(0),record=evidence.locator('select').nth(1);await year.selectOption('2025-26');const quote=FEE_QUOTES.find(r=>r.year==='2025-26');assert(quote);await record.selectOption(quote.id);assert.ok(await evidence.locator('button').isEnabled());assert.equal(await evidence.locator('a').getAttribute('href'),quote.source);await evidence.locator('button').click();assert.equal(await page.locator('#fields input').nth(2).inputValue(),String(getFeeQuote(quote.id).amount));
 await evidence.locator('input[type=search]').fill('no-such-quote-zzzz');assert.equal(await record.locator('option').count(),1);assert.ok(await evidence.locator('button').isDisabled());
 await page.waitForFunction(()=>document.querySelector('#fee-evidence [role=status]:last-child')?.textContent.includes('unavailable; dated local examples retained'));assert.match(await evidence.locator('[role=status]').last().textContent(),/unavailable; dated local examples retained/);
 for(const lang of ['mr','hi','en']){await page.locator('#lang').selectOption(lang);assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.locator('[data-react-panel]').count(),2);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));}
 assert.deepEqual(errors,[]);await page.close();console.log(width+'px: validated rates, callbacks, quote selection, unavailable-feed fallback, language switching passed');}
}finally{await browser?.close();server.close();}
