import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve('.');
const server=createServer(async(req,res)=>{
 try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!p.startsWith(root+sep)){res.writeHead(403).end();return}
 res.setHeader('Content-Type',extname(p)==='.mjs'?'text/javascript':extname(p)==='.css'?'text/css':'text/html');
 res.end(await readFile(p));}catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try {
 const page=await browser.newPage({viewport:{width:375,height:850}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const lang of ['en','mr','hi']){
  await page.goto('http://127.0.0.1:'+server.address().port+'/fees.html?lang='+lang);
  const section=page.locator('#rate-factors');
  await section.locator('button').waitFor();
  const values=[12000,2,2500,10,100,220,40,220,400,10,500,4];
  for(let i=0;i<values.length;i++){const input=section.locator('input').nth(i);if(await input.isEnabled())await input.fill(String(values[i]))}
  await section.locator('button').click();
  const fields=page.locator('#fields input');
  assert.equal(await fields.nth(2).inputValue(),'24000');
  assert.equal(await fields.nth(6).inputValue(),'25000');
  assert.equal(await fields.nth(9).inputValue(),'880');
  await section.locator('select').selectOption('pass');
  await section.locator('input').nth(8).fill('400');await section.locator('input').nth(9).fill('10');
  await section.locator('button').click();assert.equal(await fields.nth(9).inputValue(),'400');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
 }
 assert.deepEqual(errors,[]);
 console.log('Actual-rate mobile browser tests passed in English, Marathi and Hindi');
}finally{await browser.close();server.close()}
