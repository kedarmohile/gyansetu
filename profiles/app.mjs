import {requestAccountDeletion} from './delete-client.mjs';
import {config} from './config.mjs';
import {GROUPS} from '../knowledge/catalog.mjs';
import {journeys, normalizeProfile, recommendations, savedJourneys, journeyLink, profileStore, sessionFence, adultConsentFence} from './profile-core.mjs';
const dict={
 en:['My GyanSetu','Save your pathways and choose interests for useful recommendations. Public guidance is always free without an account.','Browse all pathways','Profile sign-in is not available yet. You can still browse all guidance.','I am 18 or older and am managing this account for myself or as a parent/guardian. Google and our profile service process my account identity. No child information is needed.','Sign in with Google','Choose your interests','Choose a pathway to save','Add pathway','Your saved journeys','Save preferences','Recommended journeys','Sign out','Delete saved preferences','Privacy policy','Preferences saved.','We could not complete that action. Please try again.','Delete your saved preferences? Your Google account and sign-in identity are not deleted.','Preferences deleted.'],
 mr:['माझा ज्ञानसेतू','आपले मार्ग जतन करा व आवडी निवडा. खात्याशिवायही सर्व सार्वजनिक मार्गदर्शन मोफत आहे.','सर्व मार्ग पहा','प्रोफाइल लॉगिन सध्या उपलब्ध नाही. सर्व मार्गदर्शन पाहता येईल.','मी १८ वर्षे किंवा त्याहून मोठी व्यक्ती आहे. हे खाते स्वतःसाठी किंवा पालक म्हणून वापरत आहे. Google व प्रोफाइल सेवा माझ्या खात्याची ओळख वापरतात. मुलांची माहिती आवश्यक नाही.','Google ने लॉगिन करा','आपल्या आवडी निवडा','जतन करण्यासाठी मार्ग निवडा','मार्ग जोडा','जतन केलेले मार्ग','आवडी जतन करा','सुचवलेले मार्ग','लॉगआउट करा','जतन केलेली माहिती हटवा','गोपनीयता धोरण','माहिती जतन झाली.','कृती पूर्ण झाली नाही. पुन्हा प्रयत्न करा.','जतन केलेल्या आवडी हटवायच्या? Google खाते किंवा लॉगिन ओळख हटवली जाणार नाही.','माहिती हटवली.'],
 hi:['मेरा ज्ञानसेतु','अपने रास्ते और रुचियाँ सहेजें। बिना खाते के भी सार्वजनिक मार्गदर्शन हमेशा मुफ़्त है।','सभी रास्ते देखें','प्रोफ़ाइल लॉगिन अभी उपलब्ध नहीं है। सभी मार्गदर्शन देख सकते हैं।','मैं 18 वर्ष या उससे अधिक हूँ और यह खाता स्वयं या अभिभावक के रूप में चला रहा/रही हूँ। Google और प्रोफ़ाइल सेवा खाते की पहचान का उपयोग करते हैं। बच्चे की जानकारी जरूरी नहीं है।','Google से लॉगिन करें','अपनी रुचियाँ चुनें','सहेजने के लिए रास्ता चुनें','रास्ता जोड़ें','सहेजे गए रास्ते','रुचियाँ सहेजें','सुझाए गए रास्ते','लॉगआउट','सहेजी गई जानकारी हटाएँ','गोपनीयता नीति','जानकारी सहेजी गई।','कार्रवाई पूरी नहीं हुई। फिर प्रयास करें।','सहेजी गई रुचियाँ हटाएँ? Google खाता या लॉगिन पहचान नहीं हटेगी।','जानकारी हटाई गई।']};
