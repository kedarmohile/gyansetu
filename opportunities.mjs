import {VERIFIED_ON,SOURCES,CATEGORIES,TYPES,PORTALS,selectEvents,calendarICS,indiaDate} from './knowledge/calendar.mjs?v=20261231-calendar1';
const $=id=>document.getElementById(id);
const tr=(en,mr,hi)=>({en,mr,hi});
const copy={
 heading:tr('Opportunity calendar','संधींचे वेळापत्रक','अवसर कैलेंडर'),
 intro:tr('Plan exam preparation and application dates using published official schedules. Dates can change; confirm current eligibility and exact deadlines before applying.','अधिकृत प्रकाशित वेळापत्रकावरून परीक्षा व अर्जाची तयारी करा. तारखा बदलू शकतात; अर्जापूर्वी सध्याची पात्रता व अंतिम तारीख तपासा.','प्रकाशित आधिकारिक कार्यक्रम से परीक्षा और आवेदन की तैयारी करें। तिथियाँ बदल सकती हैं; आवेदन से पहले वर्तमान पात्रता और अंतिम तिथि जाँचें।'),
 verified:tr('Baseline schedule checked; newer sources shown on entries','मूळ वेळापत्रक पडताळले; नवीन संदर्भ नोंदींवर','मूल कार्यक्रम जाँचा; नए स्रोत प्रविष्टियों पर''),
 search:tr('Search','शोध','खोज'),category:tr('Category','विषय','श्रेणी'),type:tr('Milestone','टप्पा','चरण'),all:tr('All','सर्व','सभी'),past:tr('Include past dates','मागील तारखाही पहा','पिछली तिथियाँ भी देखें'),
 export:tr('Download calendar (.ics)','कॅलेंडर डाउनलोड (.ics)','कैलेंडर डाउनलोड (.ics)'),portal:tr('Official portals','अधिकृत संकेतस्थळे','आधिकारिक पोर्टल'),portalHelp:tr('Use these links for current notices, registration and scholarships not yet dated here.','नवीन सूचना, नोंदणी व येथे तारीख नसलेल्या शिष्यवृत्तीसाठी हे दुवे वापरा.','नई सूचनाओं, पंजीकरण और यहाँ बिना तिथि वाली छात्रवृत्तियों के लिए इन लिंक का उपयोग करें।'),
 source:tr('Published source','प्रकाशित संदर्भ','प्रकाशित स्रोत'),check:tr('Check latest updates','नवीन सूचना तपासा','नवीनतम सूचनाएँ देखें'),provisional:tr('Provisional schedule','संभाव्य वेळापत्रक','संभावित कार्यक्रम'),announced:tr('Announced date — recheck','जाहीर तारीख — पुन्हा तपासा','घोषित तिथि — फिर जाँचें'),results:tr('matching milestones','जुळणारे टप्पे','मिलते चरण'),none:tr('No matching dates in this published snapshot. Try another filter or check official portals.','या प्रकाशित नोंदीत जुळणारी तारीख नाही. दुसरा पर्याय किंवा अधिकृत संकेतस्थळ तपासा.','इस प्रकाशित रिकॉर्ड में मिलती तिथि नहीं है। दूसरा फ़िल्टर या आधिकारिक पोर्टल देखें।'),home:tr('GyanSetu home','ज्ञानसेतू मुख्यपृष्ठ','ज्ञानसेतु मुख्य पृष्ठ'),
 stale:tr('Snapshot is over 30 days old — recheck the publisher.','नोंद ३० दिवसांपेक्षा जुनी — मूळ संकेतस्थळ पुन्हा तपासा.','रिकॉर्ड 30 दिन से पुराना है — प्रकाशक को फिर जाँचें।')
};
let lang=new URLSearchParams(location.search).get('lang');if(!['en','mr','hi'].includes(lang))lang='mr';
const L=k=>copy[k][lang], pick=v=>v[lang], locale=()=>({en:'en-IN',mr:'mr-IN',hi:'hi-IN'})[lang];
const date=s=>{const monthOnly=/^\d{4}-\d{2}$/.test(s);return new Intl.DateTimeFormat(locale(),{timeZone:'UTC',...(monthOnly?{}:{day:'numeric'}),month:'short',year:'numeric'}).format(new Date(s+(monthOnly?'-01':'')+'T00:00:00Z'));};
function el(tag,txt,cls){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e;}
function link(label,url){const a=el('a',label);a.href=url;return a;}
let visible=[];
function fillSelect(id,options){const s=$(id),previous=s.value;s.replaceChildren(new Option(L('all'),''),...Object.entries(options).map(([k,v])=>new Option(pick(v),k)));s.value=previous;}
function render(){
 visible=selectEvents({category:$('category').value,type:$('type').value,query:$('search').value,includePast:$('past').checked});
 $('count').textContent=visible.length+' '+L('results');$('export').disabled=!visible.length;
 $('events').replaceChildren();
 if(!visible.length)$('events').append(el('p',L('none')));
 for(const e of visible){
  const source=SOURCES[e.source],card=el('article',null,'cal-card'),when=el('div',date(e.date)+(e.end&&e.end!==e.date?' – '+date(e.end):''),'cal-date'),body=el('div');
  body.append(el('h2',pick(e.title)),el('p',pick(TYPES[e.type])+' · '+pick(CATEGORIES[e.category])),el('span',L(e.certainty),'cal-status'),el('p',source.name+' · '+date(source.publication)));
  const links=el('div',null,'cal-links');links.append(link(L('source'),source.url),link(L('check'),source.portal));body.append(links);card.append(when,body);$('events').append(card);
 }
}
function localize(){
 document.documentElement.lang=lang;const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);
 for(const [id,key] of Object.entries({heading:'heading',intro:'intro','search-label':'search','cat-label':'category','type-label':'type','past-label':'past',export:'export','portal-heading':'portal','portal-help':'portalHelp',home:'home'}))$(id).textContent=L(key);
 const stale=Date.parse(indiaDate())-Date.parse(VERIFIED_ON)>30*864e5;
 $('verified').textContent=L('verified')+' · '+date(VERIFIED_ON)+(stale?' · '+L('stale'):'');
 $('home').href='./?lang='+lang;fillSelect('category',CATEGORIES);fillSelect('type',TYPES);
 $('portals').replaceChildren(...PORTALS.map(p=>{const li=el('li');li.append(link(p.name,p.url));return li;}));
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 render();
}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;localize();}));
for(const id of ['search','category','type','past'])$(id).addEventListener(id==='search'?'input':'change',render);
$('export').addEventListener('click',()=>{if(!visible.length)return;const url=URL.createObjectURL(new Blob([calendarICS(visible)],{type:'text/calendar;charset=utf-8'}));const a=el('a');a.href=url;a.download='gyansetu-opportunities.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
localize();
