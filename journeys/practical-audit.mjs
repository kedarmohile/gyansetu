import {renderFirstJob} from './first-job.mjs?v=20261225-3';
import {renderCareerEconomics} from './career-economics.mjs?v=20261224-1';
import {renderProgression} from './career-progression.mjs?v=20261225-3';
import {renderHourBuilding} from './pilot-hour-building.mjs?v=20261224-1';
import {EDUCATION} from './practical-education.mjs?v=20261224-1';
import {CAREERS} from './practical-careers.mjs?v=20261224-1';
import {OTHER} from './practical-other.mjs?v=20261224-1';
import {PILOT_SOURCES,PILOT_FEES,PILOT_CHECKS,PILOT_DIRECTORY,PILOT_PROVIDER_ELIGIBILITY,PILOT_CONVERSION_PROVIDERS,pilotTotal} from './practical-pilot.mjs?v=20261224-1';
export const AUDITS={...EDUCATION,...CAREERS,...OTHER,pilot:PILOT_CHECKS.slice(0,4).map(x=>x[1])};
export function renderPracticalAudit({profileId,lang,h,add,ext}){
 if(!AUDITS[profileId])return null;
 const pick=(en,mr,hi)=>lang==='mr'?mr:lang==='hi'?hi:en;
 const box=h('section',null,'section');box.id='practical-audit';
 box.append(h('h2',pick('Before you commit: documents, equipment and full cost','प्रवेशापूर्वी: कागदपत्रे, साहित्य व संपूर्ण खर्च','प्रवेश से पहले: दस्तावेज़, उपकरण और पूरा खर्च'),'section-title'));
 box.append(h('p',pick('Use this checklist to request an itemised written quote. Requirements differ by provider; confirm each item before paying.','लेखी खर्चपत्रक मागण्यासाठी ही यादी वापरा. संस्थेनुसार अटी बदलतात; पैसे भरण्यापूर्वी तपासा.','लिखित खर्च विवरण माँगने के लिए यह सूची प्रयोग करें। संस्था के अनुसार नियम बदलते हैं; भुगतान से पहले पुष्टि करें.')));
 if(lang!=='en')box.append(h('p',pick('','सविस्तर तपासणी सध्या इंग्रजीत आहे; अधिकृत माहिती तपासा.','विस्तृत जाँच अभी अंग्रेज़ी में है; आधिकारिक जानकारी की पुष्टि करें.')));
 const labels=[pick('Eligibility and documents','पात्रता व कागदपत्रे','योग्यता और दस्तावेज़'),pick('Equipment and materials','साहित्य व उपकरणे','उपकरण और सामग्री'),pick('Hidden and recurring expenses','अतिरिक्त व नियमित खर्च','छिपे और नियमित खर्च'),pick('Provider checks and evidence','संस्था व पुरावे तपासा','संस्था और प्रमाण जाँचें')];
 const list=h('dl');AUDITS[profileId].forEach((v,i)=>{const dd=h('dd');for(const part of v.split(/(https:\/\/[^\s,;)]+)/)){if(part.startsWith('https://')){const link=ext(pick('Official resource','अधिकृत संदर्भ','आधिकारिक संदर्भ'),part);if(link)dd.append(link)}else dd.append(h('span',part))}add(list,h('dt',labels[i]),dd)});box.append(list);
 if(profileId!=='pilot'){const progression=renderProgression({profileId,lang,h,add});if(progression)box.append(progression);box.append(renderCareerEconomics({profileId,lang,h,add}));return box;}
 const detail=h('div',null,'record-body');detail.append(h('h3','Complete Indian CPL and foreign licence conversion checklist'));
 for(const [title,body] of PILOT_CHECKS){add(detail,h('h4',title),h('p',body))}
 const sources=h('ul');for(const [title,url] of [['DGCA all flying schools and bases (11 Nov 2026)',PILOT_SOURCES.directory],['April 2026 official grades',PILOT_SOURCES.ranking],['Aircraft Rules – CPL eligibility',PILOT_SOURCES.licence],['Foreign licence conversion CAR',PILOT_SOURCES.conversion],['DGCA trainee agreement guidelines – 5 Oct 2026',PILOT_SOURCES.agreement],['eGCA',PILOT_SOURCES.egca],['DGCA examinations',PILOT_SOURCES.exams],['IGRUA selection criteria',PILOT_SOURCES.igruaEligibility],['Chimes course eligibility',PILOT_SOURCES.chimesEligibility]])add(sources,add(h('li'),ext(title,url)));detail.append(sources);
 detail.append(h('h3','School-specific entry criteria — four verified examples'));
 for(const [name,body,url] of PILOT_PROVIDER_ELIGIBILITY)add(detail,h('h4',name),h('p',body),ext('Eligibility page',url));
 detail.append(h('h3','Conversion-specific programmes in India and overseas'));
 detail.append(h('p','These providers publish conversion-oriented programmes; this is not a ranking or guarantee of acceptance. Ask for verified recent conversion outcomes, written costs and current approvals.'));
 for(const [name,body,url] of PILOT_CONVERSION_PROVIDERS)add(detail,h('h4',name),h('p',body),ext('Official programme page',url));
 detail.append(h('h3','Published CPL packages (INR) — not final graduate expenditure'));
 const fees=h('ul');for(const f of PILOT_FEES)add(fees,add(h('li'),h('strong',f.name+' — '+fmt(f.fee)),h('p',f.detail),ext('Original school fee disclosure',f.source)));detail.append(fees);
 detail.append(h('h3','Your real budget: quoted fee + personal and variable costs'),h('p','Select a school to load only disclosed amounts. Enter the missing amounts from your written offer. Enter zero only for confirmed included or not-applicable items. These are planning totals, not guaranteed or observed graduate invoices.'));
 const selector=h('select');selector.setAttribute('style','max-width:100%');for(const [id,name] of [['','Custom / manual'],...PILOT_FEES.map(f=>[f.id,f.name])]){const opt=h('option',name);opt.value=id;selector.append(opt)}const selLabel=h('label','Compare a school: ');selLabel.append(selector);detail.append(selLabel);
 const rows=[['package','CPL package quoted by school (₹)'],['kit','Additional headset, books, uniform, shoes, tablet / EFB (₹)'],['monthly','Monthly housing, food, laundry and local travel (₹)'],['months','Expected months of training'],['extraSE','Additional single-engine hours beyond package'],['rateSE','Written additional single-engine rate (₹/hour)'],['extraME','Additional multi-engine hours beyond package'],['rateME','Written additional multi-engine rate (₹/hour)'],['external','Unincluded medical, exams, licences, skill checks and retests (₹)'],['other','Other costs: taxes, travel, fuel/landing, deposits, subscriptions, finance (₹)'],['contingency','Contingency reserve (%) — choose your own']];
 const grid=h('div',null,'record-body');const inputs={};for(const [k,label] of rows){const lab=h('label',label+' '),input=h('input');input.type='number';input.min='0';input.step='any';input.inputMode='decimal';input.id='pilot-'+k;if(k==='contingency')input.max='100';input.placeholder='Enter amount';lab.htmlFor=input.id;add(grid,add(h('p'),lab,input));inputs[k]=input}detail.append(grid);
 const result=h('p','Fill every field to calculate.');result.setAttribute('aria-live','polite');detail.append(result);
 const calc=()=>{const v=Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.value]));const c=pilotTotal(v);result.textContent=c?'Estimated outlay before reserve: '+fmt(c.subtotal)+' · With reserve: '+fmt(c.total):'Fill all fields with non-negative numbers (reserve 0–100%). No total calculated from missing amounts.'};
 for(const i of Object.values(inputs))i.addEventListener('input',calc);
 selector.addEventListener('change',()=>{for(const i of Object.values(inputs))i.value='';const f=PILOT_FEES.find(x=>x.id===selector.value);if(f){for(const [k,v] of Object.entries({package:f.fee,kit:f.kit,monthly:f.monthly}))if(v!==null)inputs[k].value=v;/* package rates are not presumed to be extra-hour rates */}calc()});
 const ranked=h('details',null,'record');ranked.append(h('summary','Browse 42 listed flying organisations — historical DGCA grades, current status must be checked'));
 ranked.append(h('p','Directory dated 11 November 2026; grades are April 2026 (not a current recommendation). Open the official directory for validity, fleet and operating remarks. Request programme-specific eligibility and fees; unquoted school fees are not invented.'));
 const search=h('input');search.type='search';search.placeholder='Filter by flying school, city or state';search.setAttribute('aria-label','Filter flying schools');ranked.append(search);
 const directoryList=h('ul');const filter=()=>{directoryList.replaceChildren();for(const [name,region,grade,url] of PILOT_DIRECTORY.filter(x=>x.join(' ').toLowerCase().includes(search.value.toLowerCase().trim())))add(directoryList,add(h('li'),ext(name,url),h('span',' — '+region+' · '+grade+' · '+(PILOT_FEES.some(f=>f.name.includes(name))?'Published fee above':'Request current written fee'))));};search.addEventListener('input',filter);filter();ranked.append(directoryList);detail.append(ranked);
 box.append(detail,renderHourBuilding({h,add,ext}),renderFirstJob({profileId,lang,h,add}));return box;
}
function fmt(v){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v)}