const deleteText={
 en:['Delete my GyanSetu sign-in identity','Permanently remove your GyanSetu sign-in identity and saved preferences? This does not delete your Google account. This action cannot be undone.','Deletion confirmed.','Sign out and sign in again before requesting deletion.','This sign-in identity is not eligible for account deletion. Contact GyanSetu support.','Deletion could not be confirmed. Do not assume your account has been deleted.'],
 mr:['माझी ज्ञानसेतू लॉगिन ओळख हटवा','ज्ञानसेतूची लॉगिन ओळख व जतन केलेली माहिती कायमची हटवायची? Google खाते हटणार नाही. ही कृती पूर्ववत करता येणार नाही.','खाते हटवल्याची पुष्टी झाली.','खाते हटवण्यापूर्वी लॉगआउट करून पुन्हा लॉगिन करा.','ही लॉगिन ओळख खाते हटवण्यासाठी पात्र नाही. ज्ञानसेतू मदत सेवेशी संपर्क करा.','खाते हटवल्याची पुष्टी नाही. खाते हटले असे गृहीत धरू नका.'],
 hi:['मेरी ज्ञानसेतु लॉगिन पहचान हटाएँ','ज्ञानसेतु की लॉगिन पहचान और सहेजी जानकारी स्थायी रूप से हटाएँ? Google खाता नहीं हटेगा। यह कार्रवाई वापस नहीं हो सकती।','खाता हटाने की पुष्टि हुई।','खाता हटाने से पहले लॉगआउट करके फिर लॉगिन करें।','यह लॉगिन पहचान खाता हटाने के योग्य नहीं है। ज्ञानसेतु सहायता से संपर्क करें।','खाता हटाने की पुष्टि नहीं हुई। खाता हटा मानकर न चलें।']
};
const el=id=>document.getElementById(id);
const ids=['title','intro','browse','status','adult','login','interest-title','path-title','add','saved-title','save','recommend-title','logout','remove','privacy'];
let eventVersion=0;
let authReadiness='disabled';
let lang=normalizeProfile({language:new URLSearchParams(location.search).get('lang')}).language,p=normalizeProfile({language:lang}), client, store, signed=false, locked=false, loggingOut=false;
const fence=sessionFence(), adultGate=adultConsentFence();
const confirmLabel={en:"Confirm and open my profile",mr:"पुष्टी करा व माझे प्रोफाइल उघडा",hi:"पुष्टि करें और मेरी प्रोफ़ाइल खोलें"};
const logoutWarning={en:'Could not confirm sign-out. Your profile has been hidden. Retry sign-out or close this tab on a shared device.',mr:'लॉगआउटची पुष्टी झाली नाही. प्रोफाइल लपवले आहे. पुन्हा प्रयत्न करा किंवा सामायिक उपकरणावर हा टॅब बंद करा.',hi:'लॉगआउट की पुष्टि नहीं हुई। प्रोफ़ाइल छिपा दी गई है। फिर प्रयास करें या साझा उपकरण पर यह टैब बंद करें।'};
const initializingMessage={en:'Preparing secure Google sign-in…',mr:'सुरक्षित Google लॉगिन तयार होत आहे…',hi:'सुरक्षित Google लॉगिन तैयार हो रहा है…'};
const verificationMessage={en:'Adult access has not been verified. You can browse all public information without an account. Sign out or contact GyanSetu support for verification.',mr:'प्रौढ प्रवेशाची पडताळणी झालेली नाही. खात्याशिवाय सार्वजनिक माहिती पाहता येईल. लॉगआउट करा किंवा पडताळणीसाठी ज्ञानसेतू मदत सेवेशी संपर्क करा.',hi:'वयस्क प्रवेश की पुष्टि नहीं हुई है। बिना खाते के सार्वजनिक जानकारी देख सकते हैं। लॉगआउट करें या पुष्टि के लिए ज्ञानसेतु सहायता से संपर्क करें।'};
const loadingMessage={en:'Loading your account…',mr:'आपले खाते लोड करत आहे…',hi:'आपका खाता लोड हो रहा है…'};
const msg=i=>el('status').textContent=dict[lang][i];
function labels(){document.documentElement.lang=lang;el('lang').value=lang;ids.forEach((id,i)=>{if(id!=='status')el(id).textContent=dict[lang][i]});el('browse').href='../journeys/?lang='+lang;el('delete-account').textContent=deleteText[lang][0];el('adult-session-label').textContent=dict[lang][4];el('continue-profile').textContent=confirmLabel[lang];el('cancel-profile').textContent=dict[lang][12];render();}
function render(){
 el('groups').replaceChildren(...GROUPS.map(g=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=p.interests.includes(g.id);input.onchange=()=>{p=normalizeProfile({...p,interests:input.checked?[...p.interests,g.id]:p.interests.filter(x=>x!==g.id)});lists()};label.append(input,document.createTextNode(g.label[lang]));return label}));
 el('paths').replaceChildren(...journeys.map(j=>{const o=document.createElement('option');o.value=j.id;o.textContent=j.label[lang];return o}));lists();
}
function lists(){for(const [id,items] of [['saved',savedJourneys(p)],['recommend',recommendations(p)]]){el(id).replaceChildren(...items.map(j=>{const li=document.createElement('li'),a=document.createElement('a');a.href=journeyLink(j.id,lang);a.textContent=j.label[lang];li.append(a);if(id==='saved'){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=lang==='mr'?'काढा':lang==='hi'?'हटाएँ':'Remove';b.onclick=()=>{p=normalizeProfile({...p,saved_paths:p.saved_paths.filter(x=>x!==j.id)});lists()};li.append(b)}return li}))}}

