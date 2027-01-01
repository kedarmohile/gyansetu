import {createVoiceSearch} from './voice-search.mjs?v=voice2';
import {GROUPS,PROFILES,routeQuery,profileAnswer} from './knowledge/browser-search.mjs?v=20270101-language6';
import {buildPreviewTree,pathForNode,pathwayCount,contentId,buildTree} from './knowledge/tree.mjs?v=taxonomy1';
import {roadmapFor} from './knowledge/roadmaps.mjs';
import {PROJECT_DOCS} from './knowledge/project-docs.mjs';
import {STUDY_IDS, UI as STUDY_UI, EVIDENCE, nextQuestion, priorQuestion, setAnswer, clearAnswerFrom, studyResults} from './knowledge/enrichment/study/navigator.mjs';
import {REGIONS,FIELDS,LEVELS,REGIONAL_UI,ROUTES,findColleges,cutoffsFor,regionalPrefill} from './knowledge/enrichment/study/regional.mjs?v=regional1';
import {SCHOLARSHIPS,LOANS,GOV_FUNDING,WMS,PORTALS,TYPES,STAGES,DESTINATIONS,SECURITY,SUPPORT_UI,findScholarships,findLoans,scholarshipPrefill,fundingPrefill} from './knowledge/enrichment/study/support.mjs?v=support1';
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSe8-yzFHXEVbV2689N3s71jBNtrsKa7MRDZXjL33JkNeVCfKQ/viewform';
const WA='https://wa.me/12622196714';
const P=new URLSearchParams(location.search), panel=document.querySelector('#panel');
const T={
 mr:{tag:'ज्ञान, संधी आणि प्रगती.',title:'तुम्हाला कोणते मार्गदर्शन हवे?',intro:'एक पर्याय निवडा किंवा तुमचा प्रश्न लिहा. प्रत्येक वेळी एक छोटे, व्यावहारिक पाऊल.',ask:'तुमचा प्रश्न (खाजगी माहिती नको)',placeholder:'उदा. मला पायलट व्हायचे आहे',search:'पर्याय शोधा',categories:'विषय निवडा',privacy:'१८ वर्षांखालील विद्यार्थी पालक किंवा शिक्षकांच्या मदतीने संपर्क साधा. ओळखपत्र, पूर्ण पत्ता, बँक तपशील किंवा पैसे पाठवू नका. प्रश्नाचा शोध तुमच्या उपकरणावरच होतो. बाह्य दुवे स्वतंत्र आहेत.',back:'मागे',home:'दुसरा विषय',choose:'तुम्हाला यापैकी कोणता विषय अभिप्रेत आहे?',unknown:'तुमचा प्रश्न थोडा वेगळ्या शब्दांत विचारा किंवा विषय निवडा. उदा. डॉक्टर, माती परीक्षण, निर्यात.',overview:'मार्ग समजून घ्या',next:'आता पुढचे पाऊल काय?',sources:'अधिकृत माहिती / सध्याच्या तारखा',step:'आजचे पुढचे पाऊल',reviewed:'सामान्य मार्गदर्शनाचा आढावा',current:'अर्ज, रिक्त जागा, शुल्क आणि पात्रता बदलतात. सध्याची अधिकृत सूचना तपासा. ही थेट अद्ययावत सेवा नाही.',related:'इतर पर्याय पाहा',resolved:'माझा प्रश्न सुटला',still:'अजून मदत हवी आहे',done:'छान! तुमच्या पुढच्या पावलासाठी शुभेच्छा. आणखी विषय पाहू शकता.',help:'आणखी वैयक्तिक मार्गदर्शन',helpintro:'उत्तर अपुरे असेल तर खाजगी विनंती नोंदवा.',copy:'संदर्भ व विषय कॉपी करा',copied:'कॉपी झाले. फॉर्मच्या प्रश्नात पेस्ट करा.',form:'खाजगी फॉर्ममध्ये विनंती नोंदवा',wa:'फॉर्म पाठवल्यानंतर WhatsApp वर संदर्भ द्या',whats:'WhatsApp वर सध्या उत्तरे तपासून पाठवली जातात. फॉर्म नोंदविल्याशिवाय WhatsApp संदेश आपोआप तिकीट होत नाही.',reference:'संदर्भ क्रमांक:',safety:'जर तातडीची किंवा सुरक्षिततेची समस्या असेल तर स्थानिक पात्र व्यावसायिक किंवा आपत्कालीन मदत घ्या. इथे संवेदनशील माहिती पाठवू नका.',risk:'या प्रश्नाला विशेष काळजी आवश्यक आहे. खाजगी तपशील लिहू नका.',notice:'साठवलेली अधिकृत सूचना (अद्ययावत सूचना पुन्हा तपासा)',deadline:'प्रकाशित अंतिम तारीख',verified:'तपासले',ticketmsg:'माझा ज्ञानसेतू संदर्भ',skip:'सर्व विषय',status:'आधी अर्ज केला आहे? त्याच क्रमांकावरून WhatsApp वर संपर्क साधा.',official:'अधिकृत दुवे',external:'ऐच्छिक बाह्य सेवा',local:'केवळ उपकरणावर; लिहिलेला प्रश्न साठवला किंवा पाठवला जात नाही.',retry:'प्रश्न पुन्हा लिहा'},
 hi:{tag:'ज्ञान, अवसर और प्रगति।',title:'आपको किस विषय में मार्गदर्शन चाहिए?',intro:'एक विकल्प चुनें या अपना सवाल लिखें। हर बार एक छोटा, व्यावहारिक कदम।',ask:'अपना सवाल (निजी जानकारी न लिखें)',placeholder:'जैसे मैं पायलट बनना चाहता हूँ',search:'विकल्प खोजें',categories:'विषय चुनें',privacy:'18 वर्ष से कम आयु के विद्यार्थी माता-पिता या शिक्षक की मदद से संपर्क करें। पहचान पत्र, पूरा पता, बैंक विवरण या पैसे न भेजें। सवाल का खोज कार्य आपके उपकरण पर होता है। बाहरी लिंक स्वतंत्र हैं।',back:'पीछे',home:'दूसरा विषय',choose:'इनमें से कौन सा विषय है?',unknown:'सवाल दूसरे शब्दों में लिखें या विषय चुनें। जैसे डॉक्टर, मिट्टी की जाँच, निर्यात।',overview:'रास्ता समझें',next:'अब अगला कदम क्या है?',sources:'आधिकारिक जानकारी / वर्तमान तारीखें',step:'आज का अगला कदम',reviewed:'सामान्य मार्गदर्शन की समीक्षा',current:'आवेदन, रिक्तियाँ, फीस और पात्रता बदलती हैं। वर्तमान आधिकारिक सूचना देखें। यह लाइव अपडेट सेवा नहीं है।',related:'अन्य विकल्प देखें',resolved:'मेरा सवाल हल हुआ',still:'और मदद चाहिए',done:'बहुत अच्छा! आपके अगले कदम के लिए शुभकामनाएँ। अन्य विषय देख सकते हैं।',help:'अधिक व्यक्तिगत मार्गदर्शन',helpintro:'उत्तर अधूरा हो तो निजी अनुरोध दर्ज करें।',copy:'संदर्भ और विषय कॉपी करें',copied:'कॉपी हुआ। फ़ॉर्म में सवाल के स्थान पर पेस्ट करें।',form:'निजी फ़ॉर्म में अनुरोध दर्ज करें',wa:'फ़ॉर्म भेजने के बाद WhatsApp पर संदर्भ दें',whats:'WhatsApp पर अभी उत्तर समीक्षा के बाद भेजे जाते हैं। फ़ॉर्म दर्ज किए बिना WhatsApp का संदेश स्वतः टिकट नहीं बनता।',reference:'संदर्भ संख्या:',safety:'यदि तत्काल या सुरक्षा संबंधी समस्या है तो स्थानीय योग्य पेशेवर या आपातकालीन मदद लें। यहाँ संवेदनशील जानकारी न भेजें।',risk:'इस सवाल में विशेष सावधानी आवश्यक है। निजी विवरण न लिखें।',notice:'संग्रहीत आधिकारिक सूचना (वर्तमान सूचना फिर जाँचें)',deadline:'प्रकाशित अंतिम तारीख',verified:'जाँचा गया',ticketmsg:'मेरा ज्ञानसेतू संदर्भ',skip:'सभी विषय',status:'पहले आवेदन किया है? उसी नंबर से WhatsApp पर संपर्क करें।',official:'आधिकारिक लिंक',external:'वैकल्पिक बाहरी सेवा',local:'केवल आपके उपकरण पर; लिखा सवाल न सहेजा जाता है न भेजा जाता है।',retry:'सवाल फिर लिखें'},
 en:{tag:'Knowledge, Opportunity and Progress.',title:'What would you like guidance on?',intro:'Choose a topic or type your question. Take one practical step at a time.',ask:'Your question (no private information)',placeholder:'For example, how can I become a pilot?',search:'Find options',categories:'Choose a topic',privacy:'Students under 18 should contact us with a parent, guardian or teacher. Do not share ID documents, full addresses, banking details or money. Search runs locally on your device. External links are independent.',back:'Back',home:'Another topic',choose:'Which topic did you mean?',unknown:'Try describing the topic differently or choose a category, for example doctor, soil testing or exports.',overview:'Understand the pathway',next:'What should I do next?',sources:'Official information / current notices',step:'Your next step today',reviewed:'General guidance reviewed',current:'Application dates, vacancies, fees and eligibility change. Verify the latest official notice; this is not a live update service.',related:'Explore other options',resolved:'My question is resolved',still:'I still need help',done:'Good! You can take the next step or explore another topic.',help:'More personalized guidance',helpintro:'If you still need help, register a private request.',copy:'Copy reference and topic',copied:'Copied. Paste it in the question field of the form.',form:'Register request in the private form',wa:'After submitting the form, send the reference on WhatsApp',whats:'WhatsApp replies are manually reviewed for now. WhatsApp messages alone do not automatically create tickets.',reference:'Reference number:',safety:'For urgent or safety-related concerns, seek local qualified or emergency help. Do not send sensitive information here.',risk:'This question needs special care. Do not enter private details.',notice:'Cached official notice (verify the current notice again)',deadline:'Published closing date',verified:'Checked',ticketmsg:'My GyanSetu reference',skip:'All topics',status:'Already submitted? Contact us on WhatsApp from the same number.',official:'Official links',external:'Optional external service',local:'Search stays on your device; the question you type is neither saved nor sent.',retry:'Try another question'}
};
const TREE_COPY={
  mr:{treeTitle:'संधींचा मार्ग शोधा',instruction:'+ दाबून शाखा उघडा. उजवीकडे मार्गदर्शन किंवा संदर्भ पहा.',instructionMobile:'+ दाबून शाखा उघडा. निवडलेल्या विषयाखाली माहिती दिसेल.',collapse:'सर्व बंद करा',welcome:'एका विषयापासून सुरुवात करा',welcomeText:'+ शाखा उघडा, अभ्यासक्रम किंवा व्यवसाय निवडा. कृती आराखडा आणि कागदपत्रांची माहिती इथे दिसेल.',planIntro:'प्रत्येक टप्पा स्वतंत्रपणे उघडा आणि एक छोटे पाऊल पूर्ण करा.',preview:'मार्गदर्शनाचा आढावा',sourceIntro:'संदर्भांची माहिती इथे वाचा. अद्ययावत सूचना मूळ अधिकृत संकेतस्थळावर तपासा.',sourceUse:'या संदर्भात काय तपासावे?',openOriginal:'मूळ संदर्भ उघडा ↗',pdfPreview:'मूळ PDF इथे पहा',pdfFallback:'PDF न दिसल्यास मूळ दुवा उघडा.',localDoc:'ज्ञानसेतूचे मूळ प्रकाशित दस्तऐवज',localDocNote:'मूळ दस्तऐवज इंग्रजीत आहे; हा दस्तऐवज इथे वाचता येतो.',officialNote:'हा अधिकृत संदर्भाचा मार्गदर्शक आढावा आहे; मूळ अधिकृत दस्तऐवजाची प्रत किंवा सध्याच्या पात्रतेची हमी नाही.',externalNote:'ही स्वतंत्र ऐच्छिक बाह्य सेवा आहे. अटी स्वतंत्रपणे तपासा; वैयक्तिक माहिती पाठवली जात नाही.',checklistNote:'ही तयारीची यादी आहे, अधिकृत किंवा अंतिम कागदपत्रांची यादी नाही. सध्याची यादी अधिकृत संकेतस्थळावर तपासा.',nextSection:'पुढील टप्पा',readPreview:'आढावा पहा',selected:'निवडलेला मार्ग'},
  hi:{treeTitle:'अवसरों का रास्ता खोजें',instruction:'+ दबाकर शाखा खोलें। दाईं ओर मार्गदर्शन या स्रोत देखें।',instructionMobile:'+ दबाकर शाखा खोलें। चुने हुए विषय के नीचे जानकारी दिखेगी।',collapse:'सब बंद करें',welcome:'किसी एक विषय से शुरू करें',welcomeText:'+ शाखा खोलें, पाठ्यक्रम या पेशा चुनें। कार्य योजना और दस्तावेज़ की जानकारी यहाँ दिखेगी।',planIntro:'हर चरण अलग से खोलें और एक छोटा कदम पूरा करें।',preview:'मार्गदर्शन का अवलोकन',sourceIntro:'स्रोत का विवरण यहाँ पढ़ें। वर्तमान सूचना मूल आधिकारिक वेबसाइट पर जाँचें।',sourceUse:'इस स्रोत में क्या जाँचें?',openOriginal:'मूल स्रोत खोलें ↗',pdfPreview:'मूल PDF यहाँ देखें',pdfFallback:'PDF न दिखे तो मूल लिंक खोलें।',localDoc:'ज्ञानसेतु का मूल प्रकाशित दस्तावेज़',localDocNote:'मूल दस्तावेज़ अंग्रेज़ी में है; इसे यहाँ पढ़ सकते हैं।',officialNote:'यह आधिकारिक स्रोत का मार्गदर्शक अवलोकन है; मूल दस्तावेज़ की प्रति या वर्तमान पात्रता की गारंटी नहीं।',externalNote:'यह स्वतंत्र वैकल्पिक बाहरी सेवा है। शर्तें स्वतंत्र रूप से जाँचें; निजी जानकारी यहाँ से नहीं भेजी जाती।',checklistNote:'यह तैयारी की सूची है, आधिकारिक या अंतिम दस्तावेज़ सूची नहीं। वर्तमान सूची आधिकारिक वेबसाइट पर देखें।',nextSection:'अगला चरण',readPreview:'अवलोकन देखें',selected:'चुना हुआ रास्ता'},
  en:{treeTitle:'Explore opportunities',instruction:'Tap + to expand a branch. Guidance and document previews appear on the right.',instructionMobile:'Tap + to expand a branch. Previews appear beneath the selected topic.',collapse:'Collapse all',welcome:'Start with any topic',welcomeText:'Open a + branch and choose a pathway. Its action plan, checklists and reference previews will appear here.',planIntro:'Open each stage separately and complete one practical step at a time.',preview:'Guidance preview',sourceIntro:'Preview the purpose of each reference here; check the original official site for current information.',sourceUse:'What to check in this reference',openOriginal:'Open original reference ↗',pdfPreview:'Preview original PDF here',pdfFallback:'If the original PDF cannot be displayed, open the original reference.',localDoc:'GyanSetu published document',localDocNote:'Read the original English project document directly here.',officialNote:'This is a guidance overview of the official reference, not a copy of the original document or a guarantee of current eligibility.',externalNote:'This is an independent optional external service. Verify its terms; we do not send personal data to it.',checklistNote:'This is a preparation checklist, not an official or final list of required documents. Verify the current checklist with the relevant authority.',nextSection:'Next stage',readPreview:'Preview',selected:'Selected pathway'}
};
const tree=buildPreviewTree(),searchResults=document.getElementById('search-results'),input=document.getElementById('q'),mobile=matchMedia('(max-width: 760px)');
let language=['mr','hi','en'].includes(P.get('lang'))?P.get('lang'):'mr',selected=null,stage='home',sourceId=null,reference=null,currentRisk=false,reviewRisk=false,matching=[],directJourney=null,directJourneys=[],searchMode='';
let studyAnswers={},studyShown=3;
let scholarshipFilters={stage:'all',type:'all'},scholarshipId=null,loanFilters={where:'all',security:'all'},fundId=null,loanCompare=false,loanCompareIds=[];
function resetSupport(){scholarshipFilters={stage:'all',type:'all'};scholarshipId=null;loanFilters={where:'all',security:'all'};fundId=null;loanCompare=false;loanCompareIds=[];}
let regionalFilters={region:'all',field:'all',level:'all'},regionalCollege=null,regionalCutoffs=false;
const label=k=>T[language][k], treeLabel=k=>TREE_COPY[language][k];
const h=(tag,text,klass)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(klass)e.className=klass;return e;};
function button(text,fn,klass=''){const e=h('button',text,klass);e.type='button';e.addEventListener('click',fn);return e;}
function link(text,url,klass='action'){const a=h('a',text,klass);a.href=url;if(url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';}return a;}
function row(...children){const el=h('div',undefined,'row');el.append(...children);return el;}
function viewId(){return selected?contentId(selected,stage==='done'?'step':stage,stage==='source'?sourceId:null):null;}
function activeNode(){return pathForNode(tree,viewId()).at(-1);}
function selectedAnswer(){return selected?profileAnswer(selected,language):null;}
function selectedProfile(){return PROFILES.find(p=>p.id===selected);}
function selectedRoadmap(){const p=selectedProfile();return p?roadmapFor(p,language):null;}
function viewName(view,source=null){const node=pathForNode(tree,contentId(selected,view,source)).at(-1);return node?.label[language]||label(view);}
function viewButton(view,klass='',text=null,src=null){return button(text||viewName(view,src),()=>selectView(selected,view,src),klass);}
function helpActions(){return row(button(label('resolved'),()=>{stage='done';renderView()},'small'),viewButton('help','small',label('still')));}
function showStudy(){
 const ui=k=>STUDY_UI[k][language];
 topTitle(ui('title'));
 panel.append(h('p',ui('localData'),'smallprint'));
 const ask=nextQuestion(selected,studyAnswers);
 const go=(key,value)=>{const updated=setAnswer(selected,studyAnswers,key,value);if(!updated)return false;studyAnswers=updated;studyShown=3;renderView();return true;};
 const back=priorQuestion(selected,studyAnswers),controls=()=>row(...(back?[button(ui('back'),()=>{studyAnswers=clearAnswerFrom(selected,studyAnswers,back);studyShown=3;renderView()},'small')]:[]),button(ui('restart'),()=>{studyAnswers={};studyShown=3;renderView()},'small'));
 if(ask){
  panel.append(h('h3',ask.label[language]));
  if(ask.kind==='number'){
   panel.append(h('p',ui('marksNote'),'smallprint'));
   const field=h('input');field.type='number';field.min='0';field.max='100';field.step='any';field.inputMode='decimal';field.placeholder='0 – 100';field.setAttribute('aria-label',ui('marks'));
   const err=h('p','','notice');err.hidden=true;err.setAttribute('role','alert');
   const submit=()=>{const raw=field.value.trim();if(!raw||!field.validity.valid||!go(ask.id,Number(raw))){err.textContent=ui('invalid');err.hidden=false;field.focus()}};
   field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit()}});
   panel.append(field,err,row(button(ui('continue'),submit,'primary'),button(ui('skip'),()=>go(ask.id,'skip'))));
  }else{
   const choices=h('div',undefined,'stage-list');
   for(const o of ask.options)choices.append(button(o.label[language],()=>go(ask.id,o.id),'stage-link'));
   panel.append(choices);
  }
  panel.append(controls());return;
 }
 const result=studyResults(selected,studyAnswers);
 if(!result){panel.append(controls(),helpActions());return;}
 panel.append(h('h3',ui('compare')),h('p',ui('caution'),'notice'));
 for(const n of result.notes)panel.append(h('p',n[language],'notice'));
 for(const card of result.cards.slice(0,studyShown)){
  const box=h('article',undefined,'doc-preview study-card');
  box.append(h('h3',card.title[language]),h('p',card.detail[language]),h('strong',ui('next')),h('p',card.action[language]));
  for(const id of card.sources){
   const e=EVIDENCE[id];box.append(link((e.kind==='external'?ui('external')+': ':'')+e.label,e.url,'action small'),h('p',ui('cycle')+': '+e.cycle+' • '+ui('checked')+': '+e.checked,'smallprint'));
  }
  if(card.related&&card.related!==selected){const p=PROFILES.find(p=>p.id===card.related);if(p)box.append(button(p.label[language]+' ›',()=>selectView(card.related,'overview'),'small'))}
  panel.append(box);
 }
 if(result.cards.length>studyShown)panel.append(button(ui('more'),()=>{studyShown+=3;renderView()},'primary'));
 if(selected==='college')panel.append(button(REGIONAL_UI.title[language],()=>{regionalFilters=regionalPrefill(studyAnswers);regionalCollege=null;regionalCutoffs=false;selectView(selected,'regional')},'primary'));
 if(selected==='scholarship')panel.append(button(SUPPORT_UI.scholarships[language],()=>{scholarshipFilters=scholarshipPrefill(studyAnswers);scholarshipId=null;selectView(selected,'scholarships')},'primary'));
 if(['funding','abroad'].includes(selected))panel.append(button(SUPPORT_UI.funding[language],()=>{loanFilters=fundingPrefill(selected==='abroad'?{where:'abroad'}:studyAnswers);fundId=null;loanCompare=false;loanCompareIds=[];selectView(selected,'fundcompare')},'primary'));
 panel.append(controls(),helpActions());
}
const supportText=k=>SUPPORT_UI[k][language];
function supportFilter(id,labelText,options,value,change){
 const e=h('select');e.id=id;e.setAttribute('aria-label',labelText);
 const l=h('label',labelText);l.htmlFor=id;
 for(const [v,t] of Object.entries(options)){const o=h('option',t[language]);o.value=v;e.append(o);}
 e.value=value;e.addEventListener('change',()=>{change(e.value);renderView();document.getElementById(id)?.focus()});
 panel.append(l,e);
}
function evidenceLink(e){
 panel.append(h('p',supportText('cycle')+': '+e.cycle+' · '+e.checked,'smallprint'),link(e.label,e.url,'action small'));
}
function supportSection(key,value){panel.append(h('h3',supportText(key)),h('p',value[language]));}
function showScholarships(){
 const u=supportText;topTitle(u('scholarships'));
 const list=findScholarships(scholarshipFilters),scheme=list.find(s=>s.id===scholarshipId);
 if(!scheme){
  panel.append(h('p',u('intro')),h('p',u('private'),'smallprint'));
  supportFilter('support-stage',u('stage'),STAGES,scholarshipFilters.stage,v=>{scholarshipFilters={...scholarshipFilters,stage:v};scholarshipId=null});
  supportFilter('support-type',u('type'),TYPES,scholarshipFilters.type,v=>{scholarshipFilters={...scholarshipFilters,type:v};scholarshipId=null});
  if(!list.length)panel.append(h('p',u('no'),'notice'),link(PORTALS.mh.label,PORTALS.mh.url,'action'),link(PORTALS.nsp.label,PORTALS.nsp.url,'action'));
  else{
   panel.append(h('h3',u('results')+' ('+list.length+')'));
   const choices=h('div',undefined,'stage-list');
   for(const s of list)choices.append(button(s.title[language],()=>{scholarshipId=s.id;renderView()},'stage-link'));
   panel.append(choices);
  }
 }else{
  panel.append(button(u('back'),()=>{scholarshipId=null;renderView()},'small'),h('h3',scheme.title[language]),h('p',u('notGuarantee'),'notice'));
  supportSection('benefit',scheme.benefit);supportSection('conditions',scheme.check);supportSection('documents',scheme.docs);supportSection('renew',scheme.renew);
  panel.append(h('h3',u('source')));evidenceLink(scheme.source);
  panel.append(h('h3',u('next')),h('p',u('deadline'),'notice'));
  if(scheme.portal==='mh')panel.append(h('p',u('dbt')),link(PORTALS.legacy.label,PORTALS.legacy.url,'action small'));
  panel.append(link(u('apply')+' — '+PORTALS[scheme.portal].label,PORTALS[scheme.portal].url,'action primary'),h('p',u('noemail'),'smallprint'));
 }
 panel.append(helpActions());
}
function showFundingComparison(){
 const u=supportText;topTitle(u('funding'));
 const gov=GOV_FUNDING.find(x=>x.id===fundId);
 const bank=findLoans(loanFilters).find(x=>x.id===fundId);
 if(gov||bank||fundId==='wms'){
  panel.append(button(u('back'),()=>{fundId=null;renderView()},'small'));
  if(gov){
   panel.append(h('h3',gov.title[language]),h('p',u('notGuarantee'),'notice'),h('p',gov.detail[language]));
   supportSection('next',gov.action);evidenceLink(gov.source);panel.append(link(u('apply')+' — '+PORTALS.pmv.label,PORTALS.pmv.url,'action primary'));
  }else if(bank){
   panel.append(h('h3',bank.name),h('p',bank.summary[language]));supportSection('conditions',bank.condition);
   panel.append(h('p',u('unknown'),'notice'));supportSection('next',bank.check);evidenceLink(bank.source);
   if(bank.partnerStatus==='provider-listed'){panel.append(h('p',u('listed'),'notice'));evidenceLink(WMS.roster);}
  }else{
   panel.append(h('h3',WMS.title[language]),h('p',WMS.detail[language]));supportSection('next',WMS.action);
   panel.append(h('h3',u('roster')),h('p',WMS.named.join(' · ')));evidenceLink(WMS.roster);evidenceLink(WMS.intake);evidenceLink(WMS.contact);
  }
  panel.append(h('p',u('private'),'smallprint'),helpActions());return;
 }
 panel.append(h('p',u('fundIntro')),h('p',u('private'),'smallprint'));
 supportFilter('support-where',u('where'),DESTINATIONS,loanFilters.where,v=>{loanFilters={...loanFilters,where:v};fundId=null;loanCompare=false;loanCompareIds=[]});
 supportFilter('support-security',u('security'),SECURITY,loanFilters.security,v=>{loanFilters={...loanFilters,security:v};fundId=null;loanCompare=false;loanCompareIds=[]});
 const launch=(id,title)=>button(title,()=>{fundId=id;renderView()},'stage-link');
 if(loanFilters.where!=='abroad'){
  panel.append(h('h3',u('gov')));
  const group=h('div',undefined,'stage-list');for(const g of GOV_FUNDING)group.append(launch(g.id,g.title[language]));panel.append(group);
 }
 if(loanFilters.where!=='india')panel.append(launch('wms',u('wms')));
 const banks=findLoans(loanFilters);
 if(banks.length>1){
  panel.append(button(u('compareTwo'),()=>{loanCompare=!loanCompare;if(loanCompare)loanCompareIds=banks.slice(0,2).map(b=>b.id);renderView()},'stage-link'));
  if(loanCompare){
   const options=Object.fromEntries(banks.map(b=>[b.id,{en:b.name,mr:b.name,hi:b.name}]));
   supportFilter('support-first',u('first'),options,loanCompareIds[0],v=>{loanCompareIds[0]=v});
   supportFilter('support-second',u('second'),options,loanCompareIds[1],v=>{loanCompareIds[1]=v});
   if(loanCompareIds[0]===loanCompareIds[1])panel.append(h('p',u('same'),'notice'));
   else{
    const pair=h('div',undefined,'loan-compare');
    for(const id of loanCompareIds){
     const b=banks.find(x=>x.id===id);if(!b)continue;
     const box=h('article',undefined,'doc-preview study-card');
     box.append(h('h3',b.name),h('p',b.summary[language]),h('strong',u('conditions')),h('p',b.condition[language]),h('p',u('cycle')+': '+b.source.cycle,'smallprint'),link(b.source.label,b.source.url,'action small'),launch(b.id,u('next')));
     pair.append(box);
    }
    panel.append(pair,h('p',u('unknown'),'notice'));
   }
  }
 }
 panel.append(h('h3',u('compare')+' ('+banks.length+')'));
 if(!banks.length)panel.append(h('p',u('no'),'notice'));
 else{
  const choices=h('div',undefined,'stage-list');for(const b of banks)choices.append(launch(b.id,b.name));panel.append(choices);
 }
 panel.append(h('p',u('unknown'),'smallprint'),helpActions());
}
function showRegional(){
 const u=k=>REGIONAL_UI[k][language];
 topTitle(u('title'));
 const list=findColleges(regionalFilters),college=list.find(c=>c.id===regionalCollege);
 if(!college){
  panel.append(h('p',u('intro')),h('p',u('privacy'),'smallprint'));
  for(const [key,options] of [['region',REGIONS],['field',FIELDS],['level',LEVELS]]){
   const field=h('select');field.id='regional-'+key;field.setAttribute('aria-label',u(key));
   const labelEl=h('label',u(key));labelEl.htmlFor=field.id;
   for(const [id,translation] of Object.entries(options)){const o=h('option',translation[language]);o.value=id;field.append(o)}
   field.value=regionalFilters[key];
   field.addEventListener('change',()=>{regionalFilters={...regionalFilters,[key]:field.value};regionalCollege=null;regionalCutoffs=false;renderView();document.getElementById(field.id)?.focus()});
   panel.append(labelEl,field);
  }
  if(!list.length)panel.append(h('p',u('no'),'notice'),viewButton('sources'));
  else{
   panel.append(h('h3',u('choose')+' ('+list.length+')'));
   const results=h('div',undefined,'stage-list');
   for(const c of list){const b=button(c.name+' — '+c.area,()=>{regionalCollege=c.id;regionalCutoffs=false;renderView()},'stage-link');results.append(b)}
   panel.append(results);
  }
  panel.append(viewButton('study','small'),helpActions());return;
 }
 const r=ROUTES[college.route];
 panel.append(button(u('back'),()=>{regionalCollege=null;regionalCutoffs=false;renderView()},'small'),h('h3',college.name),h('p',college.area+' · '+r.label[language]),h('p',u('old'),'notice'),h('h3',u('courses')));
 const courseList=h('ul');
 for(const p of college.programs)courseList.append(h('li',p.name+' — '+FIELDS[p.field][language]));
 panel.append(courseList,h('p',u('evidence')+': '+college.evidence.cycle+' · '+college.evidence.reviewed,'smallprint'),link(u('source')+' — '+college.evidence.name,college.evidence.url,'action small'),h('p',u('unknown'),'notice'));
 if(college.phone)panel.append(h('p',u('phone')+': '+college.phone));
 panel.append(h('h3',u('next')),h('p',r.action[language]),link(u('source'),r.url,'action primary'));
 const cutoffs=cutoffsFor(college.id);
 if(cutoffs.length){
  panel.append(h('h3',u('cutoff')),h('p',u('cutoffNote'),'notice'));
  if(!regionalCutoffs)panel.append(button(u('reveal'),()=>{regionalCutoffs=true;renderView()},'stage-link'));
  else for(const item of cutoffs){
   const card=h('article',undefined,'doc-preview study-card');
   card.append(h('h3',item.program+' · '+item.seat),h('p',item.percentile.toFixed(2)+' '+u('percentile')+' · '+u('merit')+' '+item.rank+' · '+item.year+' · '+item.round+' · Stage '+item.stage),h('p',u('code')+': '+item.choiceCode,'smallprint'),link(u('source'),item.evidence.url,'action small'));
   panel.append(card);
  }
 }else panel.append(h('p',u('noCut'),'smallprint'));
 panel.append(viewButton('study','small'),helpActions());
}
function showPlan(){
 topTitle(viewName('plan'));panel.append(h('p',treeLabel('planIntro')));
 const list=h('div',undefined,'stage-list');
 for(const [i,view] of ['step','prepare','process','docs'].entries()){const b=viewButton(view,'stage-link',String(i+1)+'. '+viewName(view));list.append(b);}
 panel.append(list,helpActions());
}
function showStep(){
 const p=selectedAnswer();topTitle(viewName('step'));panel.append(h('p',p.action),h('p',label('reviewed')+': '+p.reviewed,'smallprint'),row(viewButton('prepare','primary',treeLabel('nextSection')+': '+viewName('prepare')),viewButton('sources')),helpActions());
}
function showRoadmap(view){
 const r=selectedRoadmap(),next={prepare:'process',process:'docs',docs:'sources'}[view];topTitle(viewName(view));panel.append(h('p',r[view]));
 if(view==='docs')panel.append(h('p',treeLabel('checklistNote'),'notice'));
 panel.append(row(viewButton(next,'primary',treeLabel('nextSection')+': '+viewName(next))),helpActions());
}
function showSources(){
 const p=selectedAnswer();topTitle(viewName('sources'));panel.append(h('p',treeLabel('sourceIntro')),h('p',label('current'),'notice'));
 if(p.notices.length){const box=h('div',undefined,'notice');box.append(h('strong',label('notice')));for(const n of p.notices){box.append(h('p',n.title[language]+' • '+n.cycle),h('p',label('deadline')+': '+n.deadline+' | '+label('verified')+': '+n.checked,'smallprint'),link(label('official'),n.url,'action'));}panel.append(box);}
 const src=h('div',undefined,'stage-list');for(const s of p.sources)src.append(viewButton('source','stage-link',s.name+(s.kind==='external'?' — '+label('external'):''),s.id));
 panel.append(src,helpActions());
}
function plainInline(str){return str.replace(/\*\*/g,'').replace(/`/g,'');}
function renderMarkdown(markdown){
 const doc=h('article',undefined,'doc-preview'),lines=markdown.split(/\r?\n/);let i=0;
 while(i<lines.length){
  const l=lines[i].trim();if(!l){i++;continue;}
  if(/^#{1,4}\s/.test(l)){const level=Math.min(5,l.match(/^#+/)[0].length+2);doc.append(h('h'+level,plainInline(l.replace(/^#+\s+/,''))));i++;continue;}
  if(l.startsWith('|')){
   const wrap=h('div',undefined,'doc-table-wrap'),table=h('table');let first=true;
   while(i<lines.length&&lines[i].trim().startsWith('|')){
    const cells=lines[i].trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
    if(!cells.every(c=>/^:?-{3,}:?$/.test(c))){const tr=h('tr');for(const c of cells)tr.append(h(first?'th':'td',plainInline(c)));table.append(tr);first=false;}i++;
   }
   wrap.append(table);doc.append(wrap);continue;
  }
  if(/^[-*]\s/.test(l)){const ul=h('ul');while(i<lines.length&&/^[-*]\s/.test(lines[i].trim())){ul.append(h('li',plainInline(lines[i].trim().slice(2))));i++;}doc.append(ul);continue;}
  doc.append(h('p',plainInline(l)));i++;
 }
 return doc;
}
function showSource(){
 const p=selectedAnswer(),s=p.sources.find(x=>x.id===sourceId);
 if(!s){stage='sources';renderView();return;}
 topTitle(s.name);
 const local=PROJECT_DOCS[s.id];
 if(local){panel.append(h('p',treeLabel('localDoc'),'tag'),h('p',treeLabel('localDocNote'),'smallprint'),renderMarkdown(local.markdown),link(treeLabel('openOriginal'),'https://github.com/kedarmohile/gyansetu/blob/main/'+local.source,'action primary'));}
 else {
  panel.append(h('p',s.kind==='external'?treeLabel('externalNote'):treeLabel('officialNote'),'notice'),h('h3',treeLabel('sourceUse')),h('p',selectedRoadmap().sourceFocus));
  // Official PDFs load only on explicit request, never during normal browsing.
  const pdf=s.kind==='official'&&s.url.startsWith('https://')&&new URL(s.url).pathname.toLowerCase().endsWith('.pdf');
  if(pdf){const frameSlot=h('div',undefined,'official-pdf-slot'),preview=button(treeLabel('pdfPreview'),()=>{if(!frameSlot.firstChild){const frame=h('iframe');frame.src=s.url;frame.title=s.name;frame.loading='lazy';frame.referrerPolicy='no-referrer';frame.setAttribute('sandbox','allow-same-origin');frameSlot.append(frame,h('p',treeLabel('pdfFallback'),'smallprint'));preview.disabled=true;}},'primary');panel.append(preview,frameSlot);}
  panel.append(link(treeLabel('openOriginal'),s.url,'action spaced'+(pdf?'':' primary')));
 }
 panel.append(row(viewButton('sources','small')),helpActions());
}
function showDone(){
 panel.append(h('h2',label('done')),row(button(label('home'),()=>{showHome();groupGrid.querySelector('button')?.focus();},'primary')));
}
function helpCopy(){return {
  mr:{one:'खाजगी फॉर्म भरा व पाठवा',oneNote:'आपला प्रश्न आणि उत्तरासाठी प्रौढ व्यक्तीचा WhatsApp क्रमांक देशाच्या कोडसह (उदा. +91) द्या. Submit दाबा व फॉर्म पाठवल्याची पुष्टी मिळेपर्यंत थांबा.',two:'WhatsApp वर संपर्क (ऐच्छिक)',twoNote:'फॉर्ममध्ये दिलेल्या त्याच क्रमांकावरून संदेश पाठवा. संदर्भ क्रमांक कॉपी करण्याची गरज नाही. सध्या विनंती स्वतः तपासली जाते.',receipt:'या पानावर तिकीट नोंदणीची पुष्टी मिळत नाही. फॉर्म पुन्हा भरू नका.',message:'नमस्कार, मी ज्ञानसेतूचा फॉर्म भरला आहे.'},
  hi:{one:'निजी फ़ॉर्म भरें और भेजें',oneNote:'अपना सवाल और उत्तर के लिए किसी वयस्क का WhatsApp नंबर देश के कोड सहित दें (जैसे +91)। Submit दबाएँ और फ़ॉर्म जमा होने की पुष्टि का इंतज़ार करें।',two:'WhatsApp पर संपर्क (वैकल्पिक)',twoNote:'फ़ॉर्म में दिए गए नंबर से संदेश भेजें। संदर्भ संख्या कॉपी करना आवश्यक नहीं है। अभी अनुरोध की समीक्षा स्वयं की जाती है।',receipt:'यह पेज टिकट दर्ज होने की पुष्टि नहीं करता। फ़ॉर्म दोबारा न भरें।',message:'नमस्कार, मैंने ज्ञानसेतु का फ़ॉर्म भरा है।'},
  en:{one:'Complete and submit the private form',oneNote:'Enter your question and an adult’s WhatsApp number with country code (for example, +91). Press Submit and wait for confirmation.',two:'Contact us on WhatsApp (optional)',twoNote:'Message us from the same number entered in the form. No reference copying is required. We currently review requests manually.',receipt:'This page cannot verify ticket registration. Do not submit the form again.',message:'Hello, I have submitted the GyanSetu form.'}
 }[language];}
function showHelp(risk=false){
 if(risk)reviewRisk=true;reset();
 if(renderReactGuidePanel('help')){focusPanel();return;}
 panel.append(h('h2',label('help')),h('p',label('helpintro')));
 if(reviewRisk)panel.append(h('p',label('risk'),'notice'));if(currentRisk)panel.append(h('p',label('safety'),'notice'));
 const stepsCopy=helpCopy();
 const steps=h('ol',undefined,'ticket-steps');
 function step(title,note,...controls){const li=h('li');li.append(h('h3',title),h('p',note,'smallprint'),...controls);steps.append(li);}
 step(stepsCopy.one,stepsCopy.oneNote,link(label('form'),FORM,'action primary'));
 step(stepsCopy.two,stepsCopy.twoNote,link(stepsCopy.two,WA+'?text='+encodeURIComponent(stepsCopy.message),'action'),h('p',label('whats'),'smallprint'));
 panel.append(steps,h('p',stepsCopy.receipt,'smallprint'),row(button(label('home'),()=>{showHome();input.focus();},'small')));focusPanel();
}
function renderView(){
 if(stage==='home'){showHome(true);return}
 if(stage==='help'){showHelp(reviewRisk);return}
 if(!selectedAnswer()){showHome();return}
 reset();
 if(renderReactGuidePanel(stage)){focusPanel();return;}
 if(stage==='overview')showOverview();else if(stage==='study')showStudy();else if(stage==='regional')showRegional();else if(stage==='scholarships')showScholarships();else if(stage==='fundcompare')showFundingComparison();else if(stage==='plan')showPlan();else if(stage==='step')showStep();else if(['prepare','process','docs'].includes(stage))showRoadmap(stage);else if(stage==='sources')showSources();else if(stage==='source')showSource();else if(stage==='done')showDone();
 focusPanel();
}

/* Modern, low-friction discovery experience.
   The catalog and guidance engine remain authoritative; this is a new presentation layer. */
let selectedGroup=null;
const discoveryHome=document.getElementById('discovery-home');
const discoveryPaths=document.getElementById('discovery-pathways');
const discoveryAnswer=document.getElementById('discovery-answer');
const groupGrid=document.getElementById('discovery-groups');
const pathwayGrid=document.getElementById('pathway-cards');
const voiceStatus=document.getElementById('voice-status');
const CATEGORY_COPY={
 mr:{
  browse:'कशापासून सुरुवात करायची?',sub:'विषय निवडा किंवा वर तुमचा प्रश्न विचारा.',
  descriptions:['शालेय शाखा, अभ्यासक्रम आणि दहावी/बारावीनंतरचे पर्याय','वेगवेगळे व्यवसाय आणि त्यासाठी लागणारी कौशल्ये','प्रवेश परीक्षा आणि सरकारी नोकरी','महाविद्यालये, शिष्यवृत्ती आणि परदेशी शिक्षण','शेती, कृषी शिक्षण आणि आधुनिक तंत्रज्ञान','व्यवसाय सुरू करणे आणि निर्यात','नोकरी, प्रशिक्षण आणि प्रत्यक्ष कौशल्ये','इंग्रजी, डिजिटल कौशल्ये आणि AI','पालक, शिक्षक आणि प्रौढांसाठी मार्गदर्शन'],
  pathways:'या विषयातील पर्याय',pathSub:'तुमच्या आवडीचा पर्याय निवडा. पुढची पावले एका ठिकाणी दिसतील.',back:'सर्व विषयांकडे परत',count:'पर्याय',
  next:'तुमची पुढची पावले',start:'इथून सुरुवात करा',resources:'उपयुक्त अधिकृत दुवे',more:'अधिक साधने आणि तपशील',help:'वैयक्तिक मदत हवी आहे',listen:'मार्गदर्शन ऐका',resolved:'माझा प्रश्न सुटला',current:'प्रवेश, शुल्क आणि पात्रता बदलू शकतात. अर्ज करण्यापूर्वी अधिकृत सूचना तपासा.'
 },
 hi:{
  browse:'कहाँ से शुरू करें?',sub:'कोई विषय चुनें या ऊपर अपना सवाल पूछें.',
  descriptions:['स्कूल की शाखाएँ, पाठ्यक्रम और 10वीं/12वीं के बाद के विकल्प','अलग-अलग पेशे और आवश्यक कौशल','प्रवेश परीक्षाएँ और सरकारी नौकरियाँ','कॉलेज, छात्रवृत्ति और विदेश में पढ़ाई','खेती, कृषि शिक्षा और आधुनिक तकनीक','व्यवसाय शुरू करना और निर्यात','नौकरी, प्रशिक्षण और व्यावहारिक कौशल','अंग्रेज़ी, डिजिटल कौशल और AI','अभिभावकों, शिक्षकों और वयस्कों के लिए मार्गदर्शन'],
  pathways:'इस विषय के विकल्प',pathSub:'अपनी रुचि का विकल्प चुनें। अगले कदम एक ही जगह मिलेंगे.',back:'सभी विषयों पर वापस',count:'विकल्प',
  next:'आपके अगले कदम',start:'यहाँ से शुरू करें',resources:'उपयोगी आधिकारिक लिंक',more:'अधिक टूल और विवरण',help:'मुझे व्यक्तिगत मदद चाहिए',listen:'मार्गदर्शन सुनें',resolved:'मेरा सवाल हल हो गया',current:'प्रवेश, शुल्क और पात्रता बदल सकती है। आवेदन से पहले आधिकारिक सूचना जाँचें।'
 },
 en:{
  browse:'What would you like help with?',sub:'Choose a topic or ask your question above.',
  descriptions:['School streams, courses and options after class 10 or 12','Explore professions and the skills they require','Entrance examinations and public-sector careers','Colleges, scholarships and overseas study','Farming, agricultural education and modern technology','Starting a business and exploring exports','Jobs, training and practical skills','English, digital skills and AI','Guidance for parents, teachers and adults'],
  pathways:'Explore this topic',pathSub:'Choose the path that fits you. Your next steps will be together in one place.',back:'Back to all topics',count:'pathways',
  next:'Your next steps',start:'Start here',resources:'Useful official links',more:'More tools and details',help:'I need personal guidance',listen:'Listen to this guidance',resolved:'My question is resolved',current:'Admissions, fees and eligibility can change. Check the latest official notice before applying.'
 }
};
const categoryDescriptions=()=>CATEGORY_COPY[language];
const reactRuntime=await import('./assets/react-runtime.mjs?v=20261225-3').catch(()=>null);
const specializedRuntime=await import('./guide-specialized-react.mjs?v=20261226-1').catch(()=>null);
const guideRoots=new WeakMap();
function reactRender(container,element){
 if(!reactRuntime)return false;
 let root=guideRoots.get(container);
 if(!root){root=reactRuntime.createRoot(container);guideRoots.set(container,root);}
 reactRuntime.flushSync(()=>root.render(element));container.dataset.react='guide';return true;
}
function clearDiscovery(container){if(!reactRender(container,null))container.replaceChildren();}
function ReactGroupCards({lang,copy}){
 const e=reactRuntime.React.createElement;
 return GROUPS.map((g,i)=>e('button',{key:g.id,type:'button',className:'category-card',onClick:()=>showGroup(g.id)},e('strong',{className:'category-name'},g.label[lang]),e('span',{className:'category-description'},copy.descriptions[i]),e('span',{className:'category-count'},groupCount(g.id)+' '+copy.count)));
}
function ReactPathwayCards({lang,groupNode}){
 const e=reactRuntime.React.createElement;
 const card=p=>e('button',{key:p.id,type:'button',className:'pathway-card',onClick:()=>selectView(p.id,'overview')},e('strong',{className:'pathway-name'},p.label[lang]),e('span',{className:'pathway-description'},p.overview[lang]),e('span',{className:'pathway-open'},lang==='mr'?'मार्ग पहा →':lang==='hi'?'रास्ता देखें →':'Explore pathway →'));
 return (groupNode?.children??[]).map(n=>n.kind==='leaf'?card(PROFILES.find(p=>p.id===n.profileId)):e('details',{key:n.id,className:'resource-disclosure',style:{gridColumn:'1/-1'}},e('summary',null,n.label[lang]+' · '+n.children.length),e('div',{className:'pathway-grid'},n.children.map(child=>card(PROFILES.find(p=>p.id===child.profileId))))));
}

function renderReactGuidePanel(view){
 if(!reactRuntime||!['overview','step','plan','prepare','process','docs','sources','source','done','help','study','regional','scholarships','fundcompare'].includes(view))return false;
 if(['study','regional','scholarships','fundcompare'].includes(view)&&!specializedRuntime)return false;
 if(view==='source'&&!selectedAnswer()?.sources.some(x=>x.id===sourceId))return false;
 return reactRender(panel,reactRuntime.React.createElement(ReactGuidePanel,{view}));
}
function ReactGuidePanel({view}){
 const {createElement:e,Fragment,useState}=reactRuntime.React;
 const [pdfOpen,setPdfOpen]=useState(false);
 const p=selectedAnswer(),r=selectedRoadmap(),c=categoryDescriptions();
 const btn=(text,fn,klass='',key)=>e('button',{type:'button',className:klass,onClick:fn,key},text);
 const a=(text,url,klass='action',key)=>e('a',{href:url,className:klass,key,...(url.startsWith('https://')?{target:'_blank',rel:'noopener noreferrer'}:{})},text);
 const row=(...children)=>e('div',{className:'row'},...children);
 const vb=(next,klass='',text=null,src=null,key)=>btn(text||viewName(next,src),()=>selectView(selected,next,src),klass,key);
 const finish=()=>{stage='done';renderView()};
 const helpActionsR=()=>row(btn(label('resolved'),finish,'small'),vb('help','small',label('still')));
 const top=(text)=>e(Fragment,null,btn('← '+(selectedGroup?GROUPS.find(g=>g.id===selectedGroup).label[language]:c.back),()=>selectedGroup?showGroup(selectedGroup):showHome(),'back-link'),e('p',{className:'tag'},treeLabel('preview')),e('h2',null,text),selected&&view!=='overview'?vb('overview','small',viewName('overview')):null);
 if(['study','regional','scholarships','fundcompare'].includes(view)){
  const S={studyAnswers,studyShown,regionalFilters,regionalCollege,regionalCutoffs,scholarshipFilters,scholarshipId,loanFilters,fundId,loanCompare,loanCompareIds};
  function change(updates,focus,next){
   ({studyAnswers,studyShown,regionalFilters,regionalCollege,regionalCutoffs,scholarshipFilters,scholarshipId,loanFilters,fundId,loanCompare,loanCompareIds}={...S,...updates});
   if(next)selectView(selected,next);else renderView();
   if(focus)document.getElementById(focus)?.focus();
  }
  return e(specializedRuntime.SpecializedGuide,{React:reactRuntime.React,view,c:{lang:language,selected,S,STUDY_UI,EVIDENCE,REGIONAL_UI,SUPPORT_UI,REGIONS,FIELDS,LEVELS,ROUTES,PORTALS,TYPES,STAGES,DESTINATIONS,SECURITY,GOV_FUNDING,WMS,PROFILES,nextQuestion,priorQuestion,setAnswer,clearAnswerFrom,studyResults,regionalPrefill,scholarshipPrefill,fundingPrefill,findColleges,cutoffsFor,findScholarships,findLoans,change,navigate:selectView,top,help:helpActionsR,vb}});
 }
 if(view==='help'){
  const copy=helpCopy();
  return e(Fragment,null,e('h2',null,label('help')),e('p',null,label('helpintro')),reviewRisk?e('p',{className:'notice'},label('risk')):null,currentRisk?e('p',{className:'notice'},label('safety')):null,
   e('ol',{className:'ticket-steps'},e('li',null,e('h3',null,copy.one),e('p',{className:'smallprint'},copy.oneNote),a(label('form'),FORM,'action primary')),e('li',null,e('h3',null,copy.two),e('p',{className:'smallprint'},copy.twoNote),a(copy.two,WA+'?text='+encodeURIComponent(copy.message)),e('p',{className:'smallprint'},label('whats')))),
   e('p',{className:'smallprint'},copy.receipt),row(btn(label('home'),()=>{showHome();input.focus()},'small')));
 }
 if(view==='done')return e(Fragment,null,e('h2',null,label('done')),row(btn(label('home'),()=>{showHome();groupGrid.querySelector('button')?.focus()},'primary')));
 if(view==='step')return e(Fragment,null,top(viewName('step')),e('p',null,p.action),e('p',{className:'smallprint'},label('reviewed')+': '+p.reviewed),row(vb('prepare','primary',treeLabel('nextSection')+': '+viewName('prepare')),vb('sources')),helpActionsR());
 if(view==='plan')return e(Fragment,null,top(viewName('plan')),e('p',null,treeLabel('planIntro')),e('div',{className:'stage-list'},...['step','prepare','process','docs'].map((v,i)=>vb(v,'stage-link',String(i+1)+'. '+viewName(v),null,v))),helpActionsR());
 if(['prepare','process','docs'].includes(view)){const next={prepare:'process',process:'docs',docs:'sources'}[view];return e(Fragment,null,top(viewName(view)),e('p',null,r[view]),view==='docs'?e('p',{className:'notice'},treeLabel('checklistNote')):null,row(vb(next,'primary',treeLabel('nextSection')+': '+viewName(next))),helpActionsR())}
 if(view==='sources')return e(Fragment,null,top(viewName('sources')),e('p',null,treeLabel('sourceIntro')),e('p',{className:'notice'},label('current')),p.notices.length?e('div',{className:'notice'},e('strong',null,label('notice')),...p.notices.map((n,i)=>e(Fragment,{key:i},e('p',null,n.title[language]+' • '+n.cycle),e('p',{className:'smallprint'},label('deadline')+': '+n.deadline+' | '+label('verified')+': '+n.checked),a(label('official'),n.url)))):null,e('div',{className:'stage-list'},...p.sources.map(s=>vb('source','stage-link',s.name+(s.kind==='external'?' — '+label('external'):''),s.id,s.id))),helpActionsR());
 if(view==='source'){
  const s=p.sources.find(x=>x.id===sourceId),local=PROJECT_DOCS[s.id],pdf=s.kind==='official'&&s.url.startsWith('https://')&&new URL(s.url).pathname.toLowerCase().endsWith('.pdf');
  return e(Fragment,null,top(s.name),local?e(Fragment,null,e('p',{className:'tag'},treeLabel('localDoc')),e('p',{className:'smallprint'},treeLabel('localDocNote')),e(ReactGuideDocument,{markdown:local.markdown}),a(treeLabel('openOriginal'),'https://github.com/kedarmohile/gyansetu/blob/main/'+local.source,'action primary')):e(Fragment,null,e('p',{className:'notice'},s.kind==='external'?treeLabel('externalNote'):treeLabel('officialNote')),e('h3',null,treeLabel('sourceUse')),e('p',null,r.sourceFocus),pdf?e(Fragment,null,e('button',{type:'button',className:'primary',disabled:pdfOpen,onClick:()=>setPdfOpen(true)},treeLabel('pdfPreview')),e('div',{className:'official-pdf-slot'},pdfOpen?e(Fragment,null,e('iframe',{src:s.url,title:s.name,loading:'lazy',referrerPolicy:'no-referrer',sandbox:'allow-same-origin'}),e('p',{className:'smallprint'},treeLabel('pdfFallback'))):null)):null,a(treeLabel('openOriginal'),s.url,'action spaced'+(pdf?'':' primary'))),row(vb('sources','small')),helpActionsR())
 }
 return e(Fragment,null,top(p.title),e('p',{className:'lead-copy'},p.overview),
  e('section',{className:'start-card'},e('span',{className:'eyebrow'},c.start),e('p',null,p.action)),
  e('section',{className:'journey-card'},e('h3',null,c.next),...[r.prepare,r.process,r.docs].map((value,i)=>e('article',{className:'journey-step',key:i},e('span',{className:'step-number'},String(i+1).padStart(2,'0')),e('p',null,value)))),
  a(language==='mr'?'या करिअरचा संपूर्ण प्रवास':language==='hi'?'इस करियर की पूरी यात्रा':'Explore the complete journey','journeys/index.html?path='+encodeURIComponent(selected)+'&lang='+language,'action secondary-action'),
  ['streams','study','careers'].includes(selectedProfile()?.group)||selected==='bsc-agri'?a(language==='mr'?'संपूर्ण शिक्षण खर्च मोजा':language==='hi'?'पढ़ाई का पूरा खर्च निकालें':'Estimate total study cost','fees.html?lang='+language,'action secondary-action'):null,
  STUDY_IDS.includes(selected)?vb('study','secondary-action',STUDY_UI.title[language]):null,selected==='college'?vb('regional','secondary-action'):null,selected==='scholarship'?vb('scholarships','secondary-action'):null,['funding','abroad'].includes(selected)?vb('fundcompare','secondary-action'):null,
  p.sources.length||p.notices.length?e('details',{className:'resource-disclosure'},e('summary',null,c.resources),...p.sources.map(source=>e('div',{className:'resource-row',key:source.id},a(source.name,source.url,'resource-link'),source.kind==='external'?e('span',{className:'smallprint'},language==='mr'?'बाह्य सेवा':language==='hi'?'बाहरी सेवा':'Independent external service'):null)),...p.notices.map((n,i)=>e('div',{className:'resource-row',key:'notice-'+i},e('strong',null,n.title[language]),e('span',{className:'smallprint'},n.cycle+' · '+label('deadline')+': '+n.deadline),a(label('official'),n.url,'resource-link')))):null,
  e('div',{className:'primary-actions'},vb('help','primary',c.help),btn(c.resolved,finish,'quiet-action'),'speechSynthesis' in window?btn(c.listen,()=>{speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(p.title+'. '+p.overview+'. '+p.action);utterance.lang={mr:'mr-IN',hi:'hi-IN',en:'en-IN'}[language];speechSynthesis.speak(utterance)},'listen-action'):null),e('p',{className:'smallprint'},c.current));
}
function ReactGuideDocument({markdown}){
 const e=reactRuntime.React.createElement,lines=markdown.split(/\r?\n/),children=[];let i=0;
 while(i<lines.length){const l=lines[i].trim(),key=i;if(!l){i++;continue}
  if(/^#{1,4}\s/.test(l)){children.push(e('h'+Math.min(5,l.match(/^#+/)[0].length+2),{key},plainInline(l.replace(/^#+\s+/,''))));i++;continue}
  if(l.startsWith('|')){const rows=[];while(i<lines.length&&lines[i].trim().startsWith('|')){const cells=lines[i].trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());if(!cells.every(c=>/^:?-{3,}:?$/.test(c)))rows.push(cells);i++}children.push(e('div',{className:'doc-table-wrap',key},e('table',null,e('thead',null,e('tr',null,...(rows[0]||[]).map((c,j)=>e('th',{key:j},plainInline(c))))),e('tbody',null,...rows.slice(1).map((cells,j)=>e('tr',{key:j},...cells.map((c,k)=>e('td',{key:k},plainInline(c)))))))));continue}
  if(/^[-*]\s/.test(l)){const items=[];while(i<lines.length&&/^[-*]\s/.test(lines[i].trim()))items.push(e('li',{key:i},plainInline(lines[i++].trim().slice(2))));children.push(e('ul',{key},...items));continue}
  children.push(e('p',{key},plainInline(l)));i++;
 }return e('article',{className:'doc-preview'},...children)
}

const groupCount=id=>PROFILES.filter(p=>p.group===id).length;
function mountPanel(){if(panel.parentElement!==discoveryAnswer)discoveryAnswer.append(panel);}
function reset(){mountPanel();const root=guideRoots.get(panel);if(root){root.unmount();guideRoots.delete(panel);delete panel.dataset.react;}panel.replaceChildren();}
function focusPanel(){panel.focus({preventScroll:true});if(mobile.matches)panel.scrollIntoView({block:'start',behavior:'smooth'});}
function title(){
 document.documentElement.lang=language;
 for(const k of ['tag','title','intro','privacy'])document.getElementById(k).textContent=label(k);
 document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
 document.getElementById('search-label').textContent=label('ask');input.placeholder=label('placeholder');
 document.getElementById('search-button').textContent=label('search');document.getElementById('search-privacy').textContent=label('local');
 document.getElementById('tree-title').textContent=treeLabel('treeTitle');
 const c=categoryDescriptions();
 document.getElementById('browse-title').textContent=c.browse;
 document.getElementById('browse-subtitle').textContent=c.sub;
 document.getElementById('back-groups').textContent='← '+c.back;
 document.getElementById('existing-ticket').textContent=label('status');
 const mic=document.getElementById('voice-search');
 if(mic){mic.setAttribute('aria-label',language==='mr'?'प्रश्न बोला':language==='hi'?'अपना सवाल बोलें':'Speak your question');}
}
function showHome(keepResults=false){
 stage='home';selected=null;selectedGroup=null;sourceId=null;reference=null;currentRisk=false;reviewRisk=false;
 discoveryHome.hidden=false;discoveryPaths.hidden=true;discoveryAnswer.hidden=true;
 clearDiscovery(pathwayGrid);clearDiscovery(groupGrid);
 const c=categoryDescriptions();
 if(!reactRuntime||!reactRender(groupGrid,reactRuntime.React.createElement(ReactGroupCards,{lang:language,copy:c}))) GROUPS.forEach((g,i)=>{
  const card=button('',()=>showGroup(g.id),'category-card');
    const name=h('strong',g.label[language],'category-name');
  const desc=h('span',c.descriptions[i],'category-description');
  const foot=h('span',groupCount(g.id)+' '+c.count,'category-count');
  card.append(name,desc,foot);groupGrid.append(card);
 });
 if(!keepResults){clearDiscovery(searchResults);searchMode='';matching=[];directJourney=null;directJourneys=[];}
 resetSupport();studyAnswers={};studyShown=3;regionalCollege=null;regionalCutoffs=false;
}
function showGroup(id){
 const group=GROUPS.find(g=>g.id===id);if(!group)return;
 selectedGroup=id;selected=null;stage='home';
 discoveryHome.hidden=true;discoveryPaths.hidden=false;discoveryAnswer.hidden=true;
 document.getElementById('pathway-title').textContent=group.label[language];
 document.getElementById('pathway-subtitle').textContent=categoryDescriptions().pathSub;
 clearDiscovery(pathwayGrid);
 const groupNode=buildTree().find(n=>n.id==='group-'+id);
 if(reactRuntime&&reactRender(pathwayGrid,reactRuntime.React.createElement(ReactPathwayCards,{lang:language,groupNode})))return;
 const makeCard=p=>{
  const card=button('',()=>selectView(p.id,'overview'),'pathway-card');
  card.append(h('strong',p.label[language],'pathway-name'),h('span',p.overview[language],'pathway-description'),h('span',language==='mr'?'मार्ग पहा →':language==='hi'?'रास्ता देखें →':'Explore pathway →','pathway-open'));
  return card;
 };
 for(const n of groupNode?.children??[]){
  if(n.kind==='leaf'){pathwayGrid.append(makeCard(PROFILES.find(p=>p.id===n.profileId)));continue;}
  const section=h('details',undefined,'resource-disclosure');section.style.gridColumn='1/-1';
  const summary=h('summary',n.label[language]+' · '+n.children.length);section.append(summary);
  const cards=h('div',undefined,'pathway-grid');
  for(const child of n.children)cards.append(makeCard(PROFILES.find(p=>p.id===child.profileId)));
  section.append(cards);pathwayGrid.append(section);
 }
}
function unknownSearchHelp(){selected=null;selectedGroup=null;stage='help';reference=null;currentRisk=false;reviewRisk=false;discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=false;showHelp(false);}
const exactJourneyLink=(journey=directJourney)=>journey?(journey.href?journey.href+'?lang='+encodeURIComponent(language):'journeys/index.html?path='+encodeURIComponent(journey.id)+'&lang='+encodeURIComponent(language)):null;
const resourceTitle=()=>({en:'Open the matching resource',mr:'संबंधित साधन उघडा',hi:'संबंधित साधन खोलें'}[language]);
const exactJourneyTitle=()=>directJourney?.href?resourceTitle():({en:'Explore exact career journey',mr:'या करिअरचा संपूर्ण प्रवास पाहा',hi:'इस करियर की पूरी यात्रा देखें'}[language]);
const comparisonTitle=()=>directJourneys.some(j=>j.href)?({en:'Choose a relevant resource',mr:'योग्य साधन निवडा',hi:'उपयुक्त साधन चुनें'}[language]):({en:"Compare these pathways",mr:"या मार्गांची तुलना करा",hi:"इन रास्तों की तुलना करें"}[language]);
function ReactSearchResults(){
 const {createElement:e,Fragment}=reactRuntime.React;
 if(searchMode==='direct'&&directJourney)return e(Fragment,null,e('h3',null,exactJourneyTitle()),e('a',{className:'action',href:exactJourneyLink()},directJourney.label[language]),e('button',{type:'button',className:'small',onClick:unknownSearchHelp},label('still')));
 if(searchMode==='direct-options')return e(Fragment,null,e('h3',null,comparisonTitle()),e('div',{className:'search-match-list'},...directJourneys.map(j=>e('a',{key:j.id,className:'action',href:exactJourneyLink(j)},j.label[language])),...matching.map(id=>{const p=PROFILES.find(x=>x.id===id);return e('button',{key:id,type:'button',className:'search-match',onClick:()=>selectView(id,'overview')},e('strong',null,p.label[language]),e('span',null,p.overview[language]))})),e('button',{type:'button',className:'small',onClick:unknownSearchHelp},label('still')));
 if(searchMode==='matches'&&matching.length)return e(Fragment,null,e('h3',null,label('choose')),e('div',{className:'search-match-list'},...matching.map(id=>{const p=PROFILES.find(x=>x.id===id);return e('button',{key:id,type:'button',className:'search-match',onClick:()=>selectView(id,'overview')},e('strong',null,p.label[language]),e('span',null,p.overview[language]))})));
 if(searchMode==='unknown')return e(Fragment,null,e('p',{className:'notice'},label('unknown')),e('button',{type:'button',className:'small',onClick:unknownSearchHelp},label('still')));
 return null;
}
function renderSearchResults(){
 if(reactRuntime&&reactRender(searchResults,reactRuntime.React.createElement(ReactSearchResults)))return;
 searchResults.replaceChildren();
 if(searchMode==='direct'&&directJourney){
  searchResults.append(h('h3',exactJourneyTitle()),link(directJourney.label[language],exactJourneyLink(),'action'),button(label('still'),unknownSearchHelp,'small'));return;
 }
 if(searchMode==='direct-options'){
  const list=h('div',undefined,'search-match-list');
  directJourneys.forEach(j=>list.append(link(j.label[language],exactJourneyLink(j),'action')));
  matching.forEach(id=>{const p=PROFILES.find(x=>x.id===id);const b=button('',()=>selectView(id,'overview'),'search-match');b.append(h('strong',p.label[language]),h('span',p.overview[language]));list.append(b);});
  searchResults.append(h('h3',comparisonTitle()),list,button(label('still'),unknownSearchHelp,'small'));return;
 }
 if(searchMode==='matches'&&matching.length){
  searchResults.append(h('h3',label('choose')));
  const list=h('div',undefined,'search-match-list');
  matching.forEach(id=>{const p=PROFILES.find(x=>x.id===id);const b=button('',()=>selectView(id,'overview'),'search-match');b.append(h('strong',p.label[language]),h('span',p.overview[language]));list.append(b);});
  searchResults.append(list);
 }else if(searchMode==='unknown'){
  searchResults.append(h('p',label('unknown'),'notice'),button(label('still'),unknownSearchHelp,'small'));
 }
}
function runSearch(){
 const query=input.value.trim();if(!query)return;
 const result=routeQuery(query);clearDiscovery(searchResults);input.blur();directJourney=null;directJourneys=[];matching=[];searchMode='';
 if(result.mode==='review'){
  selected=null;currentRisk=result.flags.includes('safety-critical');reviewRisk=true;stage='help';
  discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=false;showHelp(true);return;
 }
 if(result.mode==='direct'){
  directJourney=result.journey;matching=[];searchMode='direct';
  discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=true;renderSearchResults();return;
 }
 if(result.mode==='direct-options'){
  directJourneys=result.journeys;matching=result.matches.map(p=>p.id);searchMode='direct-options';
  discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=true;renderSearchResults();return;
 }
 if(result.mode==='select'){
  matching=result.matches.map(p=>p.id);
  if(matching.length===1){selectView(matching[0],'overview');return;}
  discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=true;
  searchMode='matches';renderSearchResults();return;
 }
 discoveryHome.hidden=false;discoveryPaths.hidden=true;discoveryAnswer.hidden=true;
 searchMode='unknown';renderSearchResults();
}
function selectView(id,view='overview',src=null){
 if(!PROFILES.some(p=>p.id===id))return;
 const changed=selected!==id;
 selected=id;selectedGroup=PROFILES.find(p=>p.id===id).group;stage=view;sourceId=src;currentRisk=false;reviewRisk=false;
 discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=false;
 if(changed){resetSupport();reference=null;studyAnswers={};studyShown=3;regionalCollege=null;regionalCutoffs=false;regionalFilters={region:'all',field:'all',level:'all'};}
 renderView();
}
function topTitle(text){
 const back=button('← '+(selectedGroup?GROUPS.find(g=>g.id===selectedGroup).label[language]:categoryDescriptions().back),()=>selectedGroup?showGroup(selectedGroup):showHome(),'back-link');
 panel.append(back,h('p',treeLabel('preview'),'tag'),h('h2',text));
 if(selected&&stage!=='overview')panel.append(viewButton('overview','small',viewName('overview')));
}
function showOverview(){
 const p=selectedAnswer(),r=selectedRoadmap(),c=categoryDescriptions();
 topTitle(p.title);
 panel.append(h('p',p.overview,'lead-copy'));
 const start=h('section',undefined,'start-card');
 start.append(h('span',c.start,'eyebrow'),h('p',p.action));
 panel.append(start);
 const journey=h('section',undefined,'journey-card');journey.append(h('h3',c.next));
 for(const [i,value] of [r.prepare,r.process,r.docs].entries()){
  const item=h('article',undefined,'journey-step');
  item.append(h('span',String(i+1).padStart(2,'0'),'step-number'),h('p',value));
  journey.append(item);
 }
 panel.append(journey);
 panel.append(link(language==='mr'?'या करिअरचा संपूर्ण प्रवास':language==='hi'?'इस करियर की पूरी यात्रा':'Explore the complete journey','journeys/index.html?path='+encodeURIComponent(selected)+'&lang='+language,'action secondary-action'));
 if(['streams','study','careers'].includes(selectedProfile()?.group)||selected==='bsc-agri')panel.append(link(language==='mr'?'संपूर्ण शिक्षण खर्च मोजा':language==='hi'?'पढ़ाई का पूरा खर्च निकालें':'Estimate total study cost','fees.html?lang='+language,'action secondary-action'));
 if(STUDY_IDS.includes(selected))panel.append(viewButton('study','secondary-action',STUDY_UI.title[language]));
 if(selected==='college')panel.append(viewButton('regional','secondary-action'));
 if(selected==='scholarship')panel.append(viewButton('scholarships','secondary-action'));
 if(['funding','abroad'].includes(selected))panel.append(viewButton('fundcompare','secondary-action'));
 if(p.sources.length||p.notices.length){
  const details=h('details',undefined,'resource-disclosure'),summary=h('summary',c.resources);
  details.append(summary);
  for(const source of p.sources){
   const item=h('div',undefined,'resource-row');
   item.append(link(source.name,source.url,'resource-link'));
   if(source.kind==='external')item.append(h('span',language==='mr'?'बाह्य सेवा':language==='hi'?'बाहरी सेवा':'Independent external service','smallprint'));
   details.append(item);
  }
  for(const n of p.notices){const item=h('div',undefined,'resource-row');item.append(h('strong',n.title[language]),h('span',n.cycle+' · '+label('deadline')+': '+n.deadline,'smallprint'),link(label('official'),n.url,'resource-link'));details.append(item);}
  panel.append(details);
 }
 const actions=h('div',undefined,'primary-actions');
 actions.append(viewButton('help','primary',c.help));
 actions.append(button(c.resolved,()=>{stage='done';renderView()},'quiet-action'));
 if('speechSynthesis' in window){const listen=button(c.listen,()=>{speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(p.title+'. '+p.overview+'. '+p.action);utterance.lang={mr:'mr-IN',hi:'hi-IN',en:'en-IN'}[language];speechSynthesis.speak(utterance);},'listen-action');actions.append(listen);}
 panel.append(actions,h('p',c.current,'smallprint'));
}
function languageChange(){
 title();
 if(stage==='home'){if(selectedGroup)showGroup(selectedGroup);else showHome(true);}
 else if(stage==='help'||selected){discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=false;renderView();}
 renderSearchResults();
}

const voiceButton=document.getElementById('voice-search');
const voice=createVoiceSearch({
 Recognition:window.SpeechRecognition||window.webkitSpeechRecognition,
 getLanguage:()=>language,
 onState:({message,label,supported,listening})=>{
  voiceStatus.textContent=message;
  voiceButton.hidden=!supported;voiceButton.setAttribute('aria-label',label);
  voiceButton.setAttribute('aria-pressed',String(listening));voiceButton.title=label;
  voiceButton.textContent=listening?'■':'🎙';
 },
 onTranscript:text=>{input.value=text;input.focus();}
});
voiceButton.addEventListener('click',()=>voice.start());
input.addEventListener('input',()=>{if(voice.isListening())voice.cancel();});
window.addEventListener('pagehide',()=>{if(voice.isListening())voice.cancel();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&voice.isListening())voice.cancel();});
document.getElementById('back-groups').addEventListener('click',()=>showHome());

document.getElementById('search-form').addEventListener('submit',e=>{e.preventDefault();if(voice.isListening())voice.cancel();runSearch()});
document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{language=b.dataset.language;languageChange();voice.syncLocale()}));
title();voice.syncLocale();mountPanel();showHome();
const topic=P.get('topic');if(GROUPS.some(g=>g.id===topic))showGroup(topic);
// The static controls stay disabled until the submit handler and initial view are ready.
// Both React and legacy rendering arrive here; never submit a raw native search form.
input.disabled=false;document.getElementById('search-button').disabled=false;
