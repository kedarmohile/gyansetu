import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+sep))return res.writeHead(403).end();const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data)}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const file=kind=>kind+'-01234567890123456789.json';
const schools=Array.from({length:205},(_,i)=>['S'+(i+1),'Fixture School '+(i+1),'590001','Karnataka']);
const colleges=[['C1','Fixture College','','Karnataka']];
const manifest={schema:1,built:'fixture',sources:{college:{edition:'Fixture'},school:{edition:'Fixture'}},kinds:Object.fromEntries([['college',colleges],['school',schools]].map(([kind,rows])=>[kind,{count:rows.length,states:[{name:'Karnataka',count:rows.length,districts:[{name:'Belagavi',count:rows.length,file:file(kind)}]}]}]))};
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--disable-dev-shm-usage','--no-sandbox']});
 for(const width of [375,1440])for(const fallback of [false,true]){
  const page=await browser.newPage({viewport:{width,height:850}}),requests=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async r=>{
   const url=r.request().url();
   if(url.startsWith(origin+'/'))return fallback&&url.includes('/directory-react.mjs')?r.abort():r.continue();
   requests.push(url);
   if(url.endsWith('/590001.json'))return r.fulfill({status:404,headers:{'Access-Control-Allow-Origin':'*'},body:'Not found'});
   const body=url.includes('national-directory-data/snapshot/manifest.json')?manifest:url.endsWith(file('school'))?schools:url.endsWith(file('college'))?colleges:url.endsWith('/590001.json')?[{pincode:'590001',officename:'Belgaum',Districtname:'Belgaum',statename:'Karnataka'}]:null;
   return body===null?r.abort():r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(body)});
  });
  await page.goto(origin+'/institutions/directory.html?kind=school&lang=en#pin=590001');
  await page.locator('#state option[value="0"]').waitFor({state:'attached'});
  assert.equal(await page.locator('main').getAttribute('data-react-app'),fallback?null:'directory');
  assert.ok(!requests.some(u=>u.endsWith('/590001.json')));
  await page.locator('#state').selectOption('0');await page.locator('#district').selectOption('0');await page.locator('#load').click();
  await page.locator('#records li').first().waitFor();
  assert.equal(await page.locator('#records li').count(),100);
  assert.ok(await page.locator('#previous-page').isDisabled());
  await page.locator('#next-page').click();assert.equal(await page.locator('#records').getAttribute('start'),'101');
  await page.locator('#next-page').click();assert.equal(await page.locator('#records li').count(),5);
  assert.ok(await page.locator('#next-page').isDisabled());
  assert.match(await page.locator('#count').innerText(),/201–205/);
  await page.locator('#query').fill('Fixture School 205');
  assert.equal(await page.locator('#records li').count(),1);assert.match(await page.locator('#records').innerText(),/Fixture School 205/);
  assert.equal(await page.locator('#pagination').isVisible(),false);
  assert.equal(await page.locator('.directory-route').count(),0);
  await page.locator('#pin-find').click();await page.locator('.directory-route').waitFor();
  const evidence=page.getByRole('link',{name:/Government district snapshot/});await evidence.waitFor();assert.match(await evidence.getAttribute('href'),/belagavi.nic.in/);
  const route=new URL(await page.locator('.directory-route').getAttribute('href'));
  assert.equal(route.searchParams.get('origin'),'590001, India');
  assert.match(route.searchParams.get('destination'),/Fixture School 205, Belagavi, 590001, Karnataka, India/);
  assert.ok(!requests.some(u=>u.includes('google.com/maps/dir')));
  await page.locator('#pin').fill('590002');assert.equal(await page.locator('.directory-route').count(),0);
  await page.locator('#pin-find').click();await page.getByText('PIN unavailable. Select a district manually.',{exact:true}).waitFor();
  assert.equal(await page.locator('.directory-route').count(),0);
  for(const lang of ['hi','mr','en']){await page.locator('#language').selectOption(lang);assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2))}
  assert.deepEqual(errors,[]);await page.close();console.log(width+'px '+(fallback?'static fallback':'React')+': 205 schools across all pages, filtered final record, PIN route privacy and trilingual UI passed');
 }
}finally{await browser?.close();server.close()}

