import {GROUPS,PROFILES,routeQuery,profileAnswer,makeReference} from './knowledge/engine.mjs';
import {buildPreviewTree,pathForNode,pathwayCount,contentId} from './knowledge/tree.mjs?v=support1';
import {roadmapFor} from './knowledge/roadmaps.mjs';
import {PROJECT_DOCS} from './knowledge/project-docs.mjs';
import {STUDY_IDS, UI as STUDY_UI, EVIDENCE, nextQuestion, priorQuestion, setAnswer, clearAnswerFrom, studyResults} from './knowledge/enrichment/study/navigator.mjs';
import {REGIONS,FIELDS,LEVELS,REGIONAL_UI,ROUTES,findColleges,cutoffsFor,regionalPrefill} from './knowledge/enrichment/study/regional.mjs?v=regional1';
import {SCHOLARSHIPS,LOANS,GOV_FUNDING,WMS,PORTALS,TYPES,STAGES,DESTINATIONS,SECURITY,SUPPORT_UI,findScholarships,findLoans,scholarshipPrefill,fundingPrefill} from './knowledge/enrichment/study/support.mjs?v=support1';
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSe8-yzFHXEVbV2689N3s71jBNtrsKa7MRDZXjL33JkNeVCfKQ/viewform';
const WA='https://wa.me/12622196714';
const P=new URLSearchParams(location.search), panel=document.querySelector('#panel');
const T={
 mr:{tag:'ज्ञान, संधी आणि प्रगती.',title:'तुम्हाला कोणते मार्गदर्शन हवे?',intro:'एक पर्याय निवडा किंवा तुमचा प्रश्न लिहा. प्रत्येक वेळी एक छोटे, व्यावहारिक पाऊल.',ask:'तुमचा प्रश्न (खाजगी माहिती नको)',placeholder:'उदा. मला पायलट व्हायचे आहे',search:'पर्याय शोधा',categories:'विषय निवडा',privacy:'१८ वर्षांखालील विद्यार्थी पालक किंवा शिक्षकांच्या मदतीने संपर्क साधा. ओळखपत्र, पूर्ण पत्ता, बँक तपशील किंवा पैसे पाठवू नका. प्रश्नाचा शोध तुमच्या उपकरणावरच होतो. बाह्य दुवे स्वतंत्र आहेत.',back:'मागे',home:'दुसरा विषय',choose:'तुम्हाला यापैकी कोणता विषय अभिप्रेत आहे?',unknown:'तुमचा प्रश्न थोडा वेगळ्या शब्दांत विचारा किंवा विषय निवडा. उदा. डॉक्टर, माती परीक्षण, निर्यात.',overview:'मार्ग समजून घ्या',next:'आता पुढचे पाऊल काय?',sources:'अधिकृत माहिती / सध्याच्या तारखा',step:'आजचे पुढचे पाऊल',reviewed:'सामान्य मार्गदर्शनाचा आढावा',current:'अर्ज, रिक्त जागा, शुल्क आणि पात्रता बदलतात. सध्याची अधिकृत सूचना तपासा. ही थेट अद्ययावत सेवा नाही.',related:'इतर पर्याय पाहा',resolved:'माझा प्रश्न सुटला',still:'अजून मदत हवी आहे',done:'छान! तुमच्या पुढच्या पावलासाठी शुभेच्छा. आणखी विषय पाहू शकता.',help:'आणखी वैयक्तिक मार्गदर्शन',helpintro:'उत्तर अपुरे असेल तर खाजगी विनंती नोंदवा. संदर्भ क्रमांक तयार झाला आहे; फॉर्म यशस्वीरीत्या पाठवल्यानंतरच तिकीट नोंदले जाईल.',copy:'संदर्भ व विषय कॉपी करा',copied:'कॉपी झाले. फॉर्मच्या प्रश्नात पेस्ट करा.',form:'खाजगी फॉर्ममध्ये विनंती नोंदवा',wa:'फॉर्म पाठवल्यानंतर WhatsApp वर संदर्भ द्या',whats:'WhatsApp वर सध्या उत्तरे तपासून पाठवली जातात. फॉर्म नोंदविल्याशिवाय WhatsApp संदेश आपोआप तिकीट होत नाही.',reference:'संदर्भ क्रमांक:',safety:'जर तातडीची किंवा सुरक्षिततेची समस्या असेल तर स्थानिक पात्र व्यावसायिक किंवा आपत्कालीन मदत घ्या. इथे संवेदनशील माहिती पाठवू नका.',risk:'या प्रश्नाला विशेष काळजी आवश्यक आहे. खाजगी तपशील लिहू नका.',notice:'साठवलेली अधिकृत सूचना (अद्ययावत सूचना पुन्हा तपासा)',deadline:'प्रकाशित अंतिम तारीख',verified:'तपासले',ticketmsg:'माझा ज्ञानसेतू संदर्भ',skip:'सर्व विषय',status:'आधी अर्ज केला आहे? WhatsApp वर तोच संदर्भ द्या.',official:'अधिकृत दुवे',external:'ऐच्छिक बाह्य सेवा',local:'केवळ उपकरणावर; लिहिलेला प्रश्न साठवला किंवा पाठवला जात नाही.',retry:'प्रश्न पुन्हा लिहा'},
 hi:{tag:'ज्ञान, अवसर और प्रगति।',title:'आपको किस विषय में मार्गदर्शन चाहिए?',intro:'एक विकल्प चुनें या अपना सवाल लिखें। हर बार एक छोटा, व्यावहारिक कदम।',ask:'अपना सवाल (निजी जानकारी न लिखें)',placeholder:'जैसे मैं पायलट बनना चाहता हूँ',search:'विकल्प खोजें',categories:'विषय चुनें',privacy:'18 वर्ष से कम आयु के विद्यार्थी माता-पिता या शिक्षक की मदद से संपर्क करें। पहचान पत्र, पूरा पता, बैंक विवरण या पैसे न भेजें। सवाल का खोज कार्य आपके उपकरण पर होता है। बाहरी लिंक स्वतंत्र हैं।',back:'पीछे',home:'दूसरा विषय',choose:'इनमें से कौन सा विषय है?',unknown:'सवाल दूसरे शब्दों में लिखें या विषय चुनें। जैसे डॉक्टर, मिट्टी की जाँच, निर्यात।',overview:'रास्ता समझें',next:'अब अगला कदम क्या है?',sources:'आधिकारिक जानकारी / वर्तमान तारीखें',step:'आज का अगला कदम',reviewed:'सामान्य मार्गदर्शन की समीक्षा',current:'आवेदन, रिक्तियाँ, फीस और पात्रता बदलती हैं। वर्तमान आधिकारिक सूचना देखें। यह लाइव अपडेट सेवा नहीं है।',related:'अन्य विकल्प देखें',resolved:'मेरा सवाल हल हुआ',still:'और मदद चाहिए',done:'बहुत अच्छा! आपके अगले कदम के लिए शुभकामनाएँ। अन्य विषय देख सकते हैं।',help:'अधिक व्यक्तिगत मार्गदर्शन',helpintro:'उत्तर अधूरा हो तो निजी अनुरोध दर्ज करें। संदर्भ संख्या बनी है; फ़ॉर्म सफलतापूर्वक भेजने के बाद ही टिकट दर्ज होगा।',copy:'संदर्भ और विषय कॉपी करें',copied:'कॉपी हुआ। फ़ॉर्म में सवाल के स्थान पर पेस्ट करें।',form:'निजी फ़ॉर्म में अनुरोध दर्ज करें',wa:'फ़ॉर्म भेजने के बाद WhatsApp पर संदर्भ दें',whats:'WhatsApp पर अभी उत्तर समीक्षा के बाद भेजे जाते हैं। फ़ॉर्म दर्ज किए बिना WhatsApp का संदेश स्वतः टिकट नहीं बनता।',reference:'संदर्भ संख्या:',safety:'यदि तत्काल या सुरक्षा संबंधी समस्या है तो स्थानीय योग्य पेशेवर या आपातकालीन मदद लें। यहाँ संवेदनशील जानकारी न भेजें।',risk:'इस सवाल में विशेष सावधानी आवश्यक है। निजी विवरण न लिखें।',notice:'संग्रहीत आधिकारिक सूचना (वर्तमान सूचना फिर जाँचें)',deadline:'प्रकाशित अंतिम तारीख',verified:'जाँचा गया',ticketmsg:'मेरा ज्ञानसेतू संदर्भ',skip:'सभी विषय',status:'पहले आवेदन किया है? WhatsApp पर वही संदर्भ दें।',official:'आधिकारिक लिंक',external:'वैकल्पिक बाहरी सेवा',local:'केवल आपके उपकरण पर; लिखा सवाल न सहेजा जाता है न भेजा जाता है।',retry:'सवाल फिर लिखें'},
 en:{tag:'Knowledge, Opportunity and Progress.',title:'What would you like guidance on?',intro:'Choose a topic or type your question. Take one practical step at a time.',ask:'Your question (no private information)',placeholder:'For example, how can I become a pilot?',search:'Find options',categories:'Choose a topic',privacy:'Students under 18 should contact us with a parent, guardian or teacher. Do not share ID documents, full addresses, banking details or money. Search runs locally on your device. External links are independent.',back:'Back',home:'Another topic',choose:'Which topic did you mean?',unknown:'Try describing the topic differently or choose a category, for example doctor, soil testing or exports.',overview:'Understand the pathway',next:'What should I do next?',sources:'Official information / current notices',step:'Your next step today',reviewed:'General guidance reviewed',current:'Application dates, vacancies, fees and eligibility change. Verify the latest official notice; this is not a live update service.',related:'Explore other options',resolved:'My question is resolved',still:'I still need help',done:'Good! You can take the next step or explore another topic.',help:'More personalized guidance',helpintro:'If your question remains unanswered, register a private request. Your reference is created below, but a ticket is registered only after the form is successfully submitted.',copy:'Copy reference and topic',copied:'Copied. Paste it in the question field of the form.',form:'Register request in the private form',wa:'After submitting the form, send the reference on WhatsApp',whats:'WhatsApp replies are manually reviewed for now. WhatsApp messages alone do not automatically create tickets.',reference:'Reference number:',safety:'For urgent or safety-related concerns, seek local qualified or emergency help. Do not send sensitive information here.',risk:'This question needs special care. Do not enter private details.',notice:'Cached official notice (verify the current notice again)',deadline:'Published closing date',verified:'Checked',ticketmsg:'My GyanSetu reference',skip:'All topics',status:'Already submitted? Send the same reference on WhatsApp.',official:'Official links',external:'Optional external service',local:'Search stays on your device; the question you type is neither saved nor sent.',retry:'Try another question'}
};
const TREE_COPY={
  mr:{treeTitle:'संधींचा मार्ग शोधा',instruction:'+ दाबून शाखा उघडा. उजवीकडे मार्गदर्शन किंवा संदर्भ पहा.',instructionMobile:'+ दाबून शाखा उघडा. निवडलेल्या विषयाखाली माहिती दिसेल.',collapse:'सर्व बंद करा',welcome:'एका विषयापासून सुरुवात करा',welcomeText:'+ शाखा उघडा, अभ्यासक्रम किंवा व्यवसाय निवडा. कृती आराखडा आणि कागदपत्रांची माहिती इथे दिसेल.',planIntro:'प्रत्येक टप्पा स्वतंत्रपणे उघडा आणि एक छोटे पाऊल पूर्ण करा.',preview:'मार्गदर्शनाचा आढावा',sourceIntro:'संदर्भांची माहिती इथे वाचा. अद्ययावत सूचना मूळ अधिकृत संकेतस्थळावर तपासा.',sourceUse:'या संदर्भात काय तपासावे?',openOriginal:'मूळ संदर्भ उघडा ↗',pdfPreview:'मूळ PDF इथे पहा',pdfFallback:'PDF न दिसल्यास मूळ दुवा उघडा.',localDoc:'ज्ञानसेतूचे मूळ प्रकाशित दस्तऐवज',localDocNote:'मूळ दस्तऐवज इंग्रजीत आहे; हा दस्तऐवज इथे वाचता येतो.',officialNote:'हा अधिकृत संदर्भाचा मार्गदर्शक आढावा आहे; मूळ अधिकृत दस्तऐवजाची प्रत किंवा सध्याच्या पात्रतेची हमी नाही.',externalNote:'ही स्वतंत्र ऐच्छिक बाह्य सेवा आहे. अटी स्वतंत्रपणे तपासा; वैयक्तिक माहिती पाठवली जात नाही.',checklistNote:'ही तयारीची यादी आहे, अधिकृत किंवा अंतिम कागदपत्रांची यादी नाही. सध्याची यादी अधिकृत संकेतस्थळावर तपासा.',nextSection:'पुढील टप्पा',readPreview:'आढावा पहा',selected:'निवडलेला मार्ग'},
  hi:{treeTitle:'अवसरों का रास्ता खोजें',instruction:'+ दबाकर शाखा खोलें। दाईं ओर मार्गदर्शन या स्रोत देखें।',instructionMobile:'+ दबाकर शाखा खोलें। चुने हुए विषय के नीचे जानकारी दिखेगी।',collapse:'सब बंद करें',welcome:'किसी एक विषय से शुरू करें',welcomeText:'+ शाखा खोलें, पाठ्यक्रम या पेशा चुनें। कार्य योजना और दस्तावेज़ की जानकारी यहाँ दिखेगी।',planIntro:'हर चरण अलग से खोलें और एक छोटा कदम पूरा करें।',preview:'मार्गदर्शन का अवलोकन',sourceIntro:'स्रोत का विवरण यहाँ पढ़ें। वर्तमान सूचना मूल आधिकारिक वेबसाइट पर जाँचें।',sourceUse:'इस स्रोत में क्या जाँचें?',openOriginal:'मूल स्रोत खोलें ↗',pdfPreview:'मूल PDF यहाँ देखें',pdfFallback:'PDF न दिखे तो मूल लिंक खोलें।',localDoc:'ज्ञानसेतु का मूल प्रकाशित दस्तावेज़',localDocNote:'मूल दस्तावेज़ अंग्रेज़ी में है; इसे यहाँ पढ़ सकते हैं।',officialNote:'यह आधिकारिक स्रोत का मार्गदर्शक अवलोकन है; मूल दस्तावेज़ की प्रति या वर्तमान पात्रता की गारंटी नहीं।',externalNote:'यह स्वतंत्र वैकल्पिक बाहरी सेवा है। शर्तें स्वतंत्र रूप से जाँचें; निजी जानकारी यहाँ से नहीं भेजी जाती।',checklistNote:'यह तैयारी की सूची है, आधिकारिक या अंतिम दस्तावेज़ सूची नहीं। वर्तमान सूची आधिकारिक वेबसाइट पर देखें।',nextSection:'अगला चरण',readPreview:'अवलोकन देखें',selected:'चुना हुआ रास्ता'},
  en:{treeTitle:'Explore opportunities',instruction:'Tap + to expand a branch. Guidance and document previews appear on the right.',instructionMobile:'Tap + to expand a branch. Previews appear beneath the selected topic.',collapse:'Collapse all',welcome:'Start with any topic',welcomeText:'Open a + branch and choose a pathway. Its action plan, checklists and reference previews will appear here.',planIntro:'Open each stage separately and complete one practical step at a time.',preview:'Guidance preview',sourceIntro:'Preview the purpose of each reference here; check the original official site for current information.',sourceUse:'What to check in this reference',openOriginal:'Open original reference ↗',pdfPreview:'Preview original PDF here',pdfFallback:'If the original PDF cannot be displayed, open the original reference.',localDoc:'GyanSetu published document',localDocNote:'Read the original English project document directly here.',officialNote:'This is a guidance overview of the official reference, not a copy of the original document or a guarantee of current eligibility.',externalNote:'This is an independent optional external service. Verify its terms; we do not send personal data to it.',checklistNote:'This is a preparation checklist, not an official or final list of required documents. Verify the current checklist with the relevant authority.',nextSection:'Next stage',readPreview:'Preview',selected:'Selected pathway'}
};
const tree=buildPreviewTree(),treeRoot=document.getElementById('topic-tree'),searchResults=document.getElementById('search-results'),input=document.getElementById('q'),desktopSlot=document.getElementById('desktop-panel-slot'),mobileSlot=document.getElementById('mobile-panel-slot'),mobile=matchMedia('(max-width: 760px)');
let language=['mr','hi','en'].includes(P.get('lang'))?P.get('lang'):'mr',selected=null,stage='home',sourceId=null,reference=null,currentRisk=false,reviewRisk=false,matching=[],searchMode='';
let studyAnswers={},studyShown=3;
let scholarshipFilters={stage:'all',type:'all'},scholarshipId=null,loanFilters={where:'all',security:'all'},fundId=null,loanCompare=false,loanCompareIds=[];
function resetSupport(){scholarshipFilters={stage:'all',type:'all'};scholarshipId=null;loanFilters={where:'all',security:'all'};fundId=null;loanCompare=false;loanCompareIds=[];}
let regionalFilters={region:'all',field:'all',level:'all'},regionalCollege=null,regionalCutoffs=false;
const branches=new Map(),items=new Map(),profileSummaries=new Map();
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
function title(){
  document.documentElement.lang=language;
  for(const k of ['tag','title','intro','privacy'])document.getElementById(k).textContent=label(k);
  document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
  document.getElementById('search-label').textContent=label('ask');input.placeholder=label('placeholder');
  document.getElementById('search-button').textContent=label('search');document.getElementById('search-privacy').textContent=label('local');
  document.getElementById('tree-title').textContent=treeLabel('treeTitle');document.getElementById('tree-instruction').textContent=treeLabel(mobile.matches?'instructionMobile':'instruction');document.getElementById('collapse-all').textContent=treeLabel('collapse');
  document.getElementById('existing-ticket').textContent=label('status');
}
function mountPanel(){
  const slot=mobile.matches?(selected&&stage!=='home'?items.get(viewId())?.slot||mobileSlot:mobileSlot):desktopSlot;
  if(panel.parentElement!==slot)slot.append(panel);
  panel.classList.toggle('empty-panel',stage==='home');
}
function drawTree(){
  const opened=new Set([...branches].filter(([,el])=>el.open).map(([id])=>id));
  desktopSlot.append(panel);branches.clear();items.clear();profileSummaries.clear();treeRoot.replaceChildren();
  function node(n){
    // Pathways are selectable destinations, not expandable administrative folders.
    if(n.kind==='profile'){
      const item=h('div',undefined,'leaf-item');
      const b=button(n.label[language],()=>selectView(n.profileId,'overview'),'tree-leaf profile-choice');
      b.setAttribute('aria-label',n.label[language]);
      b.setAttribute('aria-current',String(n.profileId===selected));
      b.classList.toggle('match',matching.includes(n.profileId));
      profileSummaries.set(n.profileId,b);
      item.append(b);
      return item;
    }
    if(n.kind==='content'){
      const item=h('div',undefined,'leaf-item'),b=button(n.label[language],()=>selectView(n.profileId,n.view,n.sourceId),'tree-leaf'),slot=h('div',undefined,'leaf-answer');
      b.setAttribute('aria-label',n.label[language]);b.setAttribute('aria-current',String(n.id===viewId()));b.setAttribute('aria-controls','panel');
      b.dataset.view=n.view;b.dataset.profile=n.profileId;
      item.append(b,slot);items.set(n.id,{button:b,slot});return item;
    }
    const d=h('details',undefined,'tree-branch'+(n.kind==='profile'?' profile-branch':n.kind==='section'?' preview-section':'')),s=h('summary'),icon=h('span',undefined,'branch-toggle'),name=h('span',n.label[language],'branch-name');
    icon.setAttribute('aria-hidden','true');s.append(icon,name);
    if(n.kind==='branch'){const count=h('span',String(pathwayCount(n)),'branch-count');count.setAttribute('aria-hidden','true');s.append(count)}
    d.append(s);
    if(n.kind==='profile'){
      profileSummaries.set(n.profileId,s);s.classList.toggle('match',matching.includes(n.profileId));
      s.classList.toggle('profile-active',n.profileId===selected);
      // Native disclosure toggles first. Programmatic openPath changes no preview.
      s.addEventListener('click',()=>{const opening=!d.open;if(opening)setTimeout(()=>{if(d.open)selectView(n.profileId,'overview')},0)});
    }
    if(n.kind==='section'){
      const slot=h('div',undefined,'leaf-answer');d.append(slot);items.set(n.id,{button:s,slot});
      s.addEventListener('click',()=>{const opening=!d.open;if(opening)setTimeout(()=>{if(d.open)selectView(n.profileId,n.view)},0)});
    }
    const children=h('div',undefined,'branch-children');children.append(...n.children.map(node));d.append(children);
    d.open=opened.has(n.id);branches.set(n.id,d);return d;
  }
  treeRoot.append(...tree.map(node));mountPanel();
}
function openPath(id,openLast=true){
 const path=pathForNode(tree,id);
 for(const n of (openLast?path:path.slice(0,-1))){const d=branches.get(n.id);if(d)d.open=true;}
}
function markSelection(){
  for(const [id,el] of items){el.button.setAttribute('aria-current',String(id===viewId()));el.button.classList.toggle('active-preview',id===viewId());}
  for(const [id,s] of profileSummaries){s.classList.toggle('profile-active',id===selected);s.classList.toggle('match',matching.includes(id));}
  if(selected)openPath(viewId()||'profile-'+selected);mountPanel();
}
function reset(){
  markSelection();panel.replaceChildren();
  if(selected){const path=pathForNode(tree,viewId()||'profile-'+selected).map(n=>n.label[language]);if(path.length)panel.append(h('p',path.join(' › '),'breadcrumb'));}
}
function focusPanel(){
 if(panel.getBoundingClientRect().height){panel.focus({preventScroll:true});panel.scrollTop=0;if(mobile.matches)panel.scrollIntoView({block:'nearest'});}
}
function clearSearch(){matching=[];searchMode='';searchResults.replaceChildren();}
function showHome(keepResults=false){
  stage='home';selected=null;sourceId=null;reference=null;currentRisk=false;reviewRisk=false;
  if(!keepResults){ resetSupport();clearSearch();studyAnswers={};studyShown=3;regionalCollege=null;regionalCutoffs=false;regionalFilters={region:'all',field:'all',level:'all'}; }reset();const icon=h('div','+','welcome-icon');icon.setAttribute('aria-hidden','true');
  panel.append(icon,h('h2',treeLabel('welcome')),h('p',treeLabel('welcomeText'),'overview-note'));
}
function renderSearchResults(){
  searchResults.replaceChildren();
  if(searchMode==='matches'){
    searchResults.append(h('h3',label('choose')),row(...matching.map(id=>{const p=PROFILES.find(x=>x.id===id);return button(p.label[language],()=>selectView(id,'overview'),'small')})));
  }else if(searchMode==='unknown'){
    searchResults.append(h('p',label('unknown'),'notice'),button(label('still'),()=>{selected=null;stage='help';showHelp(false);},'small'));
  }
}
function runSearch(){
  const query=input.value;input.value='';const result=routeQuery(query);showHome();
  if(result.mode==='review'){currentRisk=result.flags.includes('safety-critical');reviewRisk=true;stage='help';showHelp(true);return;}
  if(result.mode==='select'){
    matching=result.matches.map(p=>p.id);
    if(matching.length===1){selectView(matching[0],'overview');return;}
    searchMode='matches';for(const id of matching)openPath('profile-'+id,false);markSelection();renderSearchResults();return;
  }
  searchMode='unknown';renderSearchResults();
}
function selectView(id,view='overview',src=null){
  if(!PROFILES.some(p=>p.id===id))return;
  if(!pathForNode(tree,contentId(id,view,src)).length)return;
  if(selected!==id){resetSupport();reference=null;studyAnswers={};studyShown=3;regionalCollege=null;regionalCutoffs=false;regionalFilters={region:'all',field:'all',level:'all'};}
  selected=id;stage=view;sourceId=src;currentRisk=false;reviewRisk=false;renderView();
}
function viewButton(view,klass='',text=null,src=null){return button(text||viewName(view,src),()=>selectView(selected,view,src),klass);}
function helpActions(){return row(button(label('resolved'),()=>{stage='done';renderView()},'small'),viewButton('help','small',label('still')));}
function topTitle(text){panel.append(h('p',treeLabel('preview'),'tag'),h('h2',text));}
function showOverview(){
 const p=selectedAnswer(),r=selectedRoadmap();
 topTitle(p.title);
 panel.append(h('p',p.overview));
 const labels={
  mr:{next:'तुमची पुढची पावले',prepare:'१. तयारी करा',process:'२. पर्याय तपासा',docs:'३. आवश्यक माहिती तयार ठेवा',resources:'उपयुक्त दुवे',help:'वैयक्तिक मदत हवी आहे',resolved:'माझा प्रश्न सुटला',current:'प्रवेश, शुल्क व पात्रतेची माहिती बदलू शकते. अर्ज करण्यापूर्वी अधिकृत संकेतस्थळ तपासा.'},
  hi:{next:'आपके अगले कदम',prepare:'१. तैयारी करें',process:'२. विकल्प जाँचें',docs:'३. आवश्यक जानकारी तैयार रखें',resources:'उपयोगी लिंक',help:'मुझे व्यक्तिगत मदद चाहिए',resolved:'मेरा सवाल हल हो गया',current:'प्रवेश, शुल्क और पात्रता बदल सकती है। आवेदन से पहले आधिकारिक वेबसाइट जाँचें।'},
  en:{next:'Your next steps',prepare:'1. Get prepared',process:'2. Compare your options',docs:'3. Keep the required information ready',resources:'Useful links',help:'I need personal help',resolved:'My question is resolved',current:'Admissions, fees and eligibility can change. Check the official website before applying.'}
 }[language];
 const journey=h('section',undefined,'journey-card');
 journey.append(h('h3',labels.next));
 const steps=[['prepare',r.prepare],['process',r.process],['docs',r.docs]];
 for(const [key,value] of steps){
  const item=h('article',undefined,'journey-step');
  item.append(h('h4',labels[key]),h('p',value));
  journey.append(item);
 }
 panel.append(journey);
 if(STUDY_IDS.includes(selected))panel.append(h('p',STUDY_UI.intro[language],'smallprint'),viewButton('study','stage-link',STUDY_UI.title[language]));
 if(selected==='college')panel.append(viewButton('regional','stage-link'));
 if(selected==='scholarship')panel.append(viewButton('scholarships','stage-link'));
 if(['funding','abroad'].includes(selected))panel.append(viewButton('fundcompare','stage-link'));
 if(p.sources.length){
  const resources=h('section',undefined,'journey-resources');
  resources.append(h('h3',labels.resources));
  const list=h('div',undefined,'resource-list');
  for(const source of p.sources){
   const item=h('div',undefined,'resource-item');
   item.append(link(source.name,source.url,'resource-link'));
   if(source.kind==='external')item.append(h('span',language==='mr'?'बाह्य सेवा':language==='hi'?'बाहरी सेवा':'External service','smallprint'));
   list.append(item);
  }
  resources.append(list);panel.append(resources);
 }
 panel.append(h('p',labels.current,'smallprint'),row(viewButton('help','primary',labels.help),button(labels.resolved,()=>{stage='done';renderView()},'small')));
}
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
 panel.append(h('h2',label('done')),row(button(label('home'),()=>{const old=selected;showHome();profileSummaries.get(old)?.focus();},'primary')));
}
function showHelp(risk=false){
 if(risk)reviewRisk=true;reset();
 if(!reference)reference=makeReference(crypto.getRandomValues(new Uint8Array(6)));
 const name=selectedAnswer()?.title||label('help'),message=reference+' — '+name;
 panel.append(h('h2',label('help')),h('p',label('helpintro')));
 if(reviewRisk)panel.append(h('p',label('risk'),'notice'));if(currentRisk)panel.append(h('p',label('safety'),'notice'));
 panel.append(h('p',label('reference')),h('code',reference,'reference'));
 const c=button(label('copy'),async()=>{try{await navigator.clipboard.writeText(message);c.textContent=label('copied');}catch{c.textContent=message;}});
 panel.append(row(c,link(label('form'),FORM,'action primary')),h('p',label('whats'),'smallprint'),link(label('wa'),WA+'?text='+encodeURIComponent(label('ticketmsg')+': '+reference),'action'),row(button(label('home'),()=>{const old=selected;showHome();if(old)profileSummaries.get(old)?.focus();else input.focus();},'small')));focusPanel();
}
function renderView(){
 if(stage==='home'){showHome(true);return}
 if(stage==='help'){showHelp(reviewRisk);return}
 if(!selectedAnswer()){showHome();return}
 reset();
 if(stage==='overview')showOverview();else if(stage==='study')showStudy();else if(stage==='regional')showRegional();else if(stage==='scholarships')showScholarships();else if(stage==='fundcompare')showFundingComparison();else if(stage==='plan')showPlan();else if(stage==='step')showStep();else if(['prepare','process','docs'].includes(stage))showRoadmap(stage);else if(stage==='sources')showSources();else if(stage==='source')showSource();else if(stage==='done')showDone();
 focusPanel();
}
function languageChange(){
 title();drawTree();renderSearchResults();renderView();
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
const groupCount=id=>PROFILES.filter(p=>p.group===id).length;
function mountPanel(){if(panel.parentElement!==discoveryAnswer)discoveryAnswer.append(panel);}
function drawTree(){mountPanel();}
function markSelection(){}
function reset(){mountPanel();panel.replaceChildren();}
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
 pathwayGrid.replaceChildren();groupGrid.replaceChildren();
 const c=categoryDescriptions();
 GROUPS.forEach((g,i)=>{
  const card=button('',()=>showGroup(g.id),'category-card');
  const top=h('span',String(i+1).padStart(2,'0'),'category-index');
  const name=h('strong',g.label[language],'category-name');
  const desc=h('span',c.descriptions[i],'category-description');
  const foot=h('span',groupCount(g.id)+' '+c.count,'category-count');
  card.append(top,name,desc,foot);groupGrid.append(card);
 });
 if(!keepResults){searchResults.replaceChildren();searchMode='';matching=[];}
 resetSupport();studyAnswers={};studyShown=3;regionalCollege=null;regionalCutoffs=false;
}
function showGroup(id){
 const group=GROUPS.find(g=>g.id===id);if(!group)return;
 selectedGroup=id;selected=null;stage='home';
 discoveryHome.hidden=true;discoveryPaths.hidden=false;discoveryAnswer.hidden=true;
 document.getElementById('pathway-title').textContent=group.label[language];
 document.getElementById('pathway-subtitle').textContent=categoryDescriptions().pathSub;
 pathwayGrid.replaceChildren();
 PROFILES.filter(p=>p.group===id).forEach(p=>{
  const card=button('',()=>selectView(p.id,'overview'),'pathway-card');
  card.append(h('strong',p.label[language],'pathway-name'),h('span',p.overview[language],'pathway-description'),h('span',language==='mr'?'मार्ग पहा →':language==='hi'?'रास्ता देखें →':'Explore pathway →','pathway-open'));
  pathwayGrid.append(card);
 });
}
function renderSearchResults(){
 searchResults.replaceChildren();
 if(searchMode==='matches'&&matching.length){
  searchResults.append(h('h3',label('choose')));
  const list=h('div',undefined,'search-match-list');
  matching.forEach(id=>{const p=PROFILES.find(x=>x.id===id);const b=button('',()=>selectView(id,'overview'),'search-match');b.append(h('strong',p.label[language]),h('span',p.overview[language]));list.append(b);});
  searchResults.append(list);
 }else if(searchMode==='unknown'){
  searchResults.append(h('p',label('unknown'),'notice'),button(language==='mr'?'सर्व विषय पहा':language==='hi'?'सभी विषय देखें':'Browse all topics',()=>showHome(),'small'));
 }
}
function runSearch(){
 const query=input.value.trim();if(!query)return;
 const result=routeQuery(query);searchResults.replaceChildren();input.blur();
 if(result.mode==='review'){
  selected=null;currentRisk=result.flags.includes('safety-critical');reviewRisk=true;stage='help';
  discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=false;showHelp(true);return;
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
 const back=button('← '+(selectedGroup?GROUPS.find(g=>g.id===selectedGroup).label[language]:categoryDescriptions().back),()=>showGroup(selectedGroup),'back-link');
 panel.append(back,h('p',treeLabel('preview'),'tag'),h('h2',text));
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
 else if(selected){discoveryHome.hidden=true;discoveryPaths.hidden=true;discoveryAnswer.hidden=false;renderView();}
 renderSearchResults();
}
const SpeechRecognitionAPI=window.SpeechRecognition||window.webkitSpeechRecognition;
const voiceButton=document.getElementById('voice-search');
if(SpeechRecognitionAPI&&voiceButton){
 voiceButton.hidden=false;
 voiceStatus.textContent=language==='mr'?'आवाज ओळख तुमच्या ब्राउझर/डिव्हाइसवर अवलंबून आहे.':language==='hi'?'आवाज़ पहचान आपके ब्राउज़र/डिवाइस पर निर्भर है।':'Speech recognition is handled by your browser/device; availability and processing depend on it.';
 voiceButton.addEventListener('click',()=>{
  const recognition=new SpeechRecognitionAPI();recognition.lang={mr:'mr-IN',hi:'hi-IN',en:'en-IN'}[language];recognition.interimResults=false;recognition.maxAlternatives=1;
  voiceStatus.textContent=language==='mr'?'ऐकत आहे…':language==='hi'?'सुन रहा है…':'Listening…';
  recognition.onresult=e=>{input.value=e.results[0][0].transcript;voiceStatus.textContent='';runSearch();};
  recognition.onerror=()=>{voiceStatus.textContent=language==='mr'?'आवाज समजला नाही. पुन्हा प्रयत्न करा किंवा टाइप करा.':language==='hi'?'आवाज़ समझ नहीं आई। फिर कोशिश करें या टाइप करें।':'Could not recognise speech. Try again or type your question.';};
  recognition.onend=()=>{if(!input.value.trim()&&!voiceStatus.textContent)voiceStatus.textContent=language==='mr'?'पुन्हा प्रयत्न करा.':language==='hi'?'फिर कोशिश करें।':'Try again.';};
  try{recognition.start();}catch{voiceStatus.textContent=language==='mr'?'मायक्रोफोन सुरू करता आला नाही.':language==='hi'?'माइक्रोफ़ोन शुरू नहीं हो सका।':'Microphone could not start.';}
 });
}
document.getElementById('back-groups').addEventListener('click',()=>showHome());

document.getElementById('search-form').addEventListener('submit',e=>{e.preventDefault();runSearch()});
document.getElementById('collapse-all').addEventListener('click',()=>{for(const d of branches.values())d.open=false;});
document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{language=b.dataset.language;languageChange()}));
mobile.addEventListener('change',()=>{mountPanel();document.getElementById('tree-instruction').textContent=treeLabel(mobile.matches?'instructionMobile':'instruction');});
title();drawTree();showHome();
const topic=P.get('topic');if(GROUPS.some(g=>g.id===topic))showGroup(topic);
