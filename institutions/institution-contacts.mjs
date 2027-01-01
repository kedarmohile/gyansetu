import {NEW_OFFICIAL_CONTACTS} from './official-contacts-20261227.mjs?v=19';
import {OFFICIAL_CONTACTS} from './official-contacts.mjs?v=1';
// Public institution contact snapshot, matched by AISHE code or unique state/name.
// Website fields are historical directory entries, not live verification.
const root='https://raw.githubusercontent.com/kedarmohile/gyansetu/college-contact-data/contacts/';
const stateKey=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const key=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function safeWebsite(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password&&/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)&&!['gmail.com','yahoo.com','outlook.com','hotmail.com'].includes(u.hostname)?u.href:''}catch{return ''}}
const officialIndex=new Map(OFFICIAL_CONTACTS.map(r=>[key(r.name),r]));
// Exact normalized institutional names, plus unambiguous common acronyms.
for(const r of OFFICIAL_CONTACTS){const k=key(r.name);for(const [prefix,short] of [['indian institute of technology ','iit '],['national institute of technology ','nit '],['indian institute of information technology ','iiit ']])if(k.startsWith(prefix)){const alias=short+k.slice(prefix.length);if(!officialIndex.has(alias))officialIndex.set(alias,r)}}
// Scope added aliases to their verified state; never transfer a campus contact
// to another state or match via a substring.
const scopedContacts=new Map(),scopedNames=new Set();
for(const r of NEW_OFFICIAL_CONTACTS)for(const name of [r.name,...r.aliases]){
 const k=stateKey(r.state)+'|'+key(name);
 scopedNames.add(key(name));
 if(scopedContacts.has(k)&&scopedContacts.get(k)!==r)scopedContacts.set(k,null);else scopedContacts.set(k,r);
}
const cache=new Map();let manifest;
export function indexContacts(rows){const byCode=new Map(),byName=new Map();for(const row of rows){if(!Array.isArray(row)||row.length!==5||row.some(x=>typeof x!=='string'))continue;byCode.set(row[0],row);const k=key(row[1]);byName.set(k,byName.has(k)?null:row)}return {byCode,byName}}
export function loadStateContacts(state,fetcher=fetch){
 const slug=stateKey(state);if(!slug)return Promise.resolve(indexContacts([]));
 if(!cache.has(slug))cache.set(slug,(async()=>{if(!manifest)manifest=fetcher(root+'manifest.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('contact manifest');return r.json()}).catch(e=>{manifest=null;throw e});
 const m=await manifest;const entry=m.schema===1?m.states?.[slug]:null;if(!entry)return indexContacts([]);
 if(!Array.isArray(entry.files)||entry.files.some(f=>!new RegExp('^'+slug+'-[0-9]+\\.json$').test(f)))throw Error('contact path');
 const chunks=await Promise.all(entry.files.map(async file=>{const r=await fetcher(root+file,{credentials:'omit'});if(!r.ok)throw Error('contact unavailable');return r.json()}));
 const rows=chunks.flat();if(rows.length!==entry.count)throw Error('contact count');return indexContacts(rows);
 })().catch(()=>indexContacts([])));
 return cache.get(slug)
}
export function details(name,state,district='',country='India',row=null){
 const nk=key(name),sk=stateKey(state),scope=sk+'|'+nk;
 // Never let an unscoped legacy record override a known, state-specific campus alias.
 const official=country==='India'?(scopedContacts.has(scope)?scopedContacts.get(scope):sk&&scopedNames.has(nk)?null:officialIndex.get(nk)):null;
 const address=official?.noCampusMap?'':official?.address||row?.[2]||'',website=safeWebsite(official?.website||row?.[3]||''),place=[name,address,district||row?.[4],state,country].filter(Boolean).join(', ');
 return {name,address,website,map:official?.noCampusMap?'':'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place),search:'https://www.google.com/search?q='+encodeURIComponent([name,state,country,'official website admissions contact'].filter(Boolean).join(' ')),phone:official?.phone||'',email:official?.email||'',source:official?.source||'',addressSource:official?.addressSource||'',contactNote:official?.contactNote||''}
}
export const directoryContact=(r,state,district,index)=>details(r[1],state,district,'India',index?.byCode.get(r[0]));
export const programmeContact=(r,index)=>details(r.institution,r.state,'',r.country,index?.byName.get(key(r.institution)));
const words={en:['Directory website','Find website / contact','Google Maps','Phone / email not listed in source','Directory address and website; confirm before applying.'],mr:['निर्देशिकेतील संकेतस्थळ','संकेतस्थळ / संपर्क शोधा','Google Maps','स्रोतात फोन / ईमेल उपलब्ध नाही','निर्देशिकेतील पत्ता व संकेतस्थळ; अर्जापूर्वी पडताळा.'],hi:['निर्देशिका वेबसाइट','वेबसाइट / संपर्क खोजें','Google Maps','स्रोत में फोन / ईमेल उपलब्ध नहीं','निर्देशिका का पता और वेबसाइट; आवेदन से पहले पुष्टि करें।']};
const labels=lang=>words[lang]||words.en;
const websiteLabel=(d,lang)=>d.source?({en:'Official website',mr:'अधिकृत संकेतस्थळ',hi:'आधिकारिक वेबसाइट'}[lang]||'Official website'):labels(lang)[0];
export function contactName(h,d){return h('a',{href:d.website||d.search,target:'_blank',rel:'noopener noreferrer',className:'institution-name'},d.name)}
export function contactBlock(h,d,lang='en'){const t=labels(lang),a=(href,label)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},label);return h('div',{className:'institution-contact'},d.address?h('p',{className:'institution-address'},d.address):null,h('div',{className:'institution-actions'},a(d.website||d.search,d.website?websiteLabel(d,lang):t[1]),d.website&&(!d.phone||!d.email)?a(d.search,t[1]):null,d.map?a(d.map,t[2]):null,d.phone?a('tel:'+d.phone,d.phone):null,d.email?a('mailto:'+d.email,d.email):null),d.source?h('small',null,a(d.source,'Published contact source')):null,d.addressSource?h('small',null,a(d.addressSource,'Additional official evidence')):null,d.contactNote?h('small',null,d.contactNote):null,h('small',null,(!d.phone&&!d.email?t[3]:d.phone&&!d.email?'Email not listed':!d.phone?'Phone not listed':'')+(d.source?'':d.address||d.website?' · '+t[4]:'')))}
export function contactDOM(d,lang='en'){const t=labels(lang),box=document.createElement('div');box.className='institution-contact';if(d.address){const p=document.createElement('p');p.className='institution-address';p.textContent=d.address;box.append(p)}const actions=document.createElement('div');actions.className='institution-actions';for(const [url,caption] of [[d.website||d.search,d.website?websiteLabel(d,lang):t[1]],[d.website&&(!d.phone||!d.email)?d.search:'',t[1]],[d.map,t[2]],[d.phone?'tel:'+d.phone:'',d.phone],[d.email?'mailto:'+d.email:'',d.email]]){if(!url)continue;const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=caption;actions.append(a)}box.append(actions);const note=document.createElement('small');note.textContent=(!d.phone&&!d.email?t[3]:d.phone&&!d.email?'Email not listed':!d.phone?'Phone not listed':'')+(d.source?'':d.address||d.website?' · '+t[4]:'');if(d.source){const a=document.createElement('a');a.href=d.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Published contact source';box.append(a)}if(d.addressSource){const a=document.createElement('a');a.href=d.addressSource;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Additional official evidence';box.append(a)}if(d.contactNote){const n=document.createElement('small');n.textContent=d.contactNote;box.append(n)}box.append(note);return box}


