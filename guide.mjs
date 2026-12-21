import {GROUPS,PROFILES,routeQuery,profileAnswer,makeReference} from './knowledge/engine.mjs';
import {buildTree,pathForProfile,leafCount} from './knowledge/tree.mjs';
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSe8-yzFHXEVbV2689N3s71jBNtrsKa7MRDZXjL33JkNeVCfKQ/viewform';
const WA='https://wa.me/12622196714';
const P=new URLSearchParams(location.search), panel=document.querySelector('#panel');
const T={
 mr:{tag:'ज्ञान, संधी आणि प्रगती.',title:'तुम्हाला कोणते मार्गदर्शन हवे?',intro:'एक पर्याय निवडा किंवा तुमचा प्रश्न लिहा. प्रत्येक वेळी एक छोटे, व्यावहारिक पाऊल.',ask:'तुमचा प्रश्न (खाजगी माहिती नको)',placeholder:'उदा. मला पायलट व्हायचे आहे',search:'पर्याय शोधा',categories:'विषय निवडा',privacy:'१८ वर्षांखालील विद्यार्थी पालक किंवा शिक्षकांच्या मदतीने संपर्क साधा. ओळखपत्र, पूर्ण पत्ता, बँक तपशील किंवा पैसे पाठवू नका. प्रश्नाचा शोध तुमच्या उपकरणावरच होतो. बाह्य दुवे स्वतंत्र आहेत.',back:'मागे',home:'दुसरा विषय',choose:'तुम्हाला यापैकी कोणता विषय अभिप्रेत आहे?',unknown:'तुमचा प्रश्न थोडा वेगळ्या शब्दांत विचारा किंवा विषय निवडा. उदा. डॉक्टर, माती परीक्षण, निर्यात.',overview:'मार्ग समजून घ्या',next:'आता पुढचे पाऊल काय?',sources:'अधिकृत माहिती / सध्याच्या तारखा',step:'आजचे पुढचे पाऊल',reviewed:'सामान्य मार्गदर्शनाचा आढावा',current:'अर्ज, रिक्त जागा, शुल्क आणि पात्रता बदलतात. सध्याची अधिकृत सूचना तपासा. ही थेट अद्ययावत सेवा नाही.',related:'इतर पर्याय पाहा',resolved:'माझा प्रश्न सुटला',still:'अजून मदत हवी आहे',done:'छान! तुमच्या पुढच्या पावलासाठी शुभेच्छा. आणखी विषय पाहू शकता.',help:'आणखी वैयक्तिक मार्गदर्शन',helpintro:'उत्तर अपुरे असेल तर खाजगी विनंती नोंदवा. संदर्भ क्रमांक तयार झाला आहे; फॉर्म यशस्वीरीत्या पाठवल्यानंतरच तिकीट नोंदले जाईल.',copy:'संदर्भ व विषय कॉपी करा',copied:'कॉपी झाले. फॉर्मच्या प्रश्नात पेस्ट करा.',form:'खाजगी फॉर्ममध्ये विनंती नोंदवा',wa:'फॉर्म पाठवल्यानंतर WhatsApp वर संदर्भ द्या',whats:'WhatsApp वर सध्या उत्तरे तपासून पाठवली जातात. फॉर्म नोंदविल्याशिवाय WhatsApp संदेश आपोआप तिकीट होत नाही.',reference:'संदर्भ क्रमांक:',safety:'जर तातडीची किंवा सुरक्षिततेची समस्या असेल तर स्थानिक पात्र व्यावसायिक किंवा आपत्कालीन मदत घ्या. इथे संवेदनशील माहिती पाठवू नका.',risk:'या प्रश्नाला विशेष काळजी आवश्यक आहे. खाजगी तपशील लिहू नका.',notice:'साठवलेली अधिकृत सूचना (अद्ययावत सूचना पुन्हा तपासा)',deadline:'प्रकाशित अंतिम तारीख',verified:'तपासले',ticketmsg:'माझा ज्ञानसेतू संदर्भ',skip:'सर्व विषय',status:'आधी अर्ज केला आहे? WhatsApp वर तोच संदर्भ द्या.',official:'अधिकृत दुवे',external:'ऐच्छिक बाह्य सेवा',local:'केवळ उपकरणावर; लिहिलेला प्रश्न साठवला किंवा पाठवला जात नाही.',retry:'प्रश्न पुन्हा लिहा'},
 hi:{tag:'ज्ञान, अवसर और प्रगति।',title:'आपको किस विषय में मार्गदर्शन चाहिए?',intro:'एक विकल्प चुनें या अपना सवाल लिखें। हर बार एक छोटा, व्यावहारिक कदम।',ask:'अपना सवाल (निजी जानकारी न लिखें)',placeholder:'जैसे मैं पायलट बनना चाहता हूँ',search:'विकल्प खोजें',categories:'विषय चुनें',privacy:'18 वर्ष से कम आयु के विद्यार्थी माता-पिता या शिक्षक की मदद से संपर्क करें। पहचान पत्र, पूरा पता, बैंक विवरण या पैसे न भेजें। सवाल का खोज कार्य आपके उपकरण पर होता है। बाहरी लिंक स्वतंत्र हैं।',back:'पीछे',home:'दूसरा विषय',choose:'इनमें से कौन सा विषय है?',unknown:'सवाल दूसरे शब्दों में लिखें या विषय चुनें। जैसे डॉक्टर, मिट्टी की जाँच, निर्यात।',overview:'रास्ता समझें',next:'अब अगला कदम क्या है?',sources:'आधिकारिक जानकारी / वर्तमान तारीखें',step:'आज का अगला कदम',reviewed:'सामान्य मार्गदर्शन की समीक्षा',current:'आवेदन, रिक्तियाँ, फीस और पात्रता बदलती हैं। वर्तमान आधिकारिक सूचना देखें। यह लाइव अपडेट सेवा नहीं है।',related:'अन्य विकल्प देखें',resolved:'मेरा सवाल हल हुआ',still:'और मदद चाहिए',done:'बहुत अच्छा! आपके अगले कदम के लिए शुभकामनाएँ। अन्य विषय देख सकते हैं।',help:'अधिक व्यक्तिगत मार्गदर्शन',helpintro:'उत्तर अधूरा हो तो निजी अनुरोध दर्ज करें। संदर्भ संख्या बनी है; फ़ॉर्म सफलतापूर्वक भेजने के बाद ही टिकट दर्ज होगा।',copy:'संदर्भ और विषय कॉपी करें',copied:'कॉपी हुआ। फ़ॉर्म में सवाल के स्थान पर पेस्ट करें।',form:'निजी फ़ॉर्म में अनुरोध दर्ज करें',wa:'फ़ॉर्म भेजने के बाद WhatsApp पर संदर्भ दें',whats:'WhatsApp पर अभी उत्तर समीक्षा के बाद भेजे जाते हैं। फ़ॉर्म दर्ज किए बिना WhatsApp का संदेश स्वतः टिकट नहीं बनता।',reference:'संदर्भ संख्या:',safety:'यदि तत्काल या सुरक्षा संबंधी समस्या है तो स्थानीय योग्य पेशेवर या आपातकालीन मदद लें। यहाँ संवेदनशील जानकारी न भेजें।',risk:'इस सवाल में विशेष सावधानी आवश्यक है। निजी विवरण न लिखें।',notice:'संग्रहीत आधिकारिक सूचना (वर्तमान सूचना फिर जाँचें)',deadline:'प्रकाशित अंतिम तारीख',verified:'जाँचा गया',ticketmsg:'मेरा ज्ञानसेतू संदर्भ',skip:'सभी विषय',status:'पहले आवेदन किया है? WhatsApp पर वही संदर्भ दें।',official:'आधिकारिक लिंक',external:'वैकल्पिक बाहरी सेवा',local:'केवल आपके उपकरण पर; लिखा सवाल न सहेजा जाता है न भेजा जाता है।',retry:'सवाल फिर लिखें'},
 en:{tag:'Knowledge, Opportunity and Progress.',title:'What would you like guidance on?',intro:'Choose a topic or type your question. Take one practical step at a time.',ask:'Your question (no private information)',placeholder:'For example, how can I become a pilot?',search:'Find options',categories:'Choose a topic',privacy:'Students under 18 should contact us with a parent, guardian or teacher. Do not share ID documents, full addresses, banking details or money. Search runs locally on your device. External links are independent.',back:'Back',home:'Another topic',choose:'Which topic did you mean?',unknown:'Try describing the topic differently or choose a category, for example doctor, soil testing or exports.',overview:'Understand the pathway',next:'What should I do next?',sources:'Official information / current notices',step:'Your next step today',reviewed:'General guidance reviewed',current:'Application dates, vacancies, fees and eligibility change. Verify the latest official notice; this is not a live update service.',related:'Explore other options',resolved:'My question is resolved',still:'I still need help',done:'Good! You can take the next step or explore another topic.',help:'More personalized guidance',helpintro:'If your question remains unanswered, register a private request. Your reference is created below, but a ticket is registered only after the form is successfully submitted.',copy:'Copy reference and topic',copied:'Copied. Paste it in the question field of the form.',form:'Register request in the private form',wa:'After submitting the form, send the reference on WhatsApp',whats:'WhatsApp replies are manually reviewed for now. WhatsApp messages alone do not automatically create tickets.',reference:'Reference number:',safety:'For urgent or safety-related concerns, seek local qualified or emergency help. Do not send sensitive information here.',risk:'This question needs special care. Do not enter private details.',notice:'Cached official notice (verify the current notice again)',deadline:'Published closing date',verified:'Checked',ticketmsg:'My GyanSetu reference',skip:'All topics',status:'Already submitted? Send the same reference on WhatsApp.',official:'Official links',external:'Optional external service',local:'Search stays on your device; the question you type is neither saved nor sent.',retry:'Try another question'}
};
const TREE_COPY={
  mr:{treeTitle:'संधींचा मार्ग शोधा',instruction:'+ दाबून शाखा उघडा. विषय निवडल्यानंतर तुमचा मार्ग दिसेल.',collapse:'सर्व बंद करा',welcome:'एका विषयापासून सुरुवात करा',welcomeText:'डावीकडील + शाखा उघडा किंवा प्रश्न शोधा. तुम्ही निवडलेला विषय आणि इतर पर्याय दिसत राहतील.',searchHelp:'अजून मदत हवी आहे',breadcrumb:'तुमचा मार्ग'},
  hi:{treeTitle:'अवसरों का रास्ता खोजें',instruction:'+ दबाकर शाखा खोलें। विषय चुनने पर आपका रास्ता दिखेगा।',collapse:'सब बंद करें',welcome:'किसी एक विषय से शुरू करें',welcomeText:'बाईं ओर + शाखा खोलें या अपना सवाल खोजें। चुना हुआ विषय और दूसरे विकल्प दिखाई देते रहेंगे।',searchHelp:'और मदद चाहिए',breadcrumb:'आपका रास्ता'},
  en:{treeTitle:'Explore opportunities',instruction:'Tap + to open a branch. Choose a pathway to see the next step.',collapse:'Collapse all',welcome:'Start with any topic',welcomeText:'Open a + branch or search for a question. Your chosen pathway and the other options stay available while you explore.',searchHelp:'I still need help',breadcrumb:'Your pathway'}
};
const tree=buildTree(),treeRoot=document.getElementById('topic-tree'),searchResults=document.getElementById('search-results'),input=document.getElementById('q'),desktopSlot=document.getElementById('desktop-panel-slot'),mobileSlot=document.getElementById('mobile-panel-slot'),mobile=matchMedia('(max-width: 760px)');
let language=['mr','hi','en'].includes(P.get('lang'))?P.get('lang'):'mr',selected=null,stage='home',reference=null,currentRisk=false,reviewRisk=false,matching=[],searchMode='';
const branches=new Map(),leaves=new Map();
const label=k=>T[language][k], treeLabel=k=>TREE_COPY[language][k];
const h=(tag,text,klass)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(klass)e.className=klass;return e;};
function button(text,fn,klass=''){const e=h('button',text,klass);e.type='button';e.addEventListener('click',fn);return e;}
function link(text,url,klass='action'){const a=h('a',text,klass);a.href=url;if(url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';}return a;}
function row(...children){const el=h('div',undefined,'row');el.append(...children);return el;}
function selectedAnswer(){return selected?profileAnswer(selected,language):null;}
function title(){
  document.documentElement.lang=language;
  for(const k of ['tag','title','intro','privacy'])document.getElementById(k).textContent=label(k);
  document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
  document.getElementById('search-label').textContent=label('ask');input.placeholder=label('placeholder');
  document.getElementById('search-button').textContent=label('search');document.getElementById('search-privacy').textContent=label('local');
  document.getElementById('tree-title').textContent=treeLabel('treeTitle');document.getElementById('tree-instruction').textContent=treeLabel('instruction');document.getElementById('collapse-all').textContent=treeLabel('collapse');
  document.getElementById('existing-ticket').textContent=label('status');
}
function mountPanel(){
  const slot=mobile.matches?(selected&&stage!=='home'?leaves.get(selected)?.slot||mobileSlot:mobileSlot):desktopSlot;
  if(panel.parentElement!==slot)slot.append(panel);
  panel.classList.toggle('empty-panel',stage==='home');
}
function drawTree(){
  const opened=new Set([...branches].filter(([,el])=>el.open).map(([id])=>id));
  desktopSlot.append(panel);
  branches.clear();leaves.clear();treeRoot.replaceChildren();
  function node(n){
    if(n.kind==='leaf'){
      const item=h('div',undefined,'leaf-item'),b=button(n.label[language],()=>select(n.profileId),'tree-leaf'),slot=h('div',undefined,'leaf-answer');
      b.dataset.profile=n.profileId;b.setAttribute('aria-current',String(n.profileId===selected));b.setAttribute('aria-controls','panel');if(matching.includes(n.profileId))b.classList.add('match');
      item.append(b,slot);leaves.set(n.profileId,{button:b,slot});return item;
    }
    const d=h('details',undefined,'tree-branch'),s=h('summary'),icon=h('span',undefined,'branch-toggle'),name=h('span',n.label[language],'branch-name'),count=h('span',String(leafCount(n)),'branch-count');
    icon.setAttribute('aria-hidden','true');count.setAttribute('aria-hidden','true');s.append(icon,name,count);d.append(s);
    const children=h('div',undefined,'branch-children');children.append(...n.children.map(node));d.append(children);
    d.open=opened.has(n.id);branches.set(n.id,d);return d;
  }
  treeRoot.append(...tree.map(node));mountPanel();
}
function openPath(id){for(const n of pathForProfile(tree,id)){if(n.kind==='branch'){const d=branches.get(n.id);if(d)d.open=true;}}}
function markSelection(){
  for(const [id,el] of leaves){el.button.setAttribute('aria-current',String(id===selected));el.button.classList.toggle('match',matching.includes(id));}
  if(selected)openPath(selected);mountPanel();
}
function reset(){
  mountPanel();panel.replaceChildren();
  if(selected){const names=pathForProfile(tree,selected).map(n=>n.label[language]);if(names.length)panel.append(h('p',names.join(' › '),'breadcrumb'));}
}
function focusPanel(){if(panel.getBoundingClientRect().height){panel.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});}}
function clearSearch(){matching=[];searchMode='';searchResults.replaceChildren();}
function showHome(keepResults=false){
  stage='home';selected=null;reference=null;currentRisk=false;reviewRisk=false;
  if(!keepResults)clearSearch();markSelection();reset();
  const icon=h('div','+','welcome-icon');icon.setAttribute('aria-hidden','true');
  panel.append(icon,h('h2',treeLabel('welcome')),h('p',treeLabel('welcomeText'),'overview-note'));
}
function renderSearchResults(){
  searchResults.replaceChildren();
  if(searchMode==='matches'){
    searchResults.append(h('h3',label('choose')),row(...matching.map(id=>{const p=PROFILES.find(x=>x.id===id);return button(p.label[language],()=>select(id),'small')})));
  }else if(searchMode==='unknown'){
    searchResults.append(h('p',label('unknown'),'notice'),button(label('still'),()=>{selected=null;showHelp(false);},'small'));
  }
}
function runSearch(){
  const query=input.value;input.value='';
  const result=routeQuery(query);showHome();
  if(result.mode==='review'){currentRisk=result.flags.includes('safety-critical');reviewRisk=true;showHelp(true);return;}
  if(result.mode==='select'){
    matching=result.matches.map(p=>p.id);
    if(matching.length===1){select(matching[0]);return;}
    searchMode='matches';for(const id of matching)openPath(id);markSelection();renderSearchResults();return;
  }
  searchMode='unknown';renderSearchResults();
}
function select(id){
  if(!PROFILES.some(p=>p.id===id))return;
  selected=id;reference=null;currentRisk=false;reviewRisk=false;stage='overview';markSelection();showOverview();
}
function showOverview(){
  stage='overview';reset();const p=selectedAnswer();if(!p){showHome();return;}
  panel.append(h('h2',p.title),h('p',p.overview),row(button(label('next'),showStep,'primary'),button(label('sources'),showSources)),row(button(label('related'),focusBranch,'small')));focusPanel();
}
function focusBranch(){
  const path=pathForProfile(tree,selected),branch=path.length>1?branches.get(path.at(-2).id):null;
  if(branch){branch.open=true;branch.querySelector('summary')?.focus({preventScroll:true});branch.scrollIntoView({block:'nearest'});}
}
function showStep(){
  stage='step';reset();const p=selectedAnswer();if(!p){showHome();return;}
  panel.append(h('h2',p.title),h('p',label('step'),'tag'),h('p',p.action),h('p',label('reviewed')+': '+p.reviewed,'smallprint'),row(button(label('sources'),showSources,'primary'),button(label('resolved'),showDone),button(label('still'),()=>showHelp(false))),row(button(label('back'),showOverview,'small')));focusPanel();
}
function showSources(){
  stage='sources';reset();const p=selectedAnswer();if(!p){showHome();return;}
  panel.append(h('h2',p.title),h('p',label('current'),'notice'));
  if(p.notices.length){const box=h('div',undefined,'notice');box.append(h('strong',label('notice')));for(const n of p.notices){box.append(h('p',n.title[language]+' • '+n.cycle),h('p',label('deadline')+': '+n.deadline+' | '+label('verified')+': '+n.checked,'smallprint'),link(label('official'),n.url,'action'));}panel.append(box);}
  const src=h('div',undefined,'sources');for(const s of p.sources)src.append(link(s.name+(s.kind==='external'?' — '+label('external'):''),s.url,'action'));
  panel.append(src,row(button(label('resolved'),showDone,'primary'),button(label('still'),()=>showHelp(false)),button(label('back'),showOverview,'small')));focusPanel();
}
function showDone(){
  stage='done';reset();panel.append(h('h2',label('done')),row(button(label('home'),()=>{const old=selected;showHome();leaves.get(old)?.button.focus();},'primary')));focusPanel();
}
function showHelp(risk=false){
  stage='help';if(risk)reviewRisk=true;reset();
  if(!reference)reference=makeReference(crypto.getRandomValues(new Uint8Array(6)));
  const name=selectedAnswer()?.title||label('help'),message=reference+' — '+name;
  panel.append(h('h2',label('help')),h('p',label('helpintro')));
  if(reviewRisk)panel.append(h('p',label('risk'),'notice'));if(currentRisk)panel.append(h('p',label('safety'),'notice'));
  panel.append(h('p',label('reference')),h('code',reference,'reference'));
  const c=button(label('copy'),async()=>{try{await navigator.clipboard.writeText(message);c.textContent=label('copied');}catch{c.textContent=message;}});
  panel.append(row(c,link(label('form'),FORM,'action primary')),h('p',label('whats'),'smallprint'),link(label('wa'),WA+'?text='+encodeURIComponent(label('ticketmsg')+': '+reference),'action'),row(button(label('home'),()=>{const old=selected;showHome();if(old)leaves.get(old)?.button.focus();else input.focus();},'small')));focusPanel();
}
function languageChange(){
  title();drawTree();renderSearchResults();markSelection();
  if(stage==='overview')showOverview();else if(stage==='step')showStep();else if(stage==='sources')showSources();else if(stage==='help')showHelp(reviewRisk);else if(stage==='done')showDone();else{reset();const icon=h('div','+','welcome-icon');icon.setAttribute('aria-hidden','true');panel.append(icon,h('h2',treeLabel('welcome')),h('p',treeLabel('welcomeText'),'overview-note'));}
}
document.getElementById('search-form').addEventListener('submit',e=>{e.preventDefault();runSearch()});
document.getElementById('collapse-all').addEventListener('click',()=>{for(const d of branches.values())d.open=false;});
document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{language=b.dataset.language;languageChange()}));
mobile.addEventListener('change',mountPanel);
title();drawTree();showHome();
const topic=P.get('topic');if(GROUPS.some(g=>g.id===topic)){branches.get('group-'+topic).open=true;}
