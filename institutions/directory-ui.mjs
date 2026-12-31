import {loadStateContacts,directoryContact,contactDOM} from './institution-contacts.mjs?v=11';
import {nationalManifest,districtRecords,findRecords,official} from './national-directory.mjs';
import {lookupPin,matchPinDistricts,validPin} from './pin-directory.mjs?v=20261224-1';
const $=x=>document.getElementById(x);
const w={en:['India institution directory','Type','State / administering body','District / administrative region','Load district','Search loaded district (name, code, PIN)','Source snapshots, not a live census. Confirm admissions, accreditation and current fees with official sources. School administering bodies may not match the physical state.','Snapshot not available yet; use the official directory below.','Loading…','Records found; showing up to 100.','Official directory','Colleges','Schools','Select a state / body','Select a district / region'],
mr:['भारत संस्था निर्देशिका','प्रकार','राज्य / प्रशासकीय संस्था','जिल्हा / प्रशासकीय प्रदेश','जिल्हा लोड करा','जिल्ह्यात शोधा (नाव, कोड, पिन)','स्रोतांची स्नॅपशॉट यादी; चालू संपूर्ण गणना नाही. प्रवेश, मान्यता व चालू फी अधिकृत स्रोतांत तपासा. शाळेची प्रशासकीय संस्था भौतिक राज्यापेक्षा वेगळी असू शकते.','स्नॅपशॉट अद्याप उपलब्ध नाही; खाली अधिकृत निर्देशिका वापरा.','लोड होत आहे…','नोंदी मिळाल्या; जास्तीत जास्त १०० दाखवत आहोत.','अधिकृत निर्देशिका','महाविद्यालये','शाळा','राज्य / संस्था निवडा','जिल्हा / प्रदेश निवडा'],
hi:['भारत संस्थान निर्देशिका','प्रकार','राज्य / प्रशासनिक संस्था','जिला / प्रशासनिक क्षेत्र','जिला लोड करें','जिले में खोजें (नाम, कोड, पिन)','स्रोत स्नैपशॉट, लाइव जनगणना नहीं। प्रवेश, मान्यता और वर्तमान फीस आधिकारिक स्रोत पर जाँचें। स्कूल का प्रशासनिक निकाय भौतिक राज्य से अलग हो सकता है।','स्नैपशॉट अभी उपलब्ध नहीं; नीचे आधिकारिक निर्देशिका उपयोग करें।','लोड हो रहा है…','रिकॉर्ड मिले; अधिकतम 100 दिख रहे हैं।','आधिकारिक निर्देशिका','कॉलेज','स्कूल','राज्य / संस्था चुनें','जिला / क्षेत्र चुनें']};
const pt={en:['Find your district by PIN','Enter only a six-digit postal PIN. The PIN is sent to India Post’s public repository when you press Find; GyanSetu does not save it. Postal districts may differ from institution districts.','Six-digit PIN','Find district','Enter a valid six-digit PIN.','Looking up postal records…','PIN unavailable. Select a district manually.','Postal district found; select the corresponding institution district.','Postal district not matched; select it manually below.','India Post public directory','Apply district'],mr:['पिनकोडवरून जिल्हा शोधा','फक्त सहा अंकी पिनकोड टाका. शोधा दाबल्यावर पिनकोड India Post च्या सार्वजनिक स्रोताला पाठवला जातो; ज्ञानसेतू तो साठवत नाही. टपाल व संस्था जिल्हे वेगळे असू शकतात.','सहा अंकी पिनकोड','जिल्हा शोधा','वैध सहा अंकी पिनकोड टाका.','टपाल नोंदी शोधत आहोत…','पिनकोड उपलब्ध नाही. जिल्हा स्वतः निवडा.','टपाल जिल्हा मिळाला; संस्थांचा जिल्हा निवडा.','जिल्हा जुळला नाही; खाली स्वतः निवडा.','India Post सार्वजनिक निर्देशिका','जिल्हा निवडा'],hi:['पिनकोड से जिला खोजें','केवल छह अंकों का पिनकोड दर्ज करें। खोज दबाने पर पिनकोड India Post के सार्वजनिक स्रोत को भेजा जाता है; ज्ञानसेतु इसे संग्रहित नहीं करता। डाक और संस्थान जिले अलग हो सकते हैं।','छह अंकों का पिनकोड','जिला खोजें','मान्य छह अंकों का पिनकोड दर्ज करें।','डाक रिकॉर्ड खोज रहे हैं…','पिनकोड उपलब्ध नहीं। जिला स्वयं चुनें।','डाक जिला मिला; संस्थानों का जिला चुनें।','जिला नहीं मिला; नीचे स्वयं चुनें।','India Post सार्वजनिक निर्देशिका','जिला चुनें']};
let contacts=null,m=null,rows=[],run=0,pinRun=0;
const ptext=()=>pt[$('language').value]||pt.en;
function pinReset(){pinRun++;$('pin-status').textContent='';$('pin-results').replaceChildren();$('pin-find').disabled=false}
function pinLocalize(){const t=ptext();for(const [i,id] of ['pin-title','pin-note','pin-label','pin-find'].entries())$(id).textContent=t[i];$('pin-source').textContent=t[9];pinReset()}
$('pin').oninput=pinReset;
$('pin-find').onclick=async()=>{
 pinReset();const t=ptext(),pin=$('pin').value.trim(),id=pinRun;
 if(!validPin(pin)){$('pin-status').textContent=t[4];return}
 $('pin-find').disabled=true;$('pin-status').textContent=t[5];
 try{
  const records=await lookupPin(pin);if(id!==pinRun)return;
  const matches=matchPinDistricts(m,kind(),records);
  const info=document.createElement('p');info.textContent=[...new Set(records.map(x=>x.district+', '+x.state))].join(' · ');$('pin-results').append(info);
  $('pin-status').textContent=matches.length?t[7]:t[8];
  for(const match of matches){const b=document.createElement('button');b.type='button';b.textContent=t[10]+': '+match.district+' ('+match.count.toLocaleString('en-IN')+')';b.onclick=()=>{$('state').value=String(match.stateIndex);districts();$('district').value=String(match.districtIndex);$('load').click()};$('pin-results').append(b)}
 }catch{if(id===pinRun)$('pin-status').textContent=t[6]}finally{if(id===pinRun)$('pin-find').disabled=false}
};
const text=()=>w[$('language').value]||w.en;
const option=(value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;return o};
const kind=()=>$('kind').value;
function clear(){run++;contacts=null;rows=[];$('records').replaceChildren();$('count').textContent='';$('query').value=''}
function states(){clear();const t=text();$('state').replaceChildren(option('',t[13]));for(const [i,s] of (m?.kinds[kind()].states||[]).entries())$('state').append(option(String(i),s.name+' ('+s.count.toLocaleString('en-IN')+')'));districts();$('official').href=official[kind()];$('coverage').textContent=m?m.sources[kind()].edition+' · '+m.kinds[kind()].count.toLocaleString('en-IN')+' · '+m.built:''}
function districts(){clear();const t=text();$('district').replaceChildren(option('',t[14]));if($('state').value==='')return;const s=m?.kinds[kind()].states[Number($('state').value)];for(const [i,d] of (s?.districts||[]).entries())$('district').append(option(String(i),d.name+' ('+d.count.toLocaleString('en-IN')+')'))}
function render(){const hits=findRecords(rows,$('query').value);$('records').replaceChildren();$('count').textContent=hits.count.toLocaleString('en-IN')+' · '+text()[9];for(const x of hits.rows){const li=document.createElement('li');const state=m?.kinds[kind()].states[Number($('state').value)],d=directoryContact(x,state?.name,state?.districts[Number($('district').value)]?.name,contacts);const b=document.createElement('a');b.textContent=x[1];b.href=d.website||d.search;b.target='_blank';b.rel='noopener noreferrer';li.append(b,document.createTextNode(' · '+[x[0],x[2],x[3]].filter(Boolean).join(' · ')),contactDOM(d,$('language').value));$('records').append(li)}}
function localize(){pinLocalize();const t=text();document.documentElement.lang=$('language').value;for(const [i,id] of ['title','kind-label','state-label','district-label','load','search-label','note'].entries())$(id).textContent=t[i];$('official').textContent=t[10];$('kind').options[0].textContent=t[11];$('kind').options[1].textContent=t[12];if(!m)$('status').textContent=t[7];states()}
$('language').value=w[new URLSearchParams(location.search).get('lang')]?new URLSearchParams(location.search).get('lang'):'mr';$('language').onchange=localize;$('kind').onchange=()=>{pinReset();states()};$('state').onchange=districts;$('district').onchange=clear;$('query').oninput=render;
$('load').onclick=async()=>{if(!m||$('state').value===''||$('district').value==='')return;clear();const id=run;const k=kind();const d=m.kinds[k].states[Number($('state').value)].districts[Number($('district').value)];$('status').textContent=text()[8];try{const data=await districtRecords(k,d);if(id!==run)return;rows=data;$('status').textContent='';render();if(k==='college'){const index=await loadStateContacts(m.kinds[k].states[Number($('state').value)].name);if(id===run){contacts=index;render()}}}catch{if(id===run)$('status').textContent=text()[7]}};
const initial = new URLSearchParams(location.search); const region = new URLSearchParams(location.hash.slice(1)); if (['school','college'].includes(initial.get('kind'))) $('kind').value=initial.get('kind'); if(validPin(region.get('pin')||'')) $('pin').value=region.get('pin');
localize();try{m=await nationalManifest();$('status').textContent='';states()}catch{$('status').textContent=text()[7]};




