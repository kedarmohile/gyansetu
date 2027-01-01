import {loadStateContacts,directoryContact,contactName,contactBlock} from './institution-contacts.mjs?v=22';
import {nationalManifest,districtRecords,directoryPage,official} from './national-directory.mjs?v=20261231-pages1';
import {lookupPin,matchPinDistricts,validPin,pinRouteUrl} from './pin-directory.mjs?v=20261231-fallback1';
import {React, createRoot} from "../assets/react-runtime.mjs";
const {createElement:h,useEffect,useRef,useState}=React;
const w={en:['India institution directory','Type','State / administering body','District / administrative region','Load district','Search loaded district (name, code, PIN)','Source snapshots, not a live census. Confirm admissions, accreditation and current fees with official sources. School administering bodies may not match the physical state.','Snapshot not available yet; use the official directory below.','Loading…','Records found','Official directory','Colleges','Schools','Select a state / body','Select a district / region'],
mr:['भारत संस्था निर्देशिका','प्रकार','राज्य / प्रशासकीय संस्था','जिल्हा / प्रशासकीय प्रदेश','जिल्हा लोड करा','जिल्ह्यात शोधा (नाव, कोड, पिन)','स्रोतांची स्नॅपशॉट यादी; चालू संपूर्ण गणना नाही. प्रवेश, मान्यता व चालू फी अधिकृत स्रोतांत तपासा. शाळेची प्रशासकीय संस्था भौतिक राज्यापेक्षा वेगळी असू शकते.','स्नॅपशॉट अद्याप उपलब्ध नाही; खाली अधिकृत निर्देशिका वापरा.','लोड होत आहे…','नोंदी मिळाल्या','अधिकृत निर्देशिका','महाविद्यालये','शाळा','राज्य / संस्था निवडा','जिल्हा / प्रदेश निवडा'],
hi:['भारत संस्थान निर्देशिका','प्रकार','राज्य / प्रशासनिक संस्था','जिला / प्रशासनिक क्षेत्र','जिला लोड करें','जिले में खोजें (नाम, कोड, पिन)','स्रोत स्नैपशॉट, लाइव जनगणना नहीं। प्रवेश, मान्यता और वर्तमान फीस आधिकारिक स्रोत पर जाँचें। स्कूल का प्रशासनिक निकाय भौतिक राज्य से अलग हो सकता है।','स्नैपशॉट अभी उपलब्ध नहीं; नीचे आधिकारिक निर्देशिका उपयोग करें।','लोड हो रहा है…','रिकॉर्ड मिले','आधिकारिक निर्देशिका','कॉलेज','स्कूल','राज्य / संस्था चुनें','जिला / क्षेत्र चुनें']};
const paging={
 en:['Previous','Next','Result pages','Showing','of','Get travel distance & directions','After a successful PIN lookup, directions links open Google Maps only when clicked. Google receives the postal PIN and institution destination. Confirm the campus and actual starting point; no distance is calculated by GyanSetu.'],
 mr:['मागील','पुढील','निकालांची पाने','दाखवत आहोत','पैकी','प्रवासाचे अंतर व मार्ग पहा','पिनकोड यशस्वीपणे शोधल्यानंतर मार्गाचा दुवा दाबल्यासच Google Maps उघडते. Google ला पिनकोड व संस्थेचे ठिकाण पाठवले जाते. प्रत्यक्ष प्रारंभस्थान आणि कॅम्पस तपासा; ज्ञानसेतू अंतर मोजत नाही.'],
 hi:['पिछला','अगला','परिणाम पृष्ठ','दिखा रहे हैं','में से','यात्रा की दूरी और दिशा देखें','सफल PIN खोज के बाद दिशा का लिंक दबाने पर ही Google Maps खुलता है। Google को पोस्टल PIN और संस्थान का गंतव्य भेजा जाता है। वास्तविक आरंभ स्थान और परिसर की पुष्टि करें; ज्ञानसेतु दूरी की गणना नहीं करता।']
};
const pt={en:['Find your district by PIN','Enter only a six-digit postal PIN. The PIN is sent to India Post’s public repository when you press Find; GyanSetu does not save it. Postal districts may differ from institution districts. If the repository fails, selected government district snapshots are used.','Six-digit PIN','Find district','Enter a valid six-digit PIN.','Looking up postal records…','PIN unavailable. Select a district manually.','Postal district found; select the corresponding institution district.','Postal district not matched; select it manually below.','India Post public directory','Apply district','Government district snapshot (not current postal validation)','Published district candidate; confirm the current district.'],mr:['पिनकोडवरून जिल्हा शोधा','फक्त सहा अंकी पिनकोड टाका. शोधा दाबल्यावर पिनकोड India Post च्या सार्वजनिक स्रोताला पाठवला जातो; ज्ञानसेतू तो साठवत नाही. टपाल व संस्था जिल्हे वेगळे असू शकतात. स्रोत अनुपलब्ध असल्यास निवडक शासकीय जिल्हा नोंदी वापरल्या जातात.','सहा अंकी पिनकोड','जिल्हा शोधा','वैध सहा अंकी पिनकोड टाका.','टपाल नोंदी शोधत आहोत…','पिनकोड उपलब्ध नाही. जिल्हा स्वतः निवडा.','टपाल जिल्हा मिळाला; संस्थांचा जिल्हा निवडा.','जिल्हा जुळला नाही; खाली स्वतः निवडा.','India Post सार्वजनिक निर्देशिका','जिल्हा निवडा','शासकीय जिल्हा नोंद (सध्याची टपाल पडताळणी नाही)','प्रकाशित जिल्हा पर्याय; सध्याचा जिल्हा तपासा.'],hi:['पिनकोड से जिला खोजें','केवल छह अंकों का पिनकोड दर्ज करें। खोज दबाने पर पिनकोड India Post के सार्वजनिक स्रोत को भेजा जाता है; ज्ञानसेतु इसे संग्रहित नहीं करता। डाक और संस्थान जिले अलग हो सकते हैं। स्रोत अनुपलब्ध होने पर चुनिंदा सरकारी जिला रिकॉर्ड उपयोग होते हैं।','छह अंकों का पिनकोड','जिला खोजें','मान्य छह अंकों का पिनकोड दर्ज करें।','डाक रिकॉर्ड खोज रहे हैं…','पिनकोड उपलब्ध नहीं। जिला स्वयं चुनें।','डाक जिला मिला; संस्थानों का जिला चुनें।','जिला नहीं मिला; नीचे स्वयं चुनें।','India Post सार्वजनिक निर्देशिका','जिला चुनें','सरकारी जिला रिकॉर्ड (वर्तमान डाक सत्यापन नहीं)','प्रकाशित जिला विकल्प; वर्तमान जिला जाँचें.']};
const initial=new URLSearchParams(location.search),region=new URLSearchParams(location.hash.slice(1));
const options=(items,placeholder)=>[h('option',{key:'',value:''},placeholder),...items.map((s,i)=>h('option',{key:i,value:String(i)},s.name+' ('+s.count.toLocaleString('en-IN')+')'))];
function Directory(){
 const [lang,setLang]=useState(w[initial.get('lang')]?initial.get('lang'):'mr');
 const [kind,setKind]=useState(['school','college'].includes(initial.get('kind'))?initial.get('kind'):'college');
 const [m,setManifest]=useState(null),[state,setState]=useState(''),[district,setDistrict]=useState('');
 const [contacts,setContacts]=useState(null);
 const [rows,setRows]=useState(null),[query,setQuery]=useState(''),[status,setStatus]=useState('loading'),[page,setPage]=useState(1);
 const [pin,setPin]=useState(validPin(region.get('pin')||'')?region.get('pin'):'');
 const [pinStatus,setPinStatus]=useState(null),[pinRecords,setPinRecords]=useState([]),[pinBusy,setPinBusy]=useState(false),[routePin,setRoutePin]=useState('');
 const run=useRef(0),pinRun=useRef(0);
 const t=w[lang],p=pt[lang],pg=paging[lang],states=m?.kinds[kind].states||[],districts=state===''?[]:states[Number(state)]?.districts||[];
 const matches=matchPinDistricts(m,kind,pinRecords);
 useEffect(()=>{document.documentElement.lang=lang;document.querySelector('main')?.setAttribute?.('data-react-app','directory')},[lang]);
 useEffect(()=>{let active=true;nationalManifest().then(x=>{if(active){setManifest(x);setStatus('')}}).catch(()=>{if(active)setStatus('error')});return()=>{active=false}},[]);
 function clear(){run.current++;setContacts(null);setRows(null);setQuery('');setPage(1);setStatus(m?'':'loading')}
 function resetPin(){pinRun.current++;setPinStatus(null);setPinRecords([]);setPinBusy(false);setRoutePin('')}
 function resetLists(){clear();setState('');setDistrict('')}
 function languageChanged(e){setLang(e.target.value);resetLists();resetPin()}
 function kindChanged(e){setKind(e.target.value);resetLists();resetPin()}
 async function load(d,stateName=states[Number(state)]?.name){if(!d)return;const id=++run.current;setContacts(null);setRows(null);setQuery('');setPage(1);setStatus('loading');try{const data=await districtRecords(kind,d);if(id===run.current){setRows(data);setStatus('')}if(kind==='college'){const index=await loadStateContacts(stateName);if(id===run.current)setContacts(index)}}catch{if(id===run.current)setStatus('error')}}
 async function findPin(){resetPin();const id=pinRun.current, value=pin.trim();if(!validPin(value)){setPinStatus(4);return}setPinStatus(5);setPinBusy(true);
 try{const data=await lookupPin(value);if(id!==pinRun.current)return;setPinRecords(data);setRoutePin(value);setPinStatus(matchPinDistricts(m,kind,data).length?(data.some(x=>x.provenance==='district-snapshot')?12:7):8)}catch{if(id===pinRun.current)setPinStatus(6)}finally{if(id===pinRun.current)setPinBusy(false)}}
 const hits=rows===null?null:directoryPage(rows,query,page);
 const select=(id,value,onChange,children)=>h('select',{id,value,onChange},children);
 const label=(id,txt,control)=>h('label',null,h('span',{id},txt),control);
 return h(React.Fragment,null,
  h('nav',{className:'row'},h('a',{href:'explore.html'},'Find colleges by score and fees'),h('a',{href:'../journeys/'},'GyanSetu Journeys'),h('a',{href:'../fees.html'},'Education cost calculator')),
  h('h1',{id:'title'},t[0]),h('label',null,'Language / भाषा',select('language',lang,languageChanged,[h('option',{key:'en',value:'en'},'English'),h('option',{key:'mr',value:'mr'},'मराठी'),h('option',{key:'hi',value:'hi'},'हिन्दी')])),
  h('p',{id:'note',className:'note'},t[6]),h('p',{id:'status',role:'status','aria-live':'polite'},status==='loading'?t[8]:status==='error'?t[7]:''),
  h('section',{'aria-labelledby':'pin-title'},h('h2',{id:'pin-title'},p[0]),h('p',{id:'pin-note'},p[1]),h('p',{id:'pin-route-note'},pg[6]),label('pin-label',p[2],h('input',{id:'pin',inputMode:'numeric',autoComplete:'off',maxLength:6,type:'text',value:pin,onChange:e=>{setPin(e.target.value);resetPin()}})),
   h('button',{type:'button',id:'pin-find',disabled:pinBusy,onClick:findPin},p[3]),h('p',{id:'pin-status',role:'status','aria-live':'polite'},pinStatus===null?'':p[pinStatus]),
   h('div',{id:'pin-results'},pinRecords.length?h('p',null,[...new Set(pinRecords.map(x=>x.district+', '+x.state))].join(' · ')):null,
    ...pinRecords.filter(x=>x.provenance==='district-snapshot').map(x=>h('p',{key:x.source},h('a',{href:x.source},p[11]+' · '+x.district+' · '+x.published))),
    ...matches.map(match=>h('button',{key:match.stateIndex+':'+match.districtIndex,type:'button',onClick:()=>{setState(String(match.stateIndex));setDistrict(String(match.districtIndex));load(states[match.stateIndex]?.districts[match.districtIndex],states[match.stateIndex]?.name)}},p[10]+': '+match.district+' ('+match.count.toLocaleString('en-IN')+')'))),
   h('a',{id:'pin-source',href:'https://github.com/IndiaPost/pin'},p[9])),
  label('kind-label',t[1],select('kind',kind,kindChanged,[h('option',{key:'college',value:'college'},t[11]),h('option',{key:'school',value:'school'},t[12])])),
  label('state-label',t[2],select('state',state,e=>{clear();setState(e.target.value);setDistrict('')},options(states,t[13]))),
  label('district-label',t[3],select('district',district,e=>{clear();setDistrict(e.target.value)},options(districts,t[14]))),
  h('button',{type:'button',id:'load',onClick:()=>load(district===''?null:districts[Number(district)])},t[4]),
  label('search-label',t[5],h('input',{id:'query',type:'search',value:query,onChange:e=>{setQuery(e.target.value);setPage(1)}})),
  h('p',{id:'count','aria-live':'polite'},hits?hits.count.toLocaleString('en-IN')+' · '+t[9]+' · '+pg[3]+' '+hits.start+'–'+hits.end+' '+pg[4]+' '+hits.count.toLocaleString('en-IN'):''),
  h('ol',{id:'records',start:hits?.start||1},...(hits?.rows||[]).map((x,i)=>{
   const stateName=states[Number(state)]?.name,districtName=districts[Number(district)]?.name;
   const d=directoryContact(x,stateName,districtName,contacts);
   const route=d.map?pinRouteUrl(routePin,{...d,address:[d.address,districtName,kind==='school'&&validPin(x[2])?x[2]:''].filter(Boolean).join(', ')},stateName):null;
   return h('li',{key:x[0]+':'+i},h('strong',null,contactName(h,d)),' · '+[x[0],x[2],x[3]].filter(Boolean).join(' · '),contactBlock(h,d,lang),route?h('a',{href:route,target:'_blank',rel:'noopener noreferrer',className:'directory-route'},pg[5]):null)
  })),
  hits&&hits.pages>1?h('nav',{id:'pagination',className:'row','aria-label':pg[2]},h('button',{id:'previous-page',type:'button',disabled:hits.page===1,onClick:()=>setPage(hits.page-1)},pg[0]),h('span',{role:'status'},hits.page+' / '+hits.pages),h('button',{id:'next-page',type:'button',disabled:hits.page===hits.pages,onClick:()=>setPage(hits.page+1)},pg[1])):null,
  h('p',{id:'coverage'},m?m.sources[kind].edition+' · '+m.kinds[kind].count.toLocaleString('en-IN')+' · '+m.built:''),
  h('p',null,h('a',{id:'official',href:official[kind]},t[10]))
 )
}
createRoot(document.querySelector('main')).render(h(Directory));