function state(on){signed=on;el('signin').hidden=on||loggingOut;el('editor').hidden=!on;el('delete-account').hidden=!on||config.accountDeletionEnabled!==true;el('retry-logout').hidden=!loggingOut;el('retry-logout').textContent=dict[lang][12];el('login').disabled=!client||!el('consent').checked||loggingOut;if(on)el('status').textContent='';}
function hideProfile(){adultGate.clear();el('confirm-adult').hidden=true;el('adult-session').checked=false;el('continue-profile').disabled=true;fence.clear();locked=false;p=normalizeProfile({language:lang});render();state(false);el('consent').checked=false;el('login').disabled=true;}
async function action(fn,requireAccount=false){if(locked)return;const ticket=fence.snapshot();if(requireAccount&&(!fence.current(ticket)||!adultGate.permits(ticket)))return;locked=true;try{await fn(ticket)}catch{if(!requireAccount||fence.current(ticket))msg(16)}finally{if(!requireAccount||fence.current(ticket))locked=false}}
async function reconcile(session){
 if(loggingOut)return;
 const subject=session?.user?.id;
 if(!subject){hideProfile();el('status').textContent='';return;}
 if(fence.subject()===subject)return;
 hideProfile();fence.start(subject);el('signin').hidden=true;el('confirm-adult').hidden=false;el('status').textContent='';
}
async function openProfile(){
 if(locked||loggingOut)return;
 const ticket=fence.snapshot();
 if(!fence.current(ticket)||!adultGate.confirm(ticket,el('adult-session').checked))return;
 locked=true;el('confirm-adult').hidden=true;el('status').textContent=loadingMessage[lang];
 try{
  if(config.requireVerifiedAdult!==true||!await store.eligible(ticket.subject)){
   if(!fence.current(ticket))return;
   adultGate.clear();el('adult-session').checked=false;el('continue-profile').disabled=true;el('confirm-adult').hidden=false;el('status').textContent=verificationMessage[lang];return;
  }
  if(!fence.current(ticket)||!adultGate.permits(ticket))return;
  const next=await store.load(ticket.subject,lang);
  if(!fence.current(ticket)||!adultGate.permits(ticket))return;
  p=next;lang=p.language;labels();state(true);
 }catch{if(fence.current(ticket)){adultGate.clear();el('adult-session').checked=false;el('continue-profile').disabled=true;el('confirm-adult').hidden=false;msg(16)}}
 finally{if(fence.current(ticket))locked=false}
}
async function logout(){
 if(!client)return;
 loggingOut=true;hideProfile();el('retry-logout').hidden=true;el('status').textContent=loadingMessage[lang];
 try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;loggingOut=false;hideProfile();el('status').textContent=''}
 catch{state(false);el('status').textContent=logoutWarning[lang]}
}
el('lang').onchange=()=>{lang=normalizeProfile({language:el('lang').value}).language;p=normalizeProfile({...p,language:lang});labels();if(!client){el('status').textContent=authReadiness==='initializing'?initializingMessage[lang]:dict[lang][3];}else if(signed)el('status').textContent='';if(loggingOut){state(false);el('status').textContent=logoutWarning[lang]}};
el('consent').onchange=()=>el('login').disabled=!client||!el('consent').checked||loggingOut;
el('add').onclick=()=>{if(!signed)return;p=normalizeProfile({...p,saved_paths:[...p.saved_paths,el('paths').value]});lists()};
el('save').onclick=()=>action(async ticket=>{const next=await store.save(p,ticket.subject);if(fence.current(ticket)){p=next;msg(15)}},true);
el('remove').onclick=()=>action(async ticket=>{if(!confirm(dict[lang][17]))return;await store.remove(ticket.subject);if(fence.current(ticket)){p=normalizeProfile({language:lang});render();msg(18)}},true);
el('delete-account').onclick=()=>action(async ticket=>{
 if(config.accountDeletionEnabled!==true||!confirm(deleteText[lang][1]))return;
 const result=await requestAccountDeletion({client,config,subject:ticket.subject,isCurrent:()=>fence.current(ticket),confirmed:true});
 if(!fence.current(ticket))return;
 if(result==='deleted'){await logout();if(!loggingOut&&!fence.subject())el('status').textContent=deleteText[lang][2];}
 else el('status').textContent=deleteText[lang][result==='reauthenticate'?3:result==='identity_not_eligible'?4:5];
},true);
el('adult-session').onchange=()=>el('continue-profile').disabled=!el('adult-session').checked;
el('continue-profile').onclick=openProfile;
el('cancel-profile').onclick=logout;
el('logout').onclick=logout;
el('retry-logout').onclick=logout;
labels();
if(config.enabled && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.url) && /^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey)){
 authReadiness='initializing';el('status').textContent=initializingMessage[lang];
 try{
  // Use session storage, preserving PKCE through the same-tab redirect but not after the tab is closed.
  const {createClient}=await import('./vendor/supabase.mjs');
  client=createClient(config.url,config.publishableKey,{auth:{flowType:'pkce',storage:sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  store=profileStore(client);authReadiness='ready';el('status').textContent='';
  el('login').onclick=()=>action(async()=>{if(!el('consent').checked||loggingOut)return;const redirectTo='https://gyansetuindia.org/profiles/';const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo,queryParams:{prompt:'select_account'}}});if(error)throw error;});
  state(false);
  // The SDK auth callback must remain synchronous: queue any calls back into auth.
  client.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'){eventVersion++;if(!loggingOut){hideProfile();el('status').textContent=''}return}
   if(session?.user?.id!==fence.subject()){const version=++eventVersion;setTimeout(()=>{if(version===eventVersion)reconcile(session)},0);}
  });
  // Refuse to display cached private DOM after browser back/forward cache restoration.
  window.addEventListener('pagehide',hideProfile);
  window.addEventListener('pageshow',event=>{if(event.persisted)window.location.reload()});
 }catch{client=undefined;store=undefined;authReadiness='disabled';state(false);el('status').textContent=dict[lang][3];}
}else{el('status').textContent=dict[lang][3];}

