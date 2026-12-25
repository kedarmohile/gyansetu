import {renderFeeEvidence} from './institutions/fee-evidence-ui.mjs?v=20261224-1';
import {renderCostFactors} from './institutions/cost-factors-ui.mjs';
import {DEFAULTS,PRESETS,LIVING,estimate} from './fee-estimator.mjs';
const words={
en:{title:'What will my education really cost?',intro:'Compare a full course budget before applying. All figures are editable in rupees; no personal data is collected.',course:'Course example',living:'Living arrangement',custom:'Custom local degree (assumption)',polytechnic:'Government polytechnic (historical fee)',engineering:'Government engineering (2025–26 example)',home:'Live at home / commute',hostel:'Subsidised hostel (illustrative)',rental:'Shared rental (illustrative)',assumptions:'Living costs are planning assumptions, not local price quotations. Hostel amount is rounded from historical university schedules; mess is separate. Replace every estimate with current college, bus, mess and rental quotations. Tuition example may include refundable charges; remove those from tuition if entered separately.',summary:'Your estimated budget',first:'Year 1 incl. reserve',cash:'Year 1 cash needed before aid',total:'Full course net cost',gross:'Full course before aid',note:'Refundable deposits are included in cash needed, not in course cost. Only confirmed first-year aid is deducted; do not assume renewal or immediate payment. Annual expenses rise by your inflation assumption. Unfunded loan interest is excluded; add it to other costs if known.',breakdown:'Year 1 expense breakdown',year:'Year-by-year net cost',sources:'Official reference points',sourceNote:'Historical fee examples are not current eligibility or fee guarantees. Confirm admission category, all fees and available hostel places with the institution.',error:'Please enter valid non-negative amounts and durations.', labels:['Course years','Months of study/living per year','Annual college fee','Annual exam & registration','Annual books & stationery','Annual equipment / uniform','Annual hostel/rent','Monthly utilities','Monthly meals','Monthly local travel','Annual trips home','Monthly phone/data','Monthly personal expenses','Annual health expenses','One-time application fees','One-time device or setup','Other annual expenses','Refundable deposit','Contingency %','Annual inflation %','Confirmed first-year aid'],reserve:'Emergency reserve',once:'One-time costs',award:'Confirmed aid',deposit:'Refundable deposit',yr:'Year'},
mr:{title:'शिक्षणाचा एकूण खर्च किती येईल?',intro:'प्रवेशापूर्वी संपूर्ण अभ्यासक्रमाचा खर्च पहा. सर्व रक्कम रुपये मध्ये बदलता येते; वैयक्तिक माहिती जतन होत नाही.',course:'अभ्यासक्रमाचे उदाहरण',living:'राहण्याची व्यवस्था',custom:'स्थानिक पदवी (अंदाज)',polytechnic:'शासकीय पॉलिटेक्निक (जुनी फी)',engineering:'शासकीय अभियांत्रिकी (२०२५–२६ उदाहरण)',home:'घरी राहून रोज प्रवास',hostel:'सवलतीचे वसतिगृह (अंदाज)',rental:'सामायिक भाड्याची खोली (अंदाज)',assumptions:'राहणीमानाचे खर्च हे नियोजनासाठी अंदाज आहेत, स्थानिक दरपत्रक नाही. वसतिगृह खर्च जुन्या विद्यापीठ शुल्कावरून अंदाजित आहे; मेस वेगळी. सध्याची फी, बस, मेस व भाडे तपासून रक्कम बदला. परत मिळणारी ठेव फीमध्ये असल्यास वेगळी दोनदा मोजू नका.',summary:'तुमचा अंदाजित खर्च',first:'पहिले वर्ष (राखीव खर्चासह)',cash:'मदतीपूर्वी पहिल्या वर्षासाठी लागणारी रक्कम',total:'संपूर्ण अभ्यासक्रमाचा निव्वळ खर्च',gross:'मदतीपूर्वी संपूर्ण खर्च',note:'परत मिळणारी ठेव रोख गरजेत आहे, निव्वळ खर्चात नाही. फक्त पहिल्या वर्षाची निश्चित मदत वजा केली आहे. पुढील वर्षी मदत मिळेल किंवा लगेच मिळेल असे गृहीत धरू नका. महागाईनुसार वार्षिक खर्च वाढतो. कर्जाचे व्याज माहीत असल्यास इतर खर्चात जोडा.',breakdown:'पहिल्या वर्षाचा खर्च तपशील',year:'वर्षनिहाय निव्वळ खर्च',sources:'अधिकृत संदर्भ',sourceNote:'जुनी फी ही सध्याची हमी नाही. प्रवर्ग, पूर्ण फी व वसतिगृह उपलब्धता संस्थेकडून तपासा.',error:'कृपया योग्य रक्कम आणि कालावधी भरा.',labels:['अभ्यासक्रमाची वर्षे','वर्षातील अभ्यासाचे महिने','वार्षिक कॉलेज फी','वार्षिक परीक्षा व नोंदणी','वार्षिक पुस्तके व लेखनसाहित्य','वार्षिक उपकरणे / गणवेश','वार्षिक वसतिगृह / भाडे','मासिक वीज-पाणी','मासिक जेवण','मासिक स्थानिक प्रवास','वार्षिक घरी जाण्याचा खर्च','मासिक फोन / इंटरनेट','मासिक इतर वैयक्तिक खर्च','वार्षिक आरोग्य खर्च','एकदाच अर्ज शुल्क','एकदाच उपकरण खरेदी','इतर वार्षिक खर्च','परत मिळणारी ठेव','राखीव खर्च %','वार्षिक महागाई %','पहिल्या वर्षाची निश्चित मदत'],reserve:'आपत्कालीन राखीव खर्च',once:'एकदाचा खर्च',award:'निश्चित मदत',deposit:'परत मिळणारी ठेव',yr:'वर्ष'},
hi:{title:'पढ़ाई का कुल खर्च कितना होगा?',intro:'प्रवेश से पहले पूरे पाठ्यक्रम का बजट देखें। सभी रकम रुपये में बदल सकते हैं; निजी जानकारी एकत्र नहीं होती।',course:'पाठ्यक्रम का उदाहरण',living:'रहने की व्यवस्था',custom:'स्थानीय डिग्री (अनुमान)',polytechnic:'सरकारी पॉलिटेक्निक (पुरानी फीस)',engineering:'सरकारी इंजीनियरिंग (2025–26 उदाहरण)',home:'घर से आना-जाना',hostel:'रियायती छात्रावास (अनुमान)',rental:'साझा किराया (अनुमान)',assumptions:'रहने के खर्च योजना के अनुमान हैं, स्थानीय दर नहीं। छात्रावास का अनुमान पुरानी विश्वविद्यालय फीस पर है; मेस अलग है। वर्तमान कॉलेज, बस, मेस और किराये की दर से रकम बदलें। वापसी योग्य जमा फीस में हो तो दो बार न जोड़ें।',summary:'आपका अनुमानित बजट',first:'पहला वर्ष (आरक्षित खर्च सहित)',cash:'सहायता से पहले पहले वर्ष की नकद जरूरत',total:'पूरे पाठ्यक्रम का शुद्ध खर्च',gross:'सहायता से पहले पूरा खर्च',note:'वापसी योग्य जमा नकद जरूरत में शामिल है, खर्च में नहीं। केवल पहले वर्ष की निश्चित सहायता घटाई गई है; नवीनीकरण या तत्काल भुगतान न मानें। महंगाई के अनुसार सालाना खर्च बढ़ता है। ज्ञात ऋण ब्याज अन्य खर्च में जोड़ें।',breakdown:'पहले वर्ष का खर्च विवरण',year:'वर्षवार शुद्ध खर्च',sources:'आधिकारिक संदर्भ',sourceNote:'पुरानी फीस वर्तमान शुल्क या पात्रता की गारंटी नहीं है। कॉलेज से श्रेणी, पूरी फीस और छात्रावास की उपलब्धता पूछें।',error:'वैध रकम और अवधि दर्ज करें।',labels:['पाठ्यक्रम के वर्ष','प्रति वर्ष पढ़ाई के महीने','वार्षिक कॉलेज फीस','वार्षिक परीक्षा व पंजीकरण','वार्षिक किताबें व स्टेशनरी','वार्षिक उपकरण / यूनिफॉर्म','वार्षिक छात्रावास / किराया','मासिक बिजली-पानी','मासिक भोजन','मासिक स्थानीय यात्रा','वार्षिक घर आने-जाने का खर्च','मासिक फोन / इंटरनेट','मासिक निजी खर्च','वार्षिक स्वास्थ्य खर्च','एक बार आवेदन फीस','एक बार उपकरण खरीद','अन्य वार्षिक खर्च','वापसी योग्य जमा','आरक्षित खर्च %','वार्षिक महंगाई %','पहले वर्ष की निश्चित सहायता'],reserve:'आपातकालीन आरक्षित खर्च',once:'एक बार का खर्च',award:'निश्चित सहायता',deposit:'वापसी योग्य जमा',yr:'वर्ष'}};
// Every expense shown here is an annual total, even if its editable input is monthly.
const annualRows={
 en:{utilities:'Utilities (annual total)',meals:'Meals (annual total)',transport:'Local travel (annual total)',data:'Phone/data (annual total)',personal:'Personal expenses (annual total)'},
 mr:{utilities:'वीज-पाणी (वार्षिक एकूण)',meals:'जेवण (वार्षिक एकूण)',transport:'स्थानिक प्रवास (वार्षिक एकूण)',data:'फोन / इंटरनेट (वार्षिक एकूण)',personal:'वैयक्तिक खर्च (वार्षिक एकूण)'},
 hi:{utilities:'बिजली-पानी (वार्षिक कुल)',meals:'भोजन (वार्षिक कुल)',transport:'स्थानीय यात्रा (वार्षिक कुल)',data:'फोन / इंटरनेट (वार्षिक कुल)',personal:'निजी खर्च (वार्षिक कुल)'}
};
const cashWords={
 en:{firstNetCash:'Year 1 cash after aid, if received',courseCashAfterAid:'Course cash after aid, incl. deposit',item:'Expense',amount:'Amount (₹)',yearTable:'Year-by-year expense and cash plan',headers:['Year','Cost incl. reserve','Confirmed aid','Net cost','Refundable deposit','Cash after aid*'],timing:'*Cash after aid assumes the confirmed aid arrives before payment is due. Keep before-aid cash available if payment is delayed.'},
 mr:{firstNetCash:'मदत वेळेत मिळाल्यास पहिल्या वर्षाची रोख गरज',courseCashAfterAid:'मदतीनंतर संपूर्ण रोख गरज (ठेवेसह)',item:'खर्चाचा प्रकार',amount:'रक्कम (₹)',yearTable:'वर्षनिहाय खर्च व रोख गरज',headers:['वर्ष','राखीवसह खर्च','निश्चित मदत','निव्वळ खर्च','परत मिळणारी ठेव','मदतीनंतर रोख गरज*'],timing:'*निश्चित मदत फी भरण्यापूर्वी मिळेल असे येथे गृहीत धरले आहे. मदत उशिरा मिळाल्यास मदतीपूर्वीची रक्कम तयार ठेवा.'},
 hi:{firstNetCash:'समय पर सहायता मिले तो पहले वर्ष की नकद जरूरत',courseCashAfterAid:'सहायता के बाद पूरे पाठ्यक्रम की नकद जरूरत (जमा सहित)',item:'खर्च का प्रकार',amount:'रकम (₹)',yearTable:'वर्षवार खर्च और नकद जरूरत',headers:['वर्ष','आरक्षित खर्च सहित','निश्चित सहायता','शुद्ध खर्च','वापसी योग्य जमा','सहायता के बाद नकद जरूरत*'],timing:'*यह मानता है कि निश्चित सहायता भुगतान से पहले मिल जाएगी। देरी होने पर सहायता से पहले की रकम तैयार रखें।'}
};
const keys=['years','months','fee','exam','books','equipment','housing','utilities','meals','transport','homeTrips','data','personal','health','application','device','other','deposit','buffer','inflation','award'];

