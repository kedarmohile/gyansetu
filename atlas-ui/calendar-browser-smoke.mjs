import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
const url=process.env.CALENDAR_TEST_URL||'http://127.0.0.1:8766/opportunities.html';
try{
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true});
  await page.clock.install({time:new Date('2026-12-27T05:00:00Z')});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'?lang=en');
  await page.locator('.cal-card').first().waitFor();
  assert.equal(await page.locator('.cal-card').count(),88);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('#category').selectOption('scholarships');
  await page.locator('#type').selectOption('application');
  assert.equal(await page.locator('.cal-card').count(),6);
  await page.locator('#category').selectOption('business');
  await page.locator('#type').selectOption('counselling');
  assert.equal(await page.locator('.cal-card').count(),2);
  await page.locator('#category').selectOption('');
  await page.locator('#type').selectOption('');
  await page.locator('#search').fill('JEE Main');
  await page.locator('#type').selectOption('exam');
  assert.equal(await page.locator('.cal-card').count(),3);
  await page.locator('#search').fill('BITSAT');
  await page.locator('#type').selectOption('slot');
  assert.equal(await page.locator('.cal-card').count(),2);
  await page.locator('#type').selectOption('');
  await page.locator('#search').fill('COMEDK');
  assert.equal(await page.locator('.cal-card').count(),1);
  await page.locator('#type').selectOption('application');
  assert.equal(await page.locator('.cal-card').count(),0);
  assert.equal(await page.locator('#export').isDisabled(),true);
  await page.locator('#type').selectOption('');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#export').click();
  const download=await downloadPromise;
  assert.equal(download.suggestedFilename(),'gyansetu-opportunities.ics');
  await page.locator('[data-lang=hi]').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'hi');
  await page.locator('[data-lang=mr]').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'mr');
  assert.deepEqual(errors,[]);
  await page.close();console.log('PASS',width);
 }
}finally{await browser.close();}
