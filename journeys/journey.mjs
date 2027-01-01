import {pathwayPhoto} from './pathway-photos.mjs?v=20261225-photos1';
import {renderPracticalAudit} from './practical-audit.mjs?v=20261225-4';
import {searchShortlist} from '../institutions/shortlist.mjs';
import {directorySources,SOURCE_REGIONS} from '../institutions/sources.mjs';
import {GROUPS,PROFILES} from '../knowledge/catalog.mjs';
import {buildTree} from '../knowledge/tree.mjs';
import {roadmapFor} from '../knowledge/roadmaps.mjs';
import {sourceLinks} from '../knowledge/sources.mjs';
import {freshNotices} from '../knowledge/notices.mjs';
import {PORTALS,STAGES,TYPES,DESTINATIONS,SECURITY,findScholarships,findLoans,GOV_FUNDING,WMS,SUPPORT_UI} from '../knowledge/enrichment/study/support.mjs';
import {findColleges,REGIONS} from '../knowledge/enrichment/study/regional.mjs';
import {budgetFor,COST_ROWS,BUDGET_LABELS} from './budget.mjs';
import {CATALOG_FALLBACK} from './catalog-fallback.mjs';
import {preparationBudget,PREPARATION_TEXT} from './path-economics.mjs?v=20261223-2';
import {EDUCATION_EVIDENCE} from './enrichment-education.mjs?v=20261227-outcomes1';
import {LIVELIHOOD_EVIDENCE} from './enrichment-livelihood.mjs?v=20261227-outcomes1';
import {LIVELIHOOD_GAP} from './livelihood-gap.mjs?v=20261223-2';
import {EDUCATION_GAP} from './education-gap.mjs?v=20261223-2';
import {CAREER_EVIDENCE_2026,addCareerEvidenceToPhase} from './career-evidence-2026.mjs?v=20261231-opportunities1-providers1-progression2-actions1-exams2-practical3-jan1-field1-qual1-stories1-admit1-specialty1';
import {PHASE_ACTIONS} from './phase-deliverables.mjs?v=20261224-1';
import {PHASE_ACTION_LABELS as PA} from './phase-actions.mjs?v=20261223-7';
import {renderExamScholarship} from './exam-scholarship.mjs?v=20261231-professional-exams1';
import contentA from './content-a.mjs';
import contentB from './content-b.mjs';
import {tr,local,getLang,hrefFor,safeUrl,calculateCosts,validCost,walk,findById,search} from './journey-core.mjs';
// Keep the existing DOM implementation as a progressive fallback if the
// shared React runtime cannot be loaded. The catalog and APIs are untouched.
let journeyReact=null,studyReact=null;
try{
 const [{React,createRoot,flushSync},{createJourneyReact}]=await Promise.all([
  import('../assets/react-runtime.mjs?v=20261225-3'),import('./react-journey.mjs?v=20261227-quotes1')
 ]);
 if(document.createElement('div').nodeType===1){
  journeyReact=createJourneyReact(React,createRoot,flushSync);
  try{const {createStudyPanels}=await import('./react-study-panels.mjs?v=20261227-loans1');studyReact=createStudyPanels(React,createRoot,flushSync)}
  catch(error){console.info('Study panels unavailable in React; using the existing renderer.')}
 }
}catch(error){console.info('Journey React unavailable; using the existing page renderer.')}


