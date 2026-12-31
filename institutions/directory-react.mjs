import {loadStateContacts,directoryContact,contactName,contactBlock} from './institution-contacts.mjs?v=10';
import {nationalManifest,districtRecords,findRecords,official} from './national-directory.mjs';
import {lookupPin,matchPinDistricts,validPin} from './pin-directory.mjs?v=20261224-1';
import {React, createRoot} from "../assets/react-runtime.mjs";
const {createElement:h,useEffect,useRef,useState}=React;
const w={en:['India institution directory','Type','State / administering body','District / administrative region','Load district','Search loaded district (name, code, PIN)','Source snapshots, not a live census. Confirm admissions, accreditation and current fees with official sources. School administering bodies may not match the physical state.','Snapshot not available yet; use the official directory below.','Loading…','Records found; showing up to 100.','Official directory','Colleges','Schools','Select a state / body','Select a district / region'],
mr:['भारत संस्था निर्देशिका','प्रकार','राज्य / प्रशासकीय संस्था','जिल्हा / प्रशासकीय प्रदेश','जिल्हा लोड करा','जिल्ह्यात शोधा (नाव, कोड, पिन)','स्रोतांची स्नॅपशॉट यादी; चालू संपूर्ण गणना नाही. प्रवेश, मान्यता व चालू फी अधिकृत स्रोतांत तपासा. शाळेची प्रशासकीय संस्था भौतिक राज्यापेक्षा वेगळी असू शकते.','स्नॅपशॉट अद्याप उपलब्ध नाही; खाली अधिकृत निर्देशिका वापरा.','लोड होत आहे…','नोंदी मिळाल्या; जास्तीत जास्त १०० दाखवत आहोत.','अधिकृत निर्देशिका','महाविद्यालये','शाळा','राज्य / संस्था निवडा','जिल्हा / प्रदेश निवडा'],
hi:['भारत संस्थान निर्देशिका','प्रकार','राज्य / प्रशासनिक संस्था','जिला / प्रशासनिक क्षेत्र','जिला लोड करें','जिले में खोजें (नाम, कोड, पिन)','स्रोत स्नैपशॉट, लाइव जनगणना नहीं। प्रवेश, मान्यता और वर्तमान फीस आधिकारिक स्रोत पर जाँचें। स्कूल का प्रशासनिक निकाय भौतिक राज्य से अलग हो सकता है।','स्नैपशॉट अभी उपलब्ध नहीं; नीचे आधिकारिक निर्देशिका उपयोग करें।','लोड हो रहा है…','रिकॉर्ड मिले; अधिकतम 100 दिख रहे हैं।','आधिकारिक निर्देशिका','कॉलेज','स्कूल','राज्य / संस्था चुनें','जिला / क्षेत्र चुनें']};
const pt={en:['Find your district by PIN','Enter only a six-digit postal PIN. The PIN is sent to India Post’s public repository when you press Find; GyanSetu does not save it. Postal districts may differ from institution districts.','Six-digit PIN','Find district','Enter a valid six-digit PIN.','Looking up postal records…','PIN unavailable. Select a district manually.','Postal district found; select the corresponding institution district.','Postal district not matched; select it manually below.','India Post public directory','Apply district'],mr:['पिनकोडवरून जिल्हा शोधा','फक्त सहा अंकी पिनकोड टाका. शोधा दाबल्यावर पिनकोड India Post च्या सार्वजनिक स्रोताला पाठवला जातो; ज्ञानसेतू तो साठवत नाही. टपाल व संस्था जिल्हे वेगळे असू शकतात.','सहा अंकी पिनकोड','जिल्हा शोधा','वैध सहा अंकी पिनकोड टाका.','टपाल नोंदी शोधत आहोत…','पिनकोड उपलब्ध नाही. जिल्हा स्वतः निवडा.','टपाल जिल्हा मिळाला; संस्थांचा जिल्हा निवडा.','जिल्हा जुळला नाही; खाली स्वतः निवडा.','India Post सार्वजनिक निर्देशिका','जिल्हा निवडा'],hi:['पिनकोड से जिला खोजें','केवल छह अंकों का पिनकोड दर्ज करें। खोज दबाने पर पिनकोड India Post के सार्वजनिक स्रोत को भेजा जाता है; ज्ञानसेतु इसे संग्रहित नहीं करता। डाक और संस्थान जिले अलग हो सकते हैं।','छह अंकों का पिनकोड','जिला खोजें','मान्य छह अंकों का पिनकोड दर्ज करें।','डाक रिकॉर्ड खोज रहे हैं…','पिनकोड उपलब्ध नहीं। जिला स्वयं चुनें।','डाक जिला मिला; संस्थानों का जिला चुनें।','जिला नहीं मिला; नीचे स्वयं चुनें।','India Post सार्वजनिक निर्देशिका','जिला चुनें']};
const initial=new URLSearchParams(location.search),region=new URLSearchParams(location.hash.slice(1));
const options=(items,placeholder)=>[h('option',{key:'',value:''},placeholder),...items.map((s,i)=>h('option',{key:i,value:String(i)},s.name+' ('+s.count.toLocaleString('en-IN')+')'))];
function Directory(){
 const [lang,setLang]=useState(w[initial.get('lang')]?initial.get('lang'):'mr');
 const [kind,setKind]=useState(['school','college'].includes(initial.get('kind'))?initial.get('kind'):'college');
 const [m,setManifest]=useState(null),[state,setState]=useState(''),[district,setDistrict]=useState('');
 const [contacts,setContacts]=useState(null);
 const [rows,setRows]=useState(null),[query,setQuery]=useState(''),[status,setStatus]=useState('loading');
 const [pin,setPin]=useState(validPin(region.get('pin')||'')?region.get('pin'):'');
 const [pinStatus,setPinStatus]=useState(null),[pinRecords,setPinRecords]=useState([]),[pinBusy,setPinBusy]=useState(false);
 const run=useRef(0),pinRun=useRef(0);
 const t=w[lang],p=pt[lang],states=m?.kinds[kind].states||[],districts=state===''?[]:states[Number(state)]?.districts||[];
 const matches=matchPinDistricts(m,kind,pinRecords);
 useEffect(()=>{document.documentElement.lang=lang;document.querySelector('main')?.setAttribute?.('data-react-app','directory')},[lang]);
 useEffect(()=>{let active=true;nationalManifest().then(x=>{if(active){setManifest(x);setStatus('')}}).catch(()=>{if(active)setStatus('error')});return()=>{active=false}},[]);
 function clear(){run.current++;setContacts(null);setRows(null);setQuery('');setStatus(m?'':'loading')}
 function resetPin(){pinRun.current++;setPinStatus(null);setPinRecords([]);setPinBusy(false)}
 function resetLists(){clear();setState('');setDistrict('')}
 function languageChanged(e){setLang(e.target.value);resetLists();resetPin()}
 function kindChanged(e){setKind(e.target.value);resetLists();resetPin()}
 async function load(d,stateName=states[Number(state)]?.name){if(!d)return;const id=++run.current;setContacts(null);setRows(null);setQuery('');setStatus('loading');try{const data=await districtRecords(kind,d);if(id===run.current){setRows(data);setStatus('')}if(kind==='college'){const index=await loadStateContacts(stateName);if(id===run.current)setContacts(index)}}catch{if(id===run.current)setStatus('error')}}
 async function findPin(){resetPin();const id=pinRun.current, value=pin.trim();if(!validPin(value)){setPinStatus(4);return}setPinStatus(5);setPinBusy(true);
 try{const data=await lookupPin(value);if(id!==pinRun.current)return;setPinRecords(data);setPinStatus(matchPinDistricts(m,kind,data).length?7:8)}catch{if(id===pinRun.current)setPinStatus(6)}finally{if(id===pinRun.current)setPinBusy(false)}}
 const hits=rows===null?null:findRecords(rows,query);
 const select=(id,value,onChange,children)=>h('select',{id,value,onChange},children);
 const label=(id,txt,control)=>h('label',null,h('span',{id},txt),control);
 return h(React.Fragment,null,
  h('nav',{className:'row'},h('a',{href:'explore.html'},'Find colleges by score and fees'),h('a',{href:'../journeys/'},'GyanSetu Journeys'),h('a',{href:'../fees.html'},'Education cost calculator')),
  h('h1',{id:'title'},t[0]),h('label',null,'Language / भाषा',select('language',lang,languageChanged,[h('option',{key:'en',value:'en'},'English'),h('option',{key:'mr',value:'mr'},'मराठी'),h('option',{key:'hi',value:'hi'},'हिन्दी')])),
  h('p',{id:'note',className:'note'},t[6]),h('p',{id:'status',role:'status','aria-live':'polite'},status==='loading'?t[8]:status==='error'?t[7]:''),
  h('section',{'aria-labelledby':'pin-title'},h('h2',{id:'pin-title'},p[0]),h('p',{id:'pin-note'},p[1]),label('pin-label',p[2],h('input',{id:'pin',inputMode:'numeric',autoComplete:'off',maxLength:6,type:'text',value:pin,onChange:e=>{setPin(e.target.value);resetPin()}})),
   h('button',{type:'button',id:'pin-find',disabled:pinBusy,onClick:findPin},p[3]),h('p',{id:'pin-status',role:'status','aria-live':'polite'},pinStatus===null?'':p[pinStatus]),
   h('div',{id:'pin-results'},pinRecords.length?h('p',null,[...new Set(pinRecords.map(x=>x.district+', '+x.state))].join(' · ')):null,
    ...matches.map(match=>h('button',{key:match.stateIndex+':'+match.districtIndex,type:'button',onClick:()=>{setState(String(match.stateIndex));setDistrict(String(match.districtIndex));load(states[match.stateIndex]?.districts[match.districtIndex],states[match.stateIndex]?.name)}},p[10]+': '+match.district+' ('+match.count.toLocaleString('en-IN')+')'))),
   h('a',{id:'pin-source',href:'https://github.com/IndiaPost/pin'},p[9])),
  label('kind-label',t[1],select('kind',kind,kindChanged,[h('option',{key:'college',value:'college'},t[11]),h('option',{key:'school',value:'school'},t[12])])),
  label('state-label',t[2],select('state',state,e=>{clear();setState(e.target.value);setDistrict('')},options(states,t[13]))),
  label('district-label',t[3],select('district',district,e=>{clear();setDistrict(e.target.value)},options(districts,t[14]))),
  h('button',{type:'button',id:'load',onClick:()=>load(district===''?null:districts[Number(district)])},t[4]),
  label('search-label',t[5],h('input',{id:'query',type:'search',value:query,onChange:e=>setQuery(e.target.value)})),
  h('p',{id:'count','aria-live':'polite'},hits?hits.count.toLocaleString('en-IN')+' · '+t[9]:''),
  h('ol',{id:'records'},...(hits?.rows||[]).map((x,i)=>h('li',{key:x[0]+':'+i},h('strong',null,contactName(h,directoryContact(x,states[Number(state)]?.name,districts[Number(district)]?.name,contacts))),' · '+[x[0],x[2],x[3]].filter(Boolean).join(' · '),contactBlock(h,directoryContact(x,states[Number(state)]?.name,districts[Number(district)]?.name,contacts),lang)))),
  h('p',{id:'coverage'},m?m.sources[kind].edition+' · '+m.kinds[kind].count.toLocaleString('en-IN')+' · '+m.built:''),
  h('p',null,h('a',{id:'official',href:official[kind]},t[10]))
 )
}
createRoot(document.querySelector('main')).render(h(Directory));



