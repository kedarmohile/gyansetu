import {FEE_QUOTES,fetchFRAFees,fetchCOMEDKFees,combineFeeQuotes,filterFeeQuotes,getFeeQuote} from './fee-evidence.mjs?v=20261224-1';
const labels={
 en:['Published academic fee examples','Choose year, institution, programme and admission route. These dated charges do not guarantee current fees. Confirm campus, inclusions and category before applying. Do not enter the same charges again as exam or registration costs.','All years','Search state, college, course or quota','Choose a fee record','Source schedule','Use this academic charge in my budget','Selected amount applied. Review all other charges and assumptions.','Published 2025–26 schedule: check extra charges for non-Karnataka, SAARC and overseas students.','Tuition / other / total'],
 mr:['प्रकाशित शैक्षणिक शुल्क उदाहरणे','वर्ष, संस्था, अभ्यासक्रम व प्रवेश प्रकार निवडा. दिनांकित शुल्क चालू दराची हमी नाही. प्रवेशापूर्वी कॅम्पस, समाविष्ट शुल्क व प्रवर्ग तपासा. परीक्षा किंवा नोंदणी खर्चात पुन्हा तेच शुल्क भरू नका.','सर्व वर्षे','राज्य, कॉलेज, अभ्यासक्रम किंवा कोटा शोधा','शुल्क नोंद निवडा','शुल्कपत्रक','हे शैक्षणिक शुल्क बजेटमध्ये वापरा','निवडलेली रक्कम लागू. इतर शुल्क व अंदाज तपासा.','२०२५–२६ शुल्कपत्रक: कर्नाटकाबाहेरील, SAARC आणि परदेशी विद्यार्थ्यांचे अतिरिक्त शुल्क तपासा.','शिक्षण शुल्क / इतर / एकूण'],
 hi:['प्रकाशित शैक्षणिक शुल्क उदाहरण','वर्ष, संस्थान, पाठ्यक्रम और प्रवेश श्रेणी चुनें। दिनांकित शुल्क वर्तमान दर की गारंटी नहीं। प्रवेश से पहले परिसर, शामिल शुल्क और श्रेणी जाँचें। परीक्षा या पंजीकरण खर्च में वही राशि दोबारा न जोड़ें।','सभी वर्ष','राज्य, कॉलेज, पाठ्यक्रम या कोटा खोजें','शुल्क रिकॉर्ड चुनें','शुल्क पत्र','इस शैक्षणिक शुल्क को बजट में लगाएँ','चुनी गई राशि लागू हुई। अन्य शुल्क और मान्यताएँ देखें।','2025–26 शुल्क पत्र: कर्नाटक के बाहर, SAARC और विदेशी विद्यार्थियों के अतिरिक्त शुल्क देखें।','शिक्षण शुल्क / अन्य / कुल']
};
export function renderFeeEvidence(container,lang,onApply){
 const t=labels[lang]||labels.en,el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x},opt=(v,label)=>{const x=el('option',label);x.value=v;return x};
 const year=el('select'),query=el('input'),record=el('select'),status=el('p'),detail=el('p'),source=el('a',t[5]),apply=el('button',t[6]);apply.type='button';query.type='search';query.placeholder=t[3];query.setAttribute('aria-label',t[3]);year.setAttribute('aria-label',t[2]);record.setAttribute('aria-label',t[4]);status.setAttribute('role','status');
 year.append(opt('',t[2]),opt('2026-27','2026–27'),opt('2025-26','2025–26'));
 let records=FEE_QUOTES;
 const money=n=>'₹'+n.toLocaleString('en-IN');
 function selection(){const r=getFeeQuote(record.value,records);apply.disabled=!r;source.hidden=!r;source.style.display=r?'':'none';if(r){source.href=r.source;detail.textContent=(r.tuition==null?money(r.amount):t[9]+': '+money(r.tuition)+' / '+money(r.other)+' / '+money(r.amount))+' · '+r.year+' · '+r.route+(r.note?' · '+r.note:'')+(r.year==='2025-26'?' · '+t[8]:'')}else detail.textContent=''}
 function list(preserve=false){const previous=preserve===true?record.value:"";record.replaceChildren(opt('',t[4]));for(const r of filterFeeQuotes({year:year.value,query:query.value},records))record.append(opt(r.id,[r.state,r.year,r.institution,r.program,r.route,money(r.amount)].join(' · ')));record.value=previous;selection()}
 year.addEventListener('change',list);query.addEventListener('input',list);record.addEventListener('change',selection);apply.addEventListener('click',()=>{const r=getFeeQuote(record.value,records);if(r){onApply(r.amount);status.textContent=t[7]}});
 container.replaceChildren(el('h2',t[0]),el('p',t[1]),year,query,record,detail,source,apply,status);list();
 if(typeof window!=='undefined'){
  let fra=[],comedk=[],states={fra:'',comedk:''};
  const names={en:['Maharashtra FRA','Karnataka COMEDK','loading','unavailable; dated local examples retained'],mr:['महाराष्ट्र FRA','कर्नाटक COMEDK','लोड होत आहे','उपलब्ध नाही; स्थानिक दिनांकित उदाहरणे कायम'],hi:['महाराष्ट्र FRA','कर्नाटक COMEDK','लोड हो रहा है','उपलब्ध नहीं; स्थानीय दिनांकित उदाहरण सुरक्षित']};
  const n=names[lang]||names.en;
  states.fra=n[2];states.comedk=n[2];
  const feeds=el('p');feeds.setAttribute('role','status');container.append(feeds);
  const refresh=()=>{records=combineFeeQuotes({fra,comedk});list(true);feeds.textContent=n[0]+': '+states.fra+' · '+n[1]+': '+states.comedk};
  refresh();
  fetchFRAFees().then(d=>{fra=d.rows;states.fra=d.observed+' ('+fra.length+')';refresh()}).catch(()=>{states.fra=n[3];refresh()});
  fetchCOMEDKFees().then(d=>{comedk=d.records;states.comedk=d.noticeDate+' ('+comedk.length+')';refresh()}).catch(()=>{states.comedk=n[3];refresh()});
 }
}