const T={
 home:tr('All journeys','सर्व मार्ग','सभी यात्राएँ'),guide:tr('Guidance tree','मार्गदर्शिका','मार्गदर्शिका'),skip:tr('Skip to main content','मुख्य मजकुराकडे जा','मुख्य सामग्री पर जाएँ'),
 title:tr('Find your path. See the whole journey.','आपला मार्ग निवडा. संपूर्ण प्रवास समजून घ्या.','अपना रास्ता चुनें। पूरी यात्रा समझें।'),
 intro:tr('Understand qualifications, preparation, costs, financial support and what comes next. Choose a field or search for a specific pathway.','पात्रता, तयारी, खर्च, आर्थिक मदत व पुढील संधी समजून घ्या. क्षेत्र निवडा किंवा विशिष्ट मार्ग शोधा.','योग्यता, तैयारी, खर्च, आर्थिक सहायता और आगे के अवसर समझें। क्षेत्र चुनें या कोई रास्ता खोजें।'),
 browse:tr('Explore pathways','मार्ग पहा','रास्ते देखें'),open:tr('Open journey','प्रवास उघडा','यात्रा खोलें'),search:tr('Search for a course, career, exam or skill','अभ्यासक्रम, करिअर, परीक्षा किंवा कौशल्य शोधा','पाठ्यक्रम, करियर, परीक्षा या कौशल खोजें'),noResults:tr('No matching pathway. Try a shorter word or browse the categories below.','जुळणारा मार्ग मिळाला नाही. छोटा शब्द वापरा किंवा खालील विभाग पहा.','कोई मिला हुआ रास्ता नहीं। छोटा शब्द आज़माएँ या नीचे श्रेणियाँ देखें।'),
 missing:tr('This journey could not be found. Choose another pathway below.','हा मार्ग सापडला नाही. खाली दुसरा मार्ग निवडा.','यह यात्रा नहीं मिली। नीचे दूसरा रास्ता चुनें।'),
 journey:tr('Your journey, step by step','आपला टप्प्याटप्प्याने प्रवास','आपकी चरण-दर-चरण यात्रा'),expand:tr('Open all phases','सर्व टप्पे उघडा','सभी चरण खोलें'),collapse:tr('Collapse phases','टप्पे बंद करा','चरण बंद करें'),related:tr('Compare related pathways','संबंधित मार्गांची तुलना','संबंधित रास्तों की तुलना'),alternatives:tr('Alternative routes','पर्यायी मार्ग','वैकल्पिक रास्ते'),
 costs:tr('Total study expenses','शिक्षणाचा एकूण खर्च','पढ़ाई का पूरा खर्च'),calculator:tr('Build your own full-course budget','आपले संपूर्ण अभ्यासक्रम बजेट तयार करा','अपना पूरे पाठ्यक्रम का बजट बनाएँ'),costIntro:tr('Enter full-course amounts in rupees, not monthly figures. This calculator stays on your device; nothing is submitted.','रुपयांत संपूर्ण अभ्यासक्रमाची रक्कम भरा, मासिक रक्कम नव्हे. ही गणना आपल्या उपकरणावरच होते; काहीही पाठवले जात नाही.','रुपयों में पूरे पाठ्यक्रम की राशि भरें, मासिक रकम नहीं। यह गणना आपके उपकरण पर है; कुछ भी भेजा नहीं जाता।'),
 oneTime:tr('One-time device, application and other costs','एकदाचा उपकरण, अर्ज व इतर खर्च','एक बार के उपकरण, आवेदन और अन्य खर्च'),reserve:tr('Contingency and refundable deposit (cash needed)','आकस्मिक तरतूद व परत मिळणारी ठेव (लागणारी रोख रक्कम)','आकस्मिक राशि और वापसी योग्य जमा (आवश्यक नकद)'),total:tr('Total expenses / cash needed','एकूण खर्च / लागणारी रक्कम','कुल खर्च / आवश्यक नकद'),scholarships:tr('Scholarships and fee support','शिष्यवृत्ती व शुल्क मदत','छात्रवृत्ति और शुल्क सहायता'),grant:tr('Confirmed grants or scholarships','खात्री झालेली अनुदाने व शिष्यवृत्ती','पुष्ट अनुदान और छात्रवृत्तियाँ'),family:tr('Available family contribution','कुटुंबाकडून उपलब्ध रक्कम','परिवार से उपलब्ध योगदान'),shortfall:tr('Remaining funding need','उर्वरित आर्थिक गरज','शेष वित्तीय आवश्यकता'),costNote:tr('Planning estimates are not college fee quotes or proof of loan eligibility. Check every cost with the institution; do not assume an annual scholarship will renew.','हे नियोजन खर्च अंदाज आहेत, कॉलेजची शुल्कपत्रके किंवा कर्ज पात्रता नाही. प्रत्येक खर्च संस्थेकडून तपासा; शिष्यवृत्ती नूतनीकरण गृहीत धरू नका.','ये योजना अनुमान हैं, कॉलेज शुल्क पत्र या ऋण पात्रता नहीं। हर खर्च संस्थान से जाँचें; छात्रवृत्ति का नवीनीकरण न मानें।'),
 scenario:tr('Compare living arrangements — estimated full-course cash including deposit','राहण्याच्या पर्यायांची तुलना — ठेवीसह संपूर्ण अभ्यासक्रमासाठी लागणारी अंदाजित रक्कम','रहने के विकल्पों की तुलना — जमा सहित पूरे पाठ्यक्रम के लिए अनुमानित नकद'),firstYear:tr('First-year recurring cost breakdown','पहिल्या वर्षातील वार्षिक खर्चाचे विभाजन','पहले वर्ष के नियमित खर्च का विवरण'),year:tr('years','वर्षे','वर्ष'),fee:tr('Annual tuition assumption','वार्षिक शुल्क गृहीतक','वार्षिक शुल्क मान्यता'),months:tr('living months per year','दरवर्षी राहण्याचे महिने','प्रति वर्ष रहने के महीने'),inflation:tr('annual inflation allowance','दरवर्षी महागाईचा अंदाज','वार्षिक महँगाई अनुमान'),buffer:tr('reserve','तरतूद','आरक्षित राशि'),deposit:tr('Refundable deposit (additional cash)','परत मिळणारी ठेव (अतिरिक्त रक्कम)','वापसी योग्य जमा (अतिरिक्त नकद)'),feeLink:tr('Open detailed education cost calculator','सविस्तर शिक्षण खर्च गणक उघडा','विस्तृत शिक्षा खर्च कैलकुलेटर खोलें'),quoteOnly:tr('A reliable programme-specific fee is not established here. Enter your verified institution quote and living expenses; do not use generic college tuition as this course’s fees.','या अभ्यासक्रमाचे विश्वसनीय शुल्क येथे उपलब्ध नाही. संस्थेचे खात्री केलेले शुल्क व राहण्याचा खर्च भरा; सामान्य कॉलेज शुल्क या अभ्यासक्रमाचे शुल्क समजू नका.','इस पाठ्यक्रम का विश्वसनीय शुल्क यहाँ स्थापित नहीं है। संस्थान का सत्यापित शुल्क और रहने का खर्च भरें; सामान्य कॉलेज शुल्क को इसकी फीस न मानें।'),
 funding:tr('Funding and education loan comparison','आर्थिक मदत व शिक्षण कर्जांची तुलना','वित्तीय सहायता और शिक्षा ऋण तुलना'),schemes:tr('Public financing schemes','सरकारी आर्थिक मदत योजना','सरकारी वित्तीय सहायता योजनाएँ'),lenders:tr('Bank and lender routes','बँक व कर्जदात्यांचे पर्याय','बैंक और ऋणदाता विकल्प'),regional:tr('Nearby colleges and admission evidence','जवळील महाविद्यालये व प्रवेश संदर्भ','नज़दीकी कॉलेज और प्रवेश प्रमाण'),
 regionalNote:tr('Historical affiliation and course evidence, not current seat availability. Ask the institution for current intake, fees and travel options.','मागील संलग्नता व अभ्यासक्रम संदर्भ; सध्याच्या जागांची माहिती नाही. चालू प्रवेश, शुल्क व प्रवास पर्याय संस्थेत विचारा.','पुराने संबद्धता और पाठ्यक्रम प्रमाण, वर्तमान सीट उपलब्धता नहीं। वर्तमान प्रवेश, शुल्क और यात्रा विकल्प संस्थान से पूछें।'),
 current:tr('Current opportunities and notices','चालू संधी व सूचना','वर्तमान अवसर और सूचनाएँ'),noCurrent:tr('No current dated notice verified in the published cache for this pathway. Use the official links to check new notifications and deadlines.','या मार्गासाठी प्रकाशित नोंदीत सध्या पडताळलेली दिनांकित सूचना नाही. नवीन सूचना व अंतिम तारखा अधिकृत दुव्यांवर तपासा.','इस रास्ते के प्रकाशित रिकॉर्ड में कोई वर्तमान दिनांकित सूचना सत्यापित नहीं है। नई सूचनाएँ और अंतिम तारीखें आधिकारिक लिंक पर जाँचें।'),
 officials:tr('Official contact and source directory','अधिकृत संपर्क व संदर्भ','आधिकारिक संपर्क और स्रोत'),officialNote:tr('Use the official institution’s contact page for current phone numbers, notices and eligibility. Never pay an intermediary simply for promising admission or employment.','चालू फोन क्रमांक, सूचना व पात्रतेसाठी संस्थेचे अधिकृत संपर्क पान वापरा. प्रवेश किंवा नोकरीचे आश्वासन देणाऱ्या मध्यस्थाला पैसे देऊ नका.','वर्तमान फ़ोन नंबर, सूचनाएँ और पात्रता के लिए आधिकारिक संपर्क पेज उपयोग करें। प्रवेश या रोज़गार का वादा करने वाले दलाल को भुगतान न करें।'),
 help:tr('Need personal guidance?','वैयक्तिक मार्गदर्शन हवे आहे?','व्यक्तिगत मार्गदर्शन चाहिए?'),helpText:tr('Share only a general question. Students under 18 should involve a parent, guardian or teacher. Never share ID documents, bank details or passwords with GyanSetu.','फक्त सामान्य प्रश्न विचारा. १८ वर्षांखालील विद्यार्थ्यांनी पालक किंवा शिक्षकांबरोबर संपर्क साधावा. ज्ञानसेतूला ओळखपत्र, बँक तपशील किंवा पासवर्ड देऊ नका.','केवल सामान्य प्रश्न साझा करें। 18 वर्ष से कम आयु के विद्यार्थी अभिभावक या शिक्षक की सहायता लें। ज्ञानसेतु को पहचान-पत्र, बैंक विवरण या पासवर्ड न दें।'),
 whatsapp:tr('Ask on WhatsApp','WhatsApp वर विचारा','WhatsApp पर पूछें'),form:tr('Private support form','खाजगी मदत फॉर्म','निजी सहायता फ़ॉर्म'),foot:tr('GyanSetu is a free community initiative. Information and estimates are not guarantees of admission, funding, employment or earnings.','ज्ञानसेतू हा मोफत सामाजिक उपक्रम आहे. ही माहिती आणि अंदाज प्रवेश, निधी, नोकरी किंवा उत्पन्नाची हमी नाहीत.','ज्ञानसेतु एक निःशुल्क सामुदायिक पहल है। जानकारी और अनुमान प्रवेश, वित्त, रोज़गार या आय की गारंटी नहीं हैं।'),
 choose:tr('Choose one or two routes','एक किंवा दोन मार्ग निवडा','एक या दो रास्ते चुनें'),chooseBody:tr('Compare the entry requirements and the actual day-to-day work. Talk to a teacher or someone practising in the field before committing.','प्रवेश अटी आणि प्रत्यक्ष कामाची तुलना करा. निवडीपूर्वी शिक्षक किंवा या क्षेत्रातील व्यक्तीशी बोला.','प्रवेश शर्तों और असली दैनिक काम की तुलना करें। फैसला करने से पहले शिक्षक या क्षेत्र में काम करने वाले से बात करें।'),
 plan:tr('Plan preparation and expenses','तयारी व खर्चाचे नियोजन','तैयारी और खर्च की योजना'),planBody:tr('Check each pathway’s official requirements, preparation schedule, course or training fees, travel, and available funding. Keep a lower-cost alternative.','प्रत्येक मार्गाची अधिकृत पात्रता, तयारीचे वेळापत्रक, शुल्क, प्रवास व आर्थिक मदत तपासा. कमी खर्चाचा पर्याय ठेवा.','प्रत्येक रास्ते की आधिकारिक योग्यता, तैयारी समय, फीस, यात्रा और आर्थिक सहायता जाँचें। कम खर्च वाला विकल्प रखें।'),
 begin:tr('Apply, learn and review progress','अर्ज करा, शिका व प्रगती तपासा','आवेदन, सीखना और प्रगति की समीक्षा'),beginBody:tr('Use official application routes, save receipts privately, and review your plan with your family after each stage. Do not rely on admission or placement promises.','अधिकृत अर्ज मार्ग वापरा, पावत्या खाजगी ठेवा आणि प्रत्येक टप्प्यानंतर कुटुंबासह नियोजन तपासा. प्रवेश किंवा नोकरीच्या आश्वासनांवर अवलंबून राहू नका.','आधिकारिक आवेदन मार्ग उपयोग करें, रसीदें निजी रखें और हर चरण के बाद परिवार के साथ योजना देखें। प्रवेश या नौकरी के वादों पर भरोसा न करें।'),
 before:tr('Before starting','सुरुवातीपूर्वी','शुरू करने से पहले'),first:tr('First action','पहिले पाऊल','पहला कदम'),preparation:tr('Preparation and eligibility','तयारी व पात्रता','तैयारी और पात्रता'),process:tr('Application and practical route','अर्ज व प्रत्यक्ष प्रक्रिया','आवेदन और व्यवहारिक मार्ग'),docs:tr('Documents and checklist','कागदपत्रे व तपासणी यादी','दस्तावेज़ और जाँच सूची'),sourceFocus:tr('What to confirm from official sources','अधिकृत संदर्भातून काय तपासावे','आधिकारिक स्रोत से क्या जाँचें'),
 browseIntro:tr('Explore the choices in this field. Each pathway has its own complete journey, official sources and relevant support.','या क्षेत्रातील मार्ग पहा. प्रत्येक मार्गात स्वतंत्र प्रवास, अधिकृत संदर्भ व संबंधित मदत आहे.','इस क्षेत्र के रास्ते देखें। हर रास्ते में अपनी संपूर्ण यात्रा, आधिकारिक स्रोत और संबंधित सहायता है।'),
 published:tr('Published terms / source period','प्रकाशित अटी / संदर्भ कालावधी','प्रकाशित शर्तें / स्रोत अवधि'),more:tr('More options','अधिक पर्याय','अधिक विकल्प'),region:tr('Area','परिसर','क्षेत्र'),noMatch:tr('No matching record in this published directory.','या प्रकाशित नोंदीत जुळणारी माहिती नाही.','इस प्रकाशित सूची में मिला हुआ रिकॉर्ड नहीं।')
};
const params=new URLSearchParams(location.search);
let stored;
try{stored=localStorage.getItem('gsJourneyLanguage')}catch{}
let lang=getLang(params.get('lang'),stored);
const extra=[...contentA,...contentB],content=new Map([...Object.entries(CATALOG_FALLBACK),...extra.map(r=>[r.id,r])]);
const profiles=new Map(PROFILES.map(r=>[r.id,r]));
const tree=buildTree(GROUPS,PROFILES);
function groupFor(r){const g=String(r.group||'careers').replace(/^group-/,'');return tree.find(n=>n.id==='group-'+g)||tree.find(n=>n.id==='group-careers')}
for(const r of extra){
 if(!r.id||profiles.has(r.id)||findById(tree,r.id))continue;
 const p=r.parent?findById(tree,r.parent):null;
 const target=p?.node?.children?p.node:p?.parents?.at(-1)||groupFor(r);
 profiles.set(r.id,{id:r.id,group:target?.id?.split('-')[1]||'careers',label:r.title,overview:r.overview,sources:[],aliases:[]});
 target.children.push({id:'profile-'+r.id,profileId:r.id,kind:'leaf',label:r.title});
}
const app=document.getElementById('app');
const t=k=>local(T[k],lang);
const L=v=>local(v,lang);
const h=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e};
const money=v=>new Intl.NumberFormat(lang==='mr'?'mr-IN':lang==='hi'?'hi-IN':'en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v);
function a(text,href,cls){const e=h('a',text,cls);e.href=href;return e}
function ext(text,url){const safe=safeUrl(url);if(!safe)return null;const e=a(text,safe);if(safe.startsWith('https:')){e.target='_blank';e.rel='noopener noreferrer'}return e}
function add(parent,...nodes){for(const n of nodes)if(n)parent.append(n);return parent}
function section(id,key){const box=h('section',null,'section');box.id=id;const title=h('h2',t(key),'section-title');title.id=id+'-title';box.setAttribute('aria-labelledby',title.id);box.append(title);return box}
function rec(title){const d=h('details',null,'record'),body=h('div',null,'record-body');add(d,h('summary',title),body);return {d,body}}
function routeLink(n,cls){return a(L(n.label),hrefFor(n.profileId||n.id,lang),cls)}
function memberIds(n){const result=[];walk([n],x=>{if(x.profileId)result.push(x.profileId)});return result}
function displaySources(body,src){const list=h('ul',null,'source-list');for(const s of src){const url=s?.url,label=L(s?.label)||L(s?.name)||url,link=ext(label,url);if(!link)continue;const li=h('li');li.append(link);const period=[s.cycle,s.checked||s.reviewed].filter(Boolean).join(' · ');if(period)li.append(h('small',period,'reference'));list.append(li)}if(list.children.length)body.append(list)}
function labeled(body,key,value){const v=L(value);if(v)add(body,h('h3',L(SUPPORT_UI[key]||T[key]||key)),h('p',v))}
function sourceOf(r){return r?.source?[r.source]:[]}

const groupNames=new Set(['streams','careers','exams','study','farm','business','work','digital','community']);
function journeyGroup(n,profile,parents=[]){const g=profile?.group||parents[0]?.id?.replace(/^group-/,'')||n.id.replace(/^group-/,'');return groupNames.has(g)?g:'careers'}
function journeyPhoto(group,profileId=null,title=''){
 const fig=h('figure',null,'journey-photo'),pic=h('div',null,'journey-photo-image');
 pic.dataset.photo=group;pic.setAttribute('role','img');
 const fallbackLabel=L(tr('Illustrative scene of education, work or community life in rural India','ग्रामीण भारतातील शिक्षण, काम किंवा समाजजीवनाचे प्रातिनिधिक दृश्य','ग्रामीण भारत में शिक्षा, काम या सामुदायिक जीवन का उदाहरणात्मक दृश्य'));
 const fallbackCaption=L(tr('Illustrative image','प्रातिनिधिक चित्र','उदाहरणात्मक चित्र'));
 const caption=h('figcaption',fallbackCaption);
 pic.setAttribute('aria-label',fallbackLabel);
 const src=pathwayPhoto(profileId);
 if(src){
  pic.dataset.pathPhoto=profileId;
  const img=h('img',null,'journey-path-photo');
  const generatedLabel=L(tr('AI-generated illustrative image','AI निर्मित प्रातिनिधिक चित्र','AI-निर्मित उदाहरणात्मक चित्र'));
  img.alt='';img.decoding='async';
  img.addEventListener('error',()=>{img.remove();delete pic.dataset.pathPhoto;pic.setAttribute('aria-label',fallbackLabel);caption.textContent=fallbackCaption});
  pic.setAttribute('aria-label',title+' — '+generatedLabel);caption.textContent=generatedLabel;
  pic.append(img);img.src=src;
 }
 add(fig,pic,caption);return fig
}
function branchCards(container,children){
 const grid=h('div',null,'group-grid');
 if(journeyReact){
  const link=n=>({href:hrefFor(n.profileId||n.id,lang),label:L(n.label)});
  const model={open:t('open'),photoLabel:L(tr('Illustrative scene of education, work or community life in rural India','ग्रामीण भारतातील शिक्षण, काम किंवा समाजजीवनाचे प्रातिनिधिक दृश्य','ग्रामीण भारत में शिक्षा, काम या सामुदायिक जीवन का उदाहरणात्मक दृश्य')),photoCaption:L(tr('Illustrative image','प्रातिनिधिक चित्र','उदाहरणात्मक चित्र')),cards:children.map(n=>{
   const profile=profiles.get(n.profileId),record=content.get(n.profileId),group=journeyGroup(n,profile);
   return {...link(n),group,photo:groupNames.has(n.id.replace(/^group-/,''))&&n.id.startsWith('group-'),children:n.children?n.children.map(link):null,description:L(record?.overview||profile?.overview)};
  })};
  try{journeyReact.mountBranches(grid,model);container.append(grid);return}catch(error){console.info('Journey cards unavailable in React; using the existing renderer.')}
 }
 for(const n of children){
  const card=h('article',null,'group-card');
  const g=journeyGroup(n,profiles.get(n.profileId));card.dataset.journeyGroup=g;if(groupNames.has(n.id.replace(/^group-/,''))&&n.id.startsWith('group-'))card.append(journeyPhoto(g));
  add(card,add(h(children.length>1?'h2':'h3'),routeLink(n)));
  if(n.children){const ul=h('ul');for(const c of n.children)add(ul,add(h('li'),routeLink(c)));card.append(ul)}
  else {const p=profiles.get(n.profileId),r=content.get(n.profileId);const desc=L(r?.overview||p?.overview);if(desc)add(card,h('p',desc,'muted'))}
  card.append(a(t('open'),hrefFor(n.profileId||n.id,lang),'action alt'));grid.append(card);
 }
 container.append(grid)
}

function searchBox(parent){
 if(journeyReact){
  const host=h('div');host.style.display='contents';
  const model={label:t('search'),noResults:t('noResults'),search:query=>search(tree,query,lang,profiles).map(({node})=>({label:L(node.label),href:hrefFor(node.profileId||node.id,lang)}))};
  try{journeyReact.mountSearch(host,model);parent.append(host);return}catch(error){console.info('Journey search unavailable in React; using the existing renderer.')}
 }
 const wrap=h('div',null,'search-wrap'),input=h('input'),label=h('label',t('search'));input.id='journey-search';input.type='search';input.maxLength=120;input.autocomplete='off';label.htmlFor=input.id;
 const results=h('div',null,'search-results');results.setAttribute('aria-live','polite');
 input.addEventListener('input',()=>{results.replaceChildren();if(!input.value.trim())return;const matches=search(tree,input.value,lang,profiles);if(!matches.length){results.append(h('p',t('noResults')));return}const ul=h('ul');matches.forEach(({node})=>add(ul,add(h('li'),routeLink(node))));results.append(ul)});
 add(wrap,label,input);add(parent,wrap,results)
}

function phaseView(phases,profileId,pathId){
 const checklist=PHASE_ACTIONS[profileId];
 return {pathId,lang,tree,title:t('journey'),expand:t('expand'),collapse:t('collapse'),notice:checklist?L(PA.notice):null,
  labels:Object.fromEntries(['when','tasks','done','sources','next'].map(key=>[key,L(PA[key])])),
  phases:phases.map((p,i)=>{
   const baseline=checklist?.[i],step=baseline?addCareerEvidenceToPhase(profileId,i,baseline):null;if(!step)return {title:L(p.title),body:L(p.body)};
   const links=step.links.flatMap(s=>{const url=safeUrl(s?.url);return url?[{url,label:L(s?.label)||L(s?.name)||s.url,external:url.startsWith('https:'),period:[s.cycle,s.checked||s.reviewed].filter(Boolean).join(' · ')}]:[]});
   const routes=step.routes.flatMap(id=>{const target=findById(tree,id);return target?[{url:hrefFor(target.node.profileId||target.node.id,lang),label:L(target.node.label)}]:[]});
   return {title:L(p.title),step:{when:L(step.when),tasks:step.steps.map(L),done:L(step.done),hasLinks:step.links.length>0,links,routes}};
  })};
}
function phaseList(phases,profileId){
 const box=section('phases','journey'),actions=h('div',null,'phase-actions'),list=h('ol',null,'journey-list'),open=h('button',t('expand'),'secondary'),close=h('button',t('collapse'),'secondary');
 open.type=close.type='button';actions.append(open,close);box.append(actions);
 const checklist=PHASE_ACTIONS[profileId];
 if(checklist)box.append(h('p',L(PA.notice),'muted'));
 box.append(list);
 phases.forEach((p,i)=>{
  const li=h('li',null,'phase'),num=h('span',String(i+1),'phase-num'),details=h('details'),body=h('div',null,'phase-body');num.setAttribute('aria-hidden','true');details.open=i===0;
  const baseline=checklist?.[i],step=baseline?addCareerEvidenceToPhase(profileId,i,baseline):null;
  if(step){
   const block=h('div',null,'phase-checklist');
   add(block,h('p',L(PA.when)+': '+L(step.when),'phase-when'),h('h3',L(PA.tasks)));
   const tasks=h('ol',null,'phase-task-list');for(const task of step.steps)tasks.append(h('li',L(task)));block.append(tasks);
   const done=h('div',null,'phase-done');add(done,h('h3',L(PA.done)),h('p',L(step.done)));block.append(done);
   if(step.links.length){block.append(h('h3',L(PA.sources)));displaySources(block,step.links);}
   if(step.routes.length){const routes=h('ul',null,'source-list');for(const id of step.routes){const target=findById(tree,id);if(target)routes.append(add(h('li'),routeLink(target.node)));}if(routes.children.length)add(block,h('h3',L(PA.next)),routes);}
   body.append(block);
  }else add(body,h('p',L(p.body)));
  add(details,h('summary',L(p.title)),body);add(li,num,details);list.append(li);
 });
 open.addEventListener('click',()=>list.querySelectorAll('details').forEach(d=>d.open=true));close.addEventListener('click',()=>list.querySelectorAll('details').forEach(d=>d.open=false));
 return box;
}
function defaultPhases(p){
 const mapped=(key)=>Object.fromEntries(['en','mr','hi'].map(l=>[l,roadmapFor(p,l)[key]]));
 return [{title:T.before,body:p.overview},{title:T.first,body:p.action},{title:T.preparation,body:mapped('prepare')},{title:T.process,body:mapped('process')},{title:T.docs,body:mapped('docs')},{title:T.sourceFocus,body:mapped('sourceFocus')}].filter(x=>L(x.body));
}
function sectionLinks(parent,items){const nav=h('nav',null,'section-nav');nav.setAttribute('aria-label',t('browse'));for(const [id,key] of items)nav.append(a(t(key),'#'+id));parent.append(nav)}
function currentSection(ids,src){
 const box=section('current','current'),notices=[...new Map(ids.flatMap(id=>freshNotices(id)).map(n=>[n.id,n])).values()];
 box.append(a(L(tr('See the published national opportunity calendar','प्रकाशित राष्ट्रीय संधी दिनदर्शिका पहा','प्रकाशित राष्ट्रीय अवसर कैलेंडर देखें')),'../opportunities.html?lang='+lang,'action alt'));
 if(!notices.length)box.append(h('p',t('noCurrent')));
 for(const n of notices){const {d,body}=rec(L(n.title));add(body,h('p',n.cycle),h('p',n.deadline),ext(t('officials'),n.url));box.append(d)}
 displaySources(box,src);return box
}
function officials(src){const box=section('officials','officials');add(box,h('p',t('officialNote')));displaySources(box,src);return box}
function helpCard(){const box=section('help','help');add(box,h('p',t('helpText')),add(h('div',null,'actions'),a(t('whatsapp'),'https://wa.me/12622196714','action'),a(t('form'),'https://docs.google.com/forms/d/e/1FAIpQLSe8-yzFHXEVbV2689N3s71jBNtrsKa7MRDZXjL33JkNeVCfKQ/viewform','action alt')));return box}
let nextFilterId=0;
function filter(label,opts,initial){
 const wrap=h('div'),select=h('select'),id='filter-'+(++nextFilterId),lab=h('label',L(label));select.id=id;lab.htmlFor=id;
 for(const [k,v] of Object.entries(opts)){const o=h('option',L(v));o.value=k;select.append(o)}if(initial in opts)select.value=initial;add(wrap,lab,select);return {wrap,select}
}
function scholarships(stage){
 const box=section('scholarships','scholarships'),f=filter(SUPPORT_UI.stage,STAGES,stage),typ=filter(SUPPORT_UI.type,TYPES,'all'),results=h('div',null,'cards-small');
 add(box,h('p',L(SUPPORT_UI.intro)),h('p',L(SUPPORT_UI.dbt),'smallprint'),add(h('div',null,'filter-row'),f.wrap,typ.wrap),results);
 function render(){results.replaceChildren();const items=findScholarships({stage:f.select.value,type:typ.select.value});if(!items.length)results.append(h('p',t('noMatch')));for(const s of items){const {d,body}=rec(L(s.title));labeled(body,'benefit',s.benefit);labeled(body,'conditions',s.check);labeled(body,'documents',s.docs);labeled(body,'renew',s.renew);add(body,h('p',L(SUPPORT_UI.deadline),'smallprint'));displaySources(body,[s.source,PORTALS[s.portal]].filter(Boolean));results.append(d)}}f.select.addEventListener('change',render);typ.select.addEventListener('change',render);render();return box
}
function funding(dest){
 const box=section('funding','funding'),where=filter(SUPPORT_UI.where,DESTINATIONS,dest),security=filter(SUPPORT_UI.security,SECURITY,'all'),results=h('div',null,'cards-small');
 add(box,h('p',L(SUPPORT_UI.fundIntro)),h('h3',t('schemes')));
 for(const g of GOV_FUNDING){const {d,body}=rec(L(g.title));add(body,h('p',L(g.detail)),h('p',L(g.action)));displaySources(body,sourceOf(g));box.append(d)}
 add(box,h('h3',t('lenders')),add(h('div',null,'filter-row'),where.wrap,security.wrap),results);
 function render(){results.replaceChildren();const items=findLoans({where:where.select.value,security:security.select.value});if(!items.length)results.append(h('p',t('noMatch')));for(const l of items){const {d,body}=rec(l.name);add(body,h('p',L(l.summary)),h('p',L(l.condition)),h('p',L(l.check),'notice'));displaySources(body,sourceOf(l));results.append(d)}}where.select.addEventListener('change',render);security.select.addEventListener('change',render);render();
 const {d,body}=rec(L(WMS.title));add(body,h('p',L(WMS.detail)),h('p',L(WMS.action)));displaySources(body,[WMS.contact,WMS.intake]);box.append(d);return box
}
function institutionDirectory(){
 const box=h('section',null,'section');box.id='institution-directory';
 const title=tr('Find and verify schools and colleges','शाळा व महाविद्यालये शोधा आणि पडताळा','स्कूल और कॉलेज खोजें तथा सत्यापित करें');
 const f=filter(tr('Select state','राज्य निवडा','राज्य चुनें'),SOURCE_REGIONS,'all'),results=h('div',null,'cards-small');
 add(box,h('h2',L(title),'section-title'),h('p',L(tr('Search the official nationwide directories first, then confirm programme approval, admissions and fees. These are live official portals, not a copied complete local database.','प्रथम अधिकृत देशव्यापी निर्देशिका शोधा, नंतर अभ्यासक्रम मान्यता, प्रवेश व शुल्क पडताळा. हे अधिकृत पोर्टल आहेत, संपूर्ण स्थानिक डेटाबेस नाही.','पहले आधिकारिक देशव्यापी निर्देशिकाएँ खोजें, फिर पाठ्यक्रम मंजूरी, प्रवेश और फीस जाँचें। ये आधिकारिक पोर्टल हैं, पूरी स्थानीय डेटाबेस प्रति नहीं।'))),f.wrap,results);
 box.append(a(L(tr('Search national school and college records','देशभरातील शाळा आणि महाविद्यालये शोधा','देशभर के स्कूल और कॉलेज खोजें')),'../institutions/directory.html?lang='+lang,'action alt'));
 function draw(){results.replaceChildren();for(const s of directorySources(f.select.value)){const card=h('div',null,'notice');add(card,h('strong',s.name),h('p',L(s.purpose)),ext(L(tr('Open official portal','अधिकृत पोर्टल उघडा','आधिकारिक पोर्टल खोलें')),s.url));results.append(card)}}
 const shortlist=h('div',null,'cards-small'),query=h('input'),caption=h('label',L(tr('Search selected institutions by name or city (English names)','निवडक संस्थांचे नाव किंवा शहर शोधा (इंग्रजी नाव)','चुने संस्थान का नाम या शहर खोजें (अंग्रेज़ी नाम)')));query.type='search';query.id='institution-query';caption.htmlFor=query.id;
 add(box,h('h3',L(tr('Selected regional and metro institutions','निवडक प्रादेशिक व महानगरी संस्था','चुने क्षेत्रीय व महानगरी संस्थान'))),h('p',L(tr('Published directory and 2025 ranking references, not current course/fee guarantees. Use the complete official directory above for other institutions.','प्रकाशित निर्देशिका आणि २०२५ क्रमवारी संदर्भ; चालू अभ्यासक्रम/शुल्क हमी नाही. इतर संस्थांसाठी वरील पूर्ण अधिकृत निर्देशिका पहा.','प्रकाशित निर्देशिका व 2025 रैंकिंग संदर्भ; वर्तमान पाठ्यक्रम/फीस की गारंटी नहीं। अन्य संस्थानों के लिए ऊपर पूरी आधिकारिक निर्देशिका देखें।'))),caption,query,shortlist);
 function drawShortlist(){shortlist.replaceChildren();const items=searchShortlist(f.select.value,query.value);for(const s of items){const {d,body}=rec(s.name+' · '+s.city);add(body,h('p',s.year,'smallprint'),ext(L(tr('Verify source listing','यादी पडताळा','सूची सत्यापित करें')),s.source));shortlist.append(d)}if(!items.length)shortlist.append(h('p',t('noMatch')))}
 f.select.addEventListener('change',()=>{draw();drawShortlist()});query.addEventListener('input',drawShortlist);draw();drawShortlist();return box
}
function regional(field){
 const box=section('regional','regional'),r=filter(T.region,REGIONS,'all'),results=h('div',null,'cards-small');
 add(box,h('p',t('regionalNote')),r.wrap,results);
 function render(){results.replaceChildren();const list=findColleges({region:r.select.value,field,level:'all'});if(!list.length)results.append(h('p',t('noMatch')));for(const c of list){const {d,body}=rec(c.name+' · '+c.area);const ul=h('ul');for(const p of c.programs.filter(q=>field==='all'||q.field===field))add(ul,h('li',p.name));body.append(ul);if(c.phone)body.append(h('p',c.phone,'smallprint'));displaySources(body,[c.evidence]);results.append(d)}}r.select.addEventListener('change',render);render();return box
}
function costTable(box,record,b){
 if(b?.quoteOnly){box.append(h('p',t('quoteOnly'),'notice warning'))}
 else if(b?.scenarios?.length===3){
  const rows=b.scenarios,table=h('table'),cap=h('caption',t('firstYear'),'smallprint'),head=h('thead'),trh=h('tr');add(trh,h('th',t('costs')));BUDGET_LABELS.forEach(v=>add(trh,h('th',L(v),'numeric')));head.append(trh);add(table,cap,head);const tbody=h('tbody');
  const row=(title,vals)=>{const tr=h('tr');const th=h('th',title);th.scope='row';tr.append(th);vals.forEach(v=>tr.append(h('td',money(v),'numeric')));tbody.append(tr)};
  for(const [k,label] of COST_ROWS)row(L(label),rows.map(s=>s.rows[k]));
  row(t('oneTime'),rows.map(s=>s.once));row(t('buffer'),rows.map(s=>s.first.reserve));row(t('deposit'),rows.map(s=>s.deposit));row(t('scenario'),rows.map(s=>s.courseCash));table.append(tbody);
  add(box,h('p',[b.yearCount+' '+t('year'),t('fee')+': '+money(b.fee),b.months+' '+t('months'),b.inflation+'% '+t('inflation'),b.buffer+'% '+t('buffer')].join(' · '),'notice'),add(h('div',null,'table-scroll'),table),h('p',t('costNote'),'smallprint'));
 }else if(validCost(record?.cost)){
  const c=record.cost;const row=h('tr');const table=add(h('table'),add(h('thead'),add(h('tr'),...BUDGET_LABELS.map(v=>h('th',L(v))))),add(h('tbody'),add(row,...[c.low,c.mid,c.high].map(v=>h('td',money(v))))));
  add(box,h('p',L(c.unit)),add(h('div',null,'table-scroll'),table),h('p',L(c.note),'notice warning'),h('p',t('costNote'),'smallprint'));
 }else box.append(h('p',t('quoteOnly'),'notice warning'));
}
function costSection(rec,b){
 const box=section('costs','costs');costTable(box,rec,b);
 add(box,a(t('feeLink'),'../fees.html?lang='+lang,'action alt'),h('h3',t('calculator')),h('p',t('costIntro'),'smallprint'));
 const form=h('div',null,'cost-form'),fields=[],inputs=new Map();
 const field=(key,label)=>{const row=h('div',null,'cost-row'),inp=h('input'),lab=h('label',L(label));inp.id='cost-'+key;lab.htmlFor=inp.id;inp.type='number';inp.min='0';inp.max='1000000000';inp.step='1';inp.value='0';inputs.set(key,inp);add(row,lab,inp);form.append(row);return inp};
 for(const [k,label] of COST_ROWS)fields.push(field(k,label));fields.push(field('once',T.oneTime),field('reserve',T.reserve));const grant=field('grant',T.grant),family=field('family',T.family);
 const totals=h('div',null,'cost-totals');totals.setAttribute('aria-live','polite');const total=h('output'),short=h('output');add(totals,add(h('div'),h('span',t('total')),total),add(h('div',null,'shortfall'),h('span',t('shortfall')),short));
 const calc=()=>{const r=calculateCosts(fields.map(x=>x.value),grant.value,family.value);total.textContent=money(r.total);short.textContent=money(r.shortfall)};
 form.addEventListener('input',calc);calc();
 if(b?.scenarios){const f=filter(tr('Load an estimated scenario','अंदाजाचा पर्याय निवडा','अनुमान का विकल्प चुनें'),Object.fromEntries([['blank',tr('Enter my own costs','स्वतःचा खर्च भरा','अपना खर्च भरें')],...BUDGET_LABELS.map((v,i)=>[String(i),v])]),'blank');box.append(f.wrap);f.select.addEventListener('change',()=>{const index=Number(f.select.value);if(f.select.value==='blank'){fields.forEach(i=>i.value=0);calc();return}const s=b.scenarios[index];const factor=s.years.reduce((n,y)=>n+(1+b.inflation/100)**(y.year-1),0);for(const [k] of COST_ROWS)inputs.get(k).value=Math.round(s.rows[k]*factor);inputs.get('once').value=s.once;const amounts=fields.filter(x=>x.id!=='cost-reserve').reduce((sum,x)=>sum+Number(x.value),0);inputs.get('reserve').value=Math.max(0,s.courseCash-amounts);calc()})}
 add(box,form,totals,h('p',t('costNote'),'smallprint'));return box
}

const fields={science:'science',commerce:'commerce',arts:'arts',engineer:'engineering','bsc-agri':'agriculture',college:'all',after12:'all',polytechnic:'engineering',jee:'engineering',mhtcet:'engineering'};
const degree=new Set(['doctor','engineer','bsc-agri','nurse','veterinary','law','ca','architecture-design','hotel','scientist','college','after12','jee','neet','mhtcet','cuet','iit','funding','scholarship']);
const junior=new Set(['after10','fyjc-admission','science','commerce','arts']);
const diploma=new Set(['iti','polytechnic','machinery']);
const pg=new Set(['professor','phd','net','iim']);
function stageFor(id){return junior.has(id)?'junior':diploma.has(id)?'diploma':pg.has(id)?'pg':degree.has(id)?'degree':'all'}
function sourceUnion(ids){return [...new Map(ids.flatMap(id=>{const p=profiles.get(id);return [...sourceLinks(p?.sources||[]),...(content.get(id)?.sources||[])]}).filter(s=>safeUrl(s.url)).map(s=>[s.url,s])).values()]}
// Officially published examples, not GyanSetu testimonials or promised outcomes.
const cases=[
 {groups:['farm'],title:tr('Integrated farming: Lekesh Bai','एकात्मिक शेती: लेखेश बाई','एकीकृत खेती: लेखेश बाई'),body:tr('ICAR describes a woman farmer in Chhattisgarh who diversified traditional rainfed farming with KVK support. Ask the local KVK about appropriate options for your own land.','ICAR नुसार छत्तीसगडमधील महिला शेतकऱ्याने KVK च्या मदतीने पावसावर अवलंबून असलेल्या शेतीत विविधता आणली. स्वतःच्या जमिनीसाठी स्थानिक KVK चा सल्ला घ्या.','ICAR ने छत्तीसगढ़ की एक महिला किसान द्वारा KVK की सहायता से वर्षा आधारित खेती में विविधता लाने का वर्णन किया है। अपनी भूमि के लिए स्थानीय KVK से सलाह लें।'),url:'https://www.icar.gov.in/en/women-led-integrated-farming-subsistence-thriving-agri-enterprise-chhattisgarh'},
 {groups:['work','streams'],title:tr('After class 10: Payel Roy Majumder','दहावीनंतर: पायल रॉय मजुमदार','दसवीं के बाद: पायल रॉय मजूमदार'),body:tr('The Ministry of Skill Development annual report describes how Payel completed machine-operator training under PMKVY and obtained employment. Compare recognized local training and actual placement evidence.','कौशल्य विकास मंत्रालयाच्या वार्षिक अहवालानुसार पायलने PMKVY अंतर्गत मशीन ऑपरेटर प्रशिक्षण घेऊन नोकरी मिळवली. मान्य स्थानिक प्रशिक्षण व प्रत्यक्ष रोजगार माहिती तुलना करा.','कौशल विकास मंत्रालय की वार्षिक रिपोर्ट बताती है कि पायल ने PMKVY में मशीन ऑपरेटर प्रशिक्षण लेकर रोजगार पाया। मान्यता प्राप्त स्थानीय प्रशिक्षण और वास्तविक रोजगार प्रमाण की तुलना करें।'),url:'https://www.msde.gov.in/static/uploads/2024/02/8600d640ec9ca6f66daf4a8a46635f87.pdf#page=91'},
 {groups:['business'],title:tr('Food entrepreneurship in Maharashtra: Vidya Joshi','महाराष्ट्रातील अन्न उद्योजकता: विद्या जोशी','महाराष्ट्र में खाद्य उद्यमिता: विद्या जोशी'),body:tr('Startup India profiles a first-generation founder who worked with specialists to develop millet products. Start by identifying a local need, validating demand and checking food regulations.','Startup India मध्ये तज्ज्ञांच्या मदतीने भरडधान्य उत्पादने विकसित करणाऱ्या पहिल्या पिढीतील उद्योजिकेची माहिती आहे. स्थानिक गरज, मागणी आणि अन्न नियम तपासून सुरुवात करा.','Startup India एक पहली पीढ़ी की उद्यमी का परिचय देता है जिन्होंने विशेषज्ञों के साथ मिलकर मोटे अनाज के उत्पाद बनाए। स्थानीय जरूरत, मांग और खाद्य नियम जाँचकर शुरुआत करें।'),url:'https://www.startupindia.gov.in/santhali/content/sih/en/get-featured/Nutrimillets-Foods.html'}
];
function successCases(group){const list=cases.filter(c=>c.groups.includes(group));if(!list.length)return null;const box=h('section',null,'section');box.id='success';add(box,h('h2',L(tr('Real journeys from public sources','सार्वजनिक स्रोतांतील यशोगाथा','सार्वजनिक स्रोतों की वास्तविक यात्राएँ')),'section-title'));for(const c of list)add(box,h('h3',L(c.title)),h('p',L(c.body)),ext(L(tr('Read the official account','अधिकृत कथा वाचा','आधिकारिक विवरण पढ़ें')),c.url));add(box,h('p',L(tr('These are individual published experiences, not guarantees of similar outcomes.','हे प्रकाशित वैयक्तिक अनुभव आहेत; समान परिणामांची हमी नाही.','ये प्रकाशित व्यक्तिगत अनुभव हैं, समान परिणामों की गारंटी नहीं।')),'smallprint'));return box}
// Evidence entries are published examples, not GyanSetu client stories.
const evidenceTitle=tr('Evidence, costs and career opportunities','पुरावे, खर्च व करिअर संधी','प्रमाण, खर्च और करियर के अवसर');
const evidenceLabels={
 case:tr('Documented success stories','प्रकाशित यशोगाथा','प्रकाशित सफलता की कहानियाँ'),
 scheme:tr('Schemes and opportunities to check','तपासण्यासारख्या योजना व संधी','जाँचने योग्य योजनाएँ और अवसर'),
 cost:tr('Published fee and cost references','प्रकाशित शुल्क व खर्च संदर्भ','प्रकाशित शुल्क व खर्च संदर्भ'),
 outcome:tr('Career outcomes and pathways','करिअर संधी व पुढील मार्ग','करियर के परिणाम और आगे के रास्ते')
};
const evidenceMissing=tr('No route-specific verified reference is published here yet. Use the official directory below.','या मार्गासाठी स्वतंत्र पडताळलेला संदर्भ अद्याप येथे प्रकाशित नाही. खालील अधिकृत दुवे वापरा.','इस मार्ग के लिए अलग सत्यापित संदर्भ अभी यहाँ प्रकाशित नहीं है। नीचे आधिकारिक लिंक देखें।');
const generalEvidenceNote=tr('Published examples describe individual experiences or programme outcomes, not guaranteed results. Check official dates, eligibility and current fees before committing.','प्रकाशित उदाहरणे वैयक्तिक अनुभव किंवा कार्यक्रमांचे परिणाम दर्शवतात; परिणामांची हमी नाही. निर्णयापूर्वी अधिकृत तारखा, पात्रता व चालू शुल्क तपासा.','प्रकाशित उदाहरण व्यक्तिगत अनुभव या कार्यक्रम के परिणाम हैं, न कि परिणामों की गारंटी। निर्णय से पहले आधिकारिक तारीखें, पात्रता और वर्तमान शुल्क जाँचें।');
function preparationSection(id,group){
 const b=preparationBudget(id,group),P=PREPARATION_TEXT,box=h('section',null,'section');box.id='preparation-budget';
 add(box,h('h2',L(P.title),'section-title'),h('p',L(b.span),'notice'));
 const table=h('table'),thead=h('thead'),hr=h('tr');add(hr,h('th',L(tr('Expense','खर्च','खर्च'))),...P.columns.map(c=>h('th',L(c),'numeric')));for(const th of hr.children)th.scope='col';thead.append(hr);table.append(thead);
 const tb=h('tbody');
 for(const [label,values] of [...b.items,[P.reserve,b.reserve],[P.total,b.total]]){const row=h('tr'),th=h('th',L(label));th.scope='row';row.append(th);values.forEach(v=>row.append(h('td',money(v),'numeric')));tb.append(row)}
 table.append(tb);const scroll=add(h('div',null,'table-scroll'),table);scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',L(P.title));add(box,scroll,h('p',L(P.note),'smallprint'));return box;
}
function routeEvidence(id,profile,record){
 const records=[...(EDUCATION_EVIDENCE[id]||[]),...(LIVELIHOOD_EVIDENCE[id]||[]),...(LIVELIHOOD_GAP[id]||[]),...(EDUCATION_GAP[id]||[]),...(CAREER_EVIDENCE_2026[id]||[])];
 const box=h('section',null,'section');box.id='evidence';add(box,h('h2',L(evidenceTitle),'section-title'),h('p',L(generalEvidenceNote),'smallprint'));
 for(const kind of ['case','scheme','cost','outcome']){
  const matches=records.filter(r=>r.kind===kind&&safeUrl(r.url));
  add(box,h('h3',L(evidenceLabels[kind])));
  if(kind==='outcome'&&record?.phases?.length){for(const phase of record.phases.slice(-2)){const {d,body}=rec(L(phase.title));add(body,h('p',L(phase.body)));box.append(d)}}
  if(!matches.length&&kind!=='outcome'){box.append(h('p',L(evidenceMissing),'muted'));if(kind==='cost')box.append(a(L(PREPARATION_TEXT.title),'#preparation-budget','action alt'));}
  for(const r of matches){const {d,body}=rec(L(r.title));add(body,h('p',L(r.body)),ext(L(tr('Read the original source','मूळ संदर्भ वाचा','मूल स्रोत पढ़ें')),r.url));box.append(d)}
 }
 return box
}
function branchNav(n){return n.children||[]}
function render(){
 document.documentElement.dataset.journeyRelease='20261223-5';document.documentElement.dataset.actionPlanRelease='20261225-2';document.documentElement.lang=lang;document.getElementById('skip').textContent=t('skip');document.getElementById('all-paths').textContent=t('home');document.getElementById('all-paths').href=hrefFor(null,lang);document.getElementById('old-guide').textContent=t('guide');document.getElementById('old-guide').href='../guide.html?lang='+lang;document.querySelectorAll('#languages button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 const id=params.get('path'),found=id?findById(tree,id):null;studyReact?.unmountAll();journeyReact?.unmountAll();app.replaceChildren();
 const footer=document.getElementById('footer');footer.replaceChildren(h('p',t('foot')),a(t('home'),hrefFor(null,lang)),a(t('guide'),'../guide.html?lang='+lang));
 if(!found){delete app.dataset.journeyGroup;document.title=t('title')+' · GyanSetu';add(app,add(h('div',null,'hero'),h('h1',t('title')),h('p',t('intro'))));if(id)add(app,h('p',t('missing'),'notice warning'));searchBox(app);branchCards(app,tree);return}
 const {node,parents}=found,profileId=node.profileId,record=content.get(profileId||node.id),profile=profiles.get(profileId),title=L(record?.title||node.label);
 document.title=title+' · GyanSetu';const crumbs=h('nav',null,'breadcrumbs');crumbs.setAttribute('aria-label',t('home'));add(crumbs,a(t('home'),hrefFor(null,lang)));for(const p of parents)add(crumbs,h('span','›'),routeLink(p));add(crumbs,h('span','›'),h('span',title));
 const group=journeyGroup(node,profile,parents);app.dataset.journeyGroup=group;const hero=add(h('div',null,'hero hero-visual'),add(h('div',null,'hero-copy'),h('h1',title),h('p',L(record?.overview||profile?.overview)||t('browseIntro'))),journeyPhoto(group,profileId,title));add(app,crumbs,hero);app.append(add(h('div',null,'actions'),a(L(tr('Find colleges by marks, rank and fees','गुण, रँक व शुल्कानुसार महाविद्यालये शोधा','अंक, रैंक और फीस से कॉलेज खोजें')),'../institutions/explore.html?path='+encodeURIComponent(profileId||node.id)+'&lang='+lang,'action')));if(profileId==='abroad'||node.id==='group-study'||node.id==='sub-study-international-study'){app.append(add(h('div',null,'actions'),a(L(tr('International study centre — exams, original practice and costs','परदेशी शिक्षण केंद्र — परीक्षा, मूळ सराव प्रश्न व खर्च','विदेश अध्ययन केंद्र — परीक्षाएँ, नए अभ्यास प्रश्न और खर्च')),'../international.html?lang='+lang,'action')))}
 const ids=memberIds(node),src=[...new Map([...sourceUnion(ids),...(record?.sources||[])].filter(s=>safeUrl(s.url)).map(s=>[s.url,s])).values()],b=profileId?budgetFor(['computer-science','civil-engineering','mechanical-engineering','electronics-engineering','ai-data-science'].includes(profileId)?'engineer':profileId):null;
 const education=profileId?Boolean(b||record?.cost||degree.has(profileId)||junior.has(profileId)||diploma.has(profileId)||pg.has(profileId)):['streams','study','careers','exams','work'].includes(node.id.split('-')[1]);
 const college=profileId?fields[profileId]:['streams','study'].includes(node.id.split('-')[1])?'all':null;
 const nav=[['phases','journey']];if(education)nav.push(['costs','costs'],['scholarships','scholarships'],['funding','funding']);if(college)nav.push(['regional','regional']);nav.push(['current','current'],['officials','officials'],['help','help']);sectionLinks(app,nav);if(profileId){const extraNav=h('div',null,'actions');add(extraNav,a(L(evidenceTitle),'#evidence','action alt'),a(L(PREPARATION_TEXT.title),'#preparation-budget','action alt'));add(extraNav,a(L(tr('Real costs and practical checklist','प्रत्यक्ष खर्च आणि तपासणी यादी','वास्तविक खर्च और जाँच सूची')),'#practical-audit','action alt'),a(L(tr('Your next 90 days','पुढील ९० दिवस','अगले 90 दिन')),'#first-job-plan','action alt'));app.append(extraNav)}
 const layout=h('div',null,'route-layout'),main=h('div'),side=h('aside',null,'side');add(layout,main,side);
 const phases=record?.phases?.length?record.phases:profile?defaultPhases(profile):[{title:T.choose,body:T.chooseBody},{title:T.plan,body:T.planBody},{title:T.begin,body:T.beginBody}];add(main,phaseList(phases,profileId));
 if(profileId)add(main,renderPracticalAudit({profileId,lang,h,add,ext}));
 if(record?.alternatives)add(main,add(section('alternatives','alternatives'),h('p',L(record.alternatives))));
 if(node.children){const links=section('related','related');branchCards(links,branchNav(node));main.append(links)}
 else {const related=parents.at(-1)?.children?.filter(x=>x!==node)||[];if(related.length){const links=section('related','related'),ul=h('ul',null,'subtree-list');for(const n of related)add(ul,add(h('li'),routeLink(n)));add(links,ul);side.append(links)}}
 if(education){add(main,costSection(record,b),scholarships(stageFor(profileId)),funding(profileId==='abroad'?'abroad':profileId?'india':'all'))}
 if(profileId)add(main,preparationSection(profileId,profile?.group),routeEvidence(profileId,profile,record));
 if(profileId)add(main,renderExamScholarship({profileId,stage:stageFor(profileId),education,lang,h,add,ext,rec}));
 if(education)add(main,institutionDirectory());
 if(college)add(main,regional(college));
 add(main,successCases(profile?.group||node.id.split('-')[1]));add(side,currentSection(ids,src),officials(src),helpCard());app.append(layout)
 // The fallback is fully usable until the component mounts; React then owns
 // both surfaces, with the existing section IDs retained for direct links.
 if(journeyReact){
  try{
   journeyReact.mountPhases(main.querySelector('#phases'),phaseView(phases,profileId,profileId||node.id));
   if(profileId){journeyReact.mountPractical(main.querySelector('#practical-audit'),profileId,lang);journeyReact.mountActionPlan(main.querySelector('#first-job-plan'),profileId,lang);}
  }catch(error){
   console.info('Journey React mount unavailable; restoring existing page renderer.');
   journeyReact.unmountAll();journeyReact=null;render();return;
  }
 }
 if(studyReact){
  try{studyReact.mountAll(main,{L,t,T,money,lang,record,b,stage:stageFor(profileId),dest:profileId==='abroad'?'abroad':profileId?'india':'all',field:college})}
  catch(error){console.info('Study panels React mount unavailable; restoring existing renderer.');studyReact.unmountAll();studyReact=null;render();return;}
 }
}
for(const btn of document.querySelectorAll('#languages button'))btn.addEventListener('click',()=>{
 lang=getLang(btn.dataset.lang);try{localStorage.setItem('gsJourneyLanguage',lang)}catch{}params.set('lang',lang);history.replaceState(null,'','?'+params.toString());render()
});
document.getElementById('loading')?.remove();render();