import {React, createRoot, flushSync} from './assets/react-runtime.mjs';
const h=React.createElement;
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const q=new URLSearchParams(location.search).get('lang');
const links=[
['https://www.gpkolhapur.ac.in/admissions/fee-structure/','Government Polytechnic Kolhapur · Fee structure'],
['https://www.gcoekolhapur.ac.in/documents/FY%20Engineering%20Fee%20Structure_2025-26.pdf','Government College of Engineering Kolhapur · 2025–26'],
['https://seo.unishivaji.ac.in/student/Boys-Hostel','Shivaji University · Boys hostel 2025–26'],
['https://www.unishivaji.ac.in/girls_hostel/fee-structure','Shivaji University · Girls hostel 2025–26'],
['https://mahadbt.maharashtra.gov.in/','MahaDBT']];
function FeeEvidence({lang,apply,monthsRef}){
 const factors=React.useRef(null), evidence=React.useRef(null);
 React.useEffect(()=>{
  renderCostFactors(factors.current,lang,()=>monthsRef.current,apply);
  renderFeeEvidence(evidence.current,lang,amount=>apply({fee:amount}));
  return()=>{factors.current?.replaceChildren();evidence.current?.replaceChildren()};
 },[lang,apply,monthsRef]);
 return h(React.Fragment,null,h('section',{className:'fee-card',id:'rate-factors',ref:factors}),h('section',{className:'fee-card',id:'fee-evidence',ref:evidence}));
}
function FeeApp(){
 const [lang,setLang]=React.useState(words[q]?q:'mr'),[values,setValues]=React.useState({...DEFAULTS}),[course,setCourse]=React.useState('custom'),[living,setLiving]=React.useState('home');
 const t=words[lang],c=cashWords[lang],a=annualRows[lang],monthsRef=React.useRef(values.months);
 monthsRef.current=values.months;
 const apply=React.useCallback(patch=>setValues(old=>({...old,...patch})),[]);
 React.useEffect(()=>{document.documentElement.lang=lang},[lang]);
 const result=React.useMemo(()=>{try{return estimate(values)}catch{return null}},[values]);
 const select=(key,opts,current,update)=>h('label',{key},t[key],h('select',{value:current,onChange:e=>update(e.target.value)},Object.keys(opts).map(o=>h('option',{key:o,value:o},t[o]))));
 const header=(id,labels)=>h('thead',null,h('tr',{id},labels.map(s=>h('th',{key:s,scope:'col'},s))));
 const tr=(label,n,key)=>h('tr',{key},h('td',null,label),h('td',null,money(n)));
 return h(React.Fragment,null,
 h('header',null,h('a',{href:'./guide.html?lang='+lang},'← ज्ञानसेतू · GyanSetu'),h('label',null,h('span',{className:'sr-only'},'Language'),h('select',{id:'lang',value:lang,onChange:e=>setLang(e.target.value)},h('option',{value:'mr'},'मराठी'),h('option',{value:'hi'},'हिंदी'),h('option',{value:'en'},'English')))),
 h('h1',{id:'title'},t.title),h('p',{id:'intro'},t.intro),h(FeeEvidence,{lang,apply,monthsRef}),
 h('section',{className:'fee-card'},h('div',{id:'presets',className:'fee-grid'},
 select('course',PRESETS,course,x=>{setCourse(x);apply(PRESETS[x])}),
 select('living',LIVING,living,x=>{setLiving(x);apply(LIVING[x])})),
 h('p',{id:'assumptions',className:'fee-note'},t.assumptions),
 h('div',{id:'fields',className:'fee-grid'},keys.map((k,i)=>h('label',{key:k},t.labels[i],h('input',{type:'number',min:['years','months'].includes(k)?1:0,max:k==='years'?10:k==='months'?12:k==='buffer'?50:k==='inflation'?25:10000000,step:1,value:Number.isNaN(values[k])?'':values[k],inputMode:'numeric',onChange:e=>apply({[k]:e.target.value===''?NaN:Number(e.target.value)})})))),h('p',{id:'error',role:'alert'},result?'':t.error)),
 h('section',{className:'fee-card','aria-live':'polite'},h('h2',{id:'summary-title'},t.summary),
 h('div',{id:'summary',className:'fee-summary'},result&&[[t.first,result.first.gross],[t.cash,result.firstCash],[c.firstNetCash,result.firstNetCash],[t.gross,result.gross],[t.total,result.total],[c.courseCashAfterAid,result.courseCashAfterAid]].map(([label,n])=>h('div',{key:label},h('span',null,label),h('strong',null,money(n))))),
 h('p',{id:'cash-note',className:'fee-note'},t.note),h('h3',{id:'breakdown-title'},t.breakdown),
 h('table',{'aria-labelledby':'breakdown-title'},header('expense-head',[c.item,c.amount]),h('tbody',{id:'breakdown'},result&&[...Object.entries(result.rows).map(([k,n])=>tr(a[k]??t.labels[keys.indexOf(k)],n,k)),tr(t.once,result.once,'once'),tr(t.reserve,result.first.reserve,'reserve'),tr(t.deposit,result.deposit,'deposit'),tr(t.award,-result.first.award,'award')])),
 h('h3',{id:'year-title'},c.yearTable),h('div',{className:'fee-table-scroll',tabIndex:0,role:'region','aria-labelledby':'year-title'},h('table',{'aria-labelledby':'year-title'},header('year-head',c.headers),h('tbody',{id:'years'},result&&result.years.map(y=>h('tr',{key:y.year},h('th',{scope:'row'},t.yr+' '+y.year),...[y.gross,y.award,y.net,y.deposit,y.cashAfterAid].map((n,i)=>h('td',{key:i},money(n)))))))),h('p',{className:'fee-note',id:'payment-timing'},c.timing)),
 h('section',{className:'fee-card'},h('h2',{id:'sources-title'},t.sources),h('p',{id:'sources-note'},t.sourceNote),h('ul',null,links.map(([url,label])=>h('li',{key:url},h('a',{href:url},label))))));
}
const legacy=document.querySelector('main');
const rootNode=document.createElement('main');rootNode.hidden=true;legacy.after(rootNode);
class Boundary extends React.Component {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}};
 componentDidCatch(){if(rootNode.isConnected)rootNode.replaceWith(legacy);legacy.hidden=false;import('./fee-page.mjs?v=20261224-1')}
 componentDidMount(){if(!this.state.failed){legacy.remove();rootNode.hidden=false;rootNode.dataset.react='fees'}}
 render(){return this.state.failed?null:this.props.children}
}
flushSync(()=>createRoot(rootNode).render(h(Boundary,null,h(FeeApp))));
