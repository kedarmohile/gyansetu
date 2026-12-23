import {config} from './config.mjs';
import {GROUPS} from '../knowledge/catalog.mjs';
import {journeys, normalizeProfile, recommendations, savedJourneys, journeyLink, profileStore} from './profile-core.mjs';
const dict={
 en:['My GyanSetu','Save your pathways and choose interests for useful recommendations. Public guidance is always free without an account.','Browse all pathways','Profile sign-in is not available yet. You can still browse all guidance.','I am 18 or older and am managing this account for myself or as a parent/guardian. Google and our profile service process my account identity. No child information is needed.','Sign in with Google','Choose your interests','Choose a pathway to save','Add pathway','Your saved journeys','Save preferences','Recommended journeys','Sign out','Delete saved preferences','Privacy policy','Preferences saved.','We could not complete that action. Please try again.','Delete your saved preferences? Your Google account and sign-in identity are not deleted.','Preferences deleted.'],
 mr:['माझा ज्ञानसेतू','आपले मार्ग जतन करा व आवडी निवडा. खात्याशिवायही सर्व सार्वजनिक मार्गदर्शन मोफत आहे.','सर्व मार्ग पहा','प्रोफाइल लॉगिन सध्या उपलब्ध नाही. सर्व मार्गदर्शन पाहता येईल.','मी १८ वर्षे किंवा त्याहून मोठी व्यक्ती आहे. हे खाते स्वतःसाठी किंवा पालक म्हणून वापरत आहे. Google व प्रोफाइल सेवा माझ्या खात्याची ओळख वापरतात. मुलांची माहिती आवश्यक नाही.','Google ने लॉगिन करा','आपल्या आवडी निवडा','जतन करण्यासाठी मार्ग निवडा','मार्ग जोडा','जतन केलेले मार्ग','आवडी जतन करा','सुचवलेले मार्ग','लॉगआउट करा','जतन केलेली माहिती हटवा','गोपनीयता धोरण','माहिती जतन झाली.','कृती पूर्ण झाली नाही. पुन्हा प्रयत्न करा.','जतन केलेल्या आवडी हटवायच्या? Google खाते किंवा लॉगिन ओळख हटवली जाणार नाही.','माहिती हटवली.'],
 hi:['मेरा ज्ञानसेतु','अपने रास्ते और रुचियाँ सहेजें। बिना खाते के भी सार्वजनिक मार्गदर्शन हमेशा मुफ़्त है।','सभी रास्ते देखें','प्रोफ़ाइल लॉगिन अभी उपलब्ध नहीं है। सभी मार्गदर्शन देख सकते हैं।','मैं 18 वर्ष या उससे अधिक हूँ और यह खाता स्वयं या अभिभावक के रूप में चला रहा/रही हूँ। Google और प्रोफ़ाइल सेवा खाते की पहचान का उपयोग करते हैं। बच्चे की जानकारी जरूरी नहीं है।','Google से लॉगिन करें','अपनी रुचियाँ चुनें','सहेजने के लिए रास्ता चुनें','रास्ता जोड़ें','सहेजे गए रास्ते','रुचियाँ सहेजें','सुझाए गए रास्ते','लॉगआउट','सहेजी गई जानकारी हटाएँ','गोपनीयता नीति','जानकारी सहेजी गई।','कार्रवाई पूरी नहीं हुई। फिर प्रयास करें।','सहेजी गई रुचियाँ हटाएँ? Google खाता या लॉगिन पहचान नहीं हटेगी।','जानकारी हटाई गई।']};
const el=id=>document.getElementById(id);
const ids=['title','intro','browse','status','adult','login','interest-title','path-title','add','saved-title','save','recommend-title','logout','remove','privacy'];
let lang=normalizeProfile({language:new URLSearchParams(location.search).get('lang')}).language,p=normalizeProfile({language:lang}), client, store, signed=false, locked=false;
const msg=i=>el('status').textContent=dict[lang][i];
function labels(){document.documentElement.lang=lang;el('lang').value=lang;ids.forEach((id,i)=>el(id).textContent=dict[lang][i]);el('browse').href='../journeys/?lang='+lang;render();}
function render(){
 el('groups').replaceChildren(...GROUPS.map(g=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=p.interests.includes(g.id);input.onchange=()=>{p=normalizeProfile({...p,interests:input.checked?[...p.interests,g.id]:p.interests.filter(x=>x!==g.id)});lists()};label.append(input,document.createTextNode(g.label[lang]));return label}));
 el('paths').replaceChildren(...journeys.map(j=>{const o=document.createElement('option');o.value=j.id;o.textContent=j.label[lang];return o}));lists();
}
function lists(){for(const [id,items] of [['saved',savedJourneys(p)],['recommend',recommendations(p)]]){el(id).replaceChildren(...items.map(j=>{const li=document.createElement('li'),a=document.createElement('a');a.href=journeyLink(j.id,lang);a.textContent=j.label[lang];li.append(a);if(id==='saved'){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=lang==='mr'?'काढा':lang==='hi'?'हटाएँ':'Remove';b.onclick=()=>{p=normalizeProfile({...p,saved_paths:p.saved_paths.filter(x=>x!==j.id)});lists()};li.append(b)}return li}))}}
function state(on){signed=on;el('signin').hidden=on;el('editor').hidden=!on;if(on)el('status').textContent='';}
async function action(fn){if(locked)return;locked=true;try{await fn()}catch{msg(16)}finally{locked=false}}
el('lang').onchange=()=>{lang=normalizeProfile({language:el('lang').value}).language;p=normalizeProfile({...p,language:lang});labels();if(signed)el('status').textContent='';};
el('consent').onchange=()=>el('login').disabled=!el('consent').checked;
el('add').onclick=()=>{p=normalizeProfile({...p,saved_paths:[...p.saved_paths,el('paths').value]});lists()};
el('save').onclick=()=>action(async()=>{p=await store.save(p);msg(15)});
el('remove').onclick=()=>action(async()=>{if(!confirm(dict[lang][17]))return;await store.remove();p=normalizeProfile({language:lang});render();msg(18)});
el('logout').onclick=()=>action(async()=>{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;p=normalizeProfile({language:lang});render();el('consent').checked=false;el('login').disabled=true;state(false);el('status').textContent=''});
labels();
if(config.enabled && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.url) && /^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey)){
 await action(async()=>{
  // The SDK is bundled locally before activation. No CDN code executes on the profile page.
  const {createClient}=await import('./vendor/supabase.mjs');
  client=createClient(config.url,config.publishableKey,{auth:{flowType:'pkce',storage:sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  store=profileStore(client);
  el('login').onclick=()=>action(async()=>{if(!el('consent').checked)return;const redirectTo='https://gyansetuindia.org/profiles/';const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo}});if(error)throw error;});
  const {data}=await client.auth.getSession();
  if(data?.session){p=await store.load();lang=p.language;labels();state(true);}else{state(false);el('status').textContent='';}
 });
}
