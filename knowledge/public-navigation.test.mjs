import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,sep} from 'node:path';
import {GROUPS} from './catalog.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const site=new URL('https://kedarmohile.github.io/gyansetu/');
const pages=readdirSync(root).filter(p=>p.endsWith('.html'));
const read=p=>readFileSync(resolve(root,p),'utf8');
const links=html=>[...html.matchAll(/<(?:a|link|img|script)\b[^>]*?\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)]
 .map(([,raw])=>raw.replaceAll('&amp;','&'));
const ids=html=>new Set([...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]));
const groups=new Set(GROUPS.map(g=>g.id));
function localLink(page,href){
 const url=new URL(href,new URL(page,site));
 if(url.origin!==site.origin)return null;
 assert(url.pathname.startsWith(site.pathname),page+' escapes GitHub Pages base path: '+href);
 let path=decodeURIComponent(url.pathname.slice(site.pathname.length));
 if(!path||path.endsWith('/'))path+='index.html';
 const full=resolve(root,path);
 assert(full.startsWith(root.endsWith(sep)?root:root+sep),page+' invalid path: '+href);
 return {url,path,full};
}

test('public pages needed by visitors and Meta remain present',()=>{
 for(const page of ['index.html','guide.html','fees.html','dashboard.html','privacy.html','terms.html','data-deletion.html'])
  assert(pages.includes(page),page);
});

test('static same-site links and assets resolve under the GitHub Pages base path',()=>{
 for(const page of pages)for(const href of links(read(page))){
  const target=localLink(page,href);
  if(!target)continue; // no outbound requests; external source checks run separately
  assert(existsSync(target.full)&&statSync(target.full).isFile(),page+' broken local link: '+href);
  if(target.url.hash&&target.path.endsWith('.html'))
   assert(ids(read(target.path)).has(decodeURIComponent(target.url.hash.slice(1))),page+' broken fragment: '+href);
 }
});

test('static guide entry links use valid language and topic parameters',()=>{
 const seen=new Set();
 for(const page of pages)for(const href of links(read(page))){
  const t=localLink(page,href);
  if(!t||t.path!=='guide.html')continue;
  const lang=t.url.searchParams.get('lang');
  const topic=t.url.searchParams.get('topic');
  if(lang){assert(['mr','hi','en'].includes(lang),page+' invalid language: '+href);if(page==='index.html')seen.add(lang);}
  if(topic)assert(groups.has(topic),page+' unknown guide topic: '+href);
 }
 assert.deepEqual([...seen].sort(),['en','hi','mr']);
});

test('landing and guidance pages retain access to key next steps',()=>{
 const linkedPaths=page=>new Set(links(read(page)).map(h=>localLink(page,h)?.path).filter(Boolean));
 const home=linkedPaths('index.html');
 for(const path of ['guide.html','dashboard.html','privacy.html','terms.html','data-deletion.html'])
  assert(home.has(path),'missing landing link: '+path);
 assert(linkedPaths('guide.html').has('fees.html'),'guidance must link to fee estimator');
 assert(linkedPaths('privacy.html').has('data-deletion.html'),'privacy must link to deletion instructions');
});

test('link parser catches escaped query separators and base path regressions',()=>{
 assert.deepEqual(links('<a href="guide.html?lang=mr&amp;topic=study">Study</a>'),['guide.html?lang=mr&topic=study']);
 assert.throws(()=>localLink('index.html','/guide.html'),/base path/);
 assert.equal(localLink('guide.html','./').path,'index.html');
 assert.equal(localLink('index.html','https://example.org/guide.html'),null);
});
