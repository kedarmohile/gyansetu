import {React} from '../assets/react-runtime.mjs';
import {FEE_QUOTES,fetchFRAFees,fetchCOMEDKFees,combineFeeQuotes,filterFeeQuotes,getFeeQuote} from './fee-evidence.mjs?v=20261224-1';
import {costFactors,factorsToEstimate,FACTOR_KEYS,COST_SOURCES} from './cost-factors.mjs';
const {createElement:h,useState,useEffect,useMemo}=React;
const feeLabels={
 en:['Published academic fee examples','Choose year, institution, programme and admission route. These dated charges do not guarantee current fees. Confirm campus, inclusions and category before applying. Do not enter the same charges again as exam or registration costs.','All years','Search state, college, course or quota','Choose a fee record','Source schedule','Use this academic charge in my budget','Selected amount applied. Review all other charges and assumptions.','Published 2025–26 schedule: check extra charges for non-Karnataka, SAARC and overseas students.','Tuition / other / total'],
 mr:['प्रकाशित शैक्षणिक शुल्क उदाहरणे','वर्ष, संस्था, अभ्यासक्रम व प्रवेश प्रकार निवडा. दिनांकित शुल्क चालू दराची हमी नाही. प्रवेशापूर्वी कॅम्पस, समाविष्ट शुल्क व प्रवर्ग तपासा. परीक्षा किंवा नोंदणी खर्चात पुन्हा तेच शुल्क भरू नका.','सर्व वर्षे','राज्य, कॉलेज, अभ्यासक्रम किंवा कोटा शोधा','शुल्क नोंद निवडा','शुल्कपत्रक','हे शैक्षणिक शुल्क बजेटमध्ये वापरा','निवडलेली रक्कम लागू. इतर शुल्क व अंदाज तपासा.','२०२५–२६ शुल्कपत्रक: कर्नाटकाबाहेरील, SAARC आणि परदेशी विद्यार्थ्यांचे अतिरिक्त शुल्क तपासा.','शिक्षण शुल्क / इतर / एकूण'],
 hi:['प्रकाशित शैक्षणिक शुल्क उदाहरण','वर्ष, संस्थान, पाठ्यक्रम और प्रवेश श्रेणी चुनें। दिनांकित शुल्क वर्तमान दर की गारंटी नहीं। प्रवेश से पहले परिसर, शामिल शुल्क और श्रेणी जाँचें। परीक्षा या पंजीकरण खर्च में वही राशि दोबारा न जोड़ें।','सभी वर्ष','राज्य, कॉलेज, पाठ्यक्रम या कोटा खोजें','शुल्क रिकॉर्ड चुनें','शुल्क पत्र','इस शैक्षणिक शुल्क को बजट में लगाएँ','चुनी गई राशि लागू हुई। अन्य शुल्क और मान्यताएँ देखें।','2025–26 शुल्क पत्र: कर्नाटक के बाहर, SAARC और विदेशी विद्यार्थियों के अतिरिक्त शुल्क देखें।','शिक्षण शुल्क / अन्य / कुल']
};
const t=(en,mr,hi)=>({en,mr,hi});
const factorLabels=[
 t('Tuition per term (₹)','प्रति सत्र शिक्षण शुल्क (₹)','प्रति सत्र शिक्षण शुल्क (₹)'),
 t('Terms per year','वर्षातील सत्रे','प्रति वर्ष सत्र'),
 t('Rent or hostel per month (₹)','मासिक भाडे किंवा वसतिगृह (₹)','मासिक किराया या छात्रावास (₹)'),
 t('Months charged per year','वर्षातील शुल्काचे महिने','वर्ष में शुल्क के महीने'),
 t('Food per day (₹)','दररोज भोजन (₹)','प्रतिदिन भोजन (₹)'),
 t('Days paying for food per year','वर्षातील भोजनाचे दिवस','वर्ष में भोजन के दिन'),
 t('Daily return bus/train fare (₹)','रोजचे ये-जा भाडे (₹)','दैनिक आने-जाने का किराया (₹)'),
 t('Attendance travel days per year','वर्षातील प्रवासाचे दिवस','वर्ष में यात्रा के दिन'),
 t('Monthly travel pass (₹)','मासिक प्रवास पास (₹)','मासिक यात्रा पास (₹)'),
 t('Pass months per year','वर्षातील पासचे महिने','वर्ष में पास के महीने'),
 t('Return fare per home visit (₹)','प्रति घरभेट ये-जा भाडे (₹)','प्रति घर यात्रा आने-जाने का किराया (₹)'),
 t('Home visits per year','वर्षातील घरभेटी','वर्ष में घर यात्राएँ')
];
const feedText={en:['Maharashtra FRA','Karnataka COMEDK','loading','unavailable; dated local examples retained'],mr:['महाराष्ट्र FRA','कर्नाटक COMEDK','लोड होत आहे','उपलब्ध नाही; स्थानिक दिनांकित उदाहरणे कायम'],hi:['महाराष्ट्र FRA','कर्नाटक COMEDK','लोड हो रहा है','उपलब्ध नहीं; स्थानीय दिनांकित उदाहरण सुरक्षित']};
const money=n=>'₹'+n.toLocaleString('en-IN');
function FeeRecordDetail({record:r,labels:t}){return h(React.Fragment,null,h('p',null,r?(r.tuition==null?money(r.amount):t[9]+': '+money(r.tuition)+' / '+money(r.other)+' / '+money(r.amount))+' · '+r.year+' · '+r.route+(r.note?' · '+r.note:'')+(r.year==='2025-26'?' · '+t[8]:''):''),h('a',{href:r?.source,hidden:!r,style:{display:r?'':'none'}},t[5]));}
export function FeeEvidencePanel({lang,onApply}){
 const t=feeLabels[lang]||feeLabels.en,n=feedText[lang]||feedText.en;
 const [year,setYear]=useState(''),[query,setQuery]=useState(''),[selected,setSelected]=useState(''),[applied,setApplied]=useState(false);
 const [feeds,setFeeds]=useState({fra:[],comedk:[],fraState:null,comedkState:null});
 useEffect(()=>{let active=true;fetchFRAFees().then(d=>{if(active)setFeeds(f=>({...f,fra:d.rows,fraState:d.observed+' ('+d.rows.length+')'}));}).catch(()=>{if(active)setFeeds(f=>({...f,fraState:false}));});fetchCOMEDKFees().then(d=>{if(active)setFeeds(f=>({...f,comedk:d.records,comedkState:d.noticeDate+' ('+d.records.length+')'}));}).catch(()=>{if(active)setFeeds(f=>({...f,comedkState:false}));});return()=>{active=false;};},[]);
 const records=useMemo(()=>feeds.fra.length||feeds.comedk.length?combineFeeQuotes(feeds):FEE_QUOTES,[feeds.fra,feeds.comedk]);
 const matches=useMemo(()=>filterFeeQuotes({year,query},records),[year,query,records]);
 const r=useMemo(()=>getFeeQuote(selected,matches),[selected,matches]);
 useEffect(()=>{if(selected&&!r)setSelected('');},[selected,r]);
 const status=s=>s===null?n[2]:s===false?n[3]:s;
 return h('section',{className:'fee-card',id:'fee-evidence','data-react-panel':'fee-evidence'},h('h2',null,t[0]),h('p',null,t[1]),h('select',{'aria-label':t[2],value:year,onChange:e=>{setYear(e.target.value);setSelected('');}},h('option',{value:''},t[2]),h('option',{value:'2026-27'},'2026–27'),h('option',{value:'2025-26'},'2025–26')),h('input',{type:'search',placeholder:t[3],'aria-label':t[3],value:query,onChange:e=>{setQuery(e.target.value);setSelected('');}}),h('select',{'aria-label':t[4],value:r?selected:'',onChange:e=>setSelected(e.target.value)},h('option',{value:''},t[4]),...matches.map(r=>h('option',{key:r.id,value:r.id},[r.state,r.year,r.institution,r.program,r.route,money(r.amount)].join(' · ')))),h(FeeRecordDetail,{record:r,labels:t}),h('button',{type:'button',disabled:!r,onClick:()=>{if(r){onApply(r.amount);setApplied(true);}}},t[6]),h('p',{role:'status'},applied?t[7]:''),h('p',{role:'status'},n[0]+': '+status(feeds.fraState)+' · '+n[1]+': '+status(feeds.comedkState)));
}
const factorTitle=t('Calculate costs from actual rates','प्रत्यक्ष दरांवरून खर्च मोजा','वास्तविक दरों से खर्च निकालें');
const factorIntro=t('Enter written college/hostel quotes and actual bus or train fares. Enter 0 only when the expense genuinely does not apply. This replaces five amounts in the full-course budget below; all other expenses remain editable.','महाविद्यालय/वसतिगृहाचे लेखी दर व प्रत्यक्ष बस/रेल्वे भाडे भरा. खर्च लागू नसल्यासच ० भरा. खालील बजेटमधील पाच रकमा बदलतात; बाकी खर्च बदलता येतात.','कॉलेज/छात्रावास के लिखित दर और वास्तविक बस/रेल किराया भरें। खर्च लागू न हो तभी 0 भरें। नीचे के बजट की पाँच रकमें बदलेंगी; बाकी खर्च संपादन योग्य हैं।');
const factorModes=[['daily',t('Pay per trip','प्रति प्रवास भाडे','प्रति यात्रा किराया')],['pass',t('Monthly concession pass','मासिक सवलत पास','मासिक रियायती पास')]];
const factorModeLabel=t('Travel payment method','प्रवास भरणा पद्धत','यात्रा भुगतान तरीका');
const factorButton=t('Apply actual rates to my budget','माझ्या बजेटमध्ये प्रत्यक्ष दर लागू करा','मेरे बजट में वास्तविक दर लगाएँ');
const factorOk=t('Rates applied. Review the expense breakdown below.','दर लागू झाले. खाली खर्च तपासा.','दर लागू हुए। नीचे खर्च की सूची देखें।');
const factorInvalid=t('Complete every applicable field with a valid amount.','लागू सर्व रकमा वैध स्वरूपात भरा.','हर लागू फ़ील्ड में सही राशि भरें।');
const factorLinks=t('Official fee, travel and scholarship references','अधिकृत शुल्क, प्रवास व शिष्यवृत्ती संदर्भ','आधिकारिक फीस, यात्रा व छात्रवृत्ति संदर्भ');
export function CostFactorsPanel({lang,months,onApply}){
 const L=x=>x[lang]||x.en,[mode,setMode]=useState('daily'),[fields,setFields]=useState(()=>Object.fromEntries(FACTOR_KEYS.map(k=>[k,'']))),[status,setStatus]=useState(null);
 const hidden=k=>['roundTripFare','attendanceDays','passMonthly','passMonths'].includes(k)&&(mode==='daily'?k.startsWith('pass'):!k.startsWith('pass'));
 function apply(){try{onApply(factorsToEstimate(costFactors(fields,mode),Number(typeof months==='function'?months():months)));setStatus(true);}catch{setStatus(false);}}
 return h('section',{className:'fee-card',id:'rate-factors','data-react-panel':'rate-factors'},h('h2',null,L(factorTitle)),h('p',null,L(factorIntro)),h('div',null,h('div',{className:'fee-grid'},h('label',null,L(factorModeLabel),h('select',{value:mode,onChange:e=>setMode(e.target.value)},...factorModes.map(([value,label])=>h('option',{key:value,value},L(label))))),...FACTOR_KEYS.map((k,i)=>h('label',{key:k,hidden:hidden(k),style:{display:hidden(k)?'none':''}},L(factorLabels[i]),h('input',{type:'number',min:0,step:1,inputMode:'numeric',value:fields[k],disabled:hidden(k),onChange:e=>setFields(old=>({...old,[k]:e.target.value}))})))),h('button',{type:'button',onClick:apply},L(factorButton)),h('p',{role:'status'},status===null?'':L(status?factorOk:factorInvalid)),h('details',null,h('summary',null,L(factorLinks)),h('ul',null,...COST_SOURCES.map(([title,url])=>h('li',{key:url},h('a',{href:url},title)))))));
}
