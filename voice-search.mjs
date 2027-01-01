// Optional native-browser dictation only. Never store, upload or automatically submit audio/transcripts.
const LANGUAGE_TAGS={mr:'mr-IN',hi:'hi-IN',en:'en-IN'};
const languageCode=v=>Object.hasOwn(LANGUAGE_TAGS,v)?v:'mr';
const copy={
 en:{ready:'Use the microphone to speak a general question. Speech may be processed by your browser or device provider; do not speak private details.',unsupported:'Voice search is not available in this browser. Use your phone keyboard microphone, if available, or choose a topic.',listening:'Listening… Tap the microphone again to cancel.',review:'Check the recognised text, then select Find options.',cancelled:'Recording cancelled. You can type or try again.',blocked:'Microphone access is blocked. Check browser permissions or use keyboard dictation.',failed:'Could not recognise speech. Try again, use keyboard dictation or choose a topic.',speak:'Speak your question',cancel:'Cancel recording'},
 mr:{ready:'सामान्य प्रश्न मायक्रोफोनवर बोला. आवाज प्रक्रिया ब्राउझर किंवा उपकरण पुरवठादाराकडून होऊ शकते; खासगी माहिती बोलू नका.',unsupported:'या ब्राउझरमध्ये आवाजाने शोध उपलब्ध नाही. फोनच्या कीबोर्डवरील मायक्रोफोन वापरा किंवा विषय निवडा.',listening:'ऐकत आहे… रद्द करण्यासाठी मायक्रोफोन पुन्हा दाबा.',review:'ओळखलेला मजकूर तपासा, नंतर पर्याय शोधा दाबा.',cancelled:'रेकॉर्डिंग रद्द झाले. टाइप करा किंवा पुन्हा प्रयत्न करा.',blocked:'मायक्रोफोनची परवानगी नाही. ब्राउझर परवानगी तपासा किंवा कीबोर्डवरील मायक्रोफोन वापरा.',failed:'आवाज समजला नाही. पुन्हा प्रयत्न करा, कीबोर्डचा मायक्रोफोन वापरा किंवा विषय निवडा.',speak:'प्रश्न बोला',cancel:'रेकॉर्डिंग रद्द करा'},
 hi:{ready:'सामान्य सवाल माइक्रोफ़ोन में बोलें। आवाज़ आपके ब्राउज़र या उपकरण प्रदाता द्वारा संसाधित हो सकती है; निजी जानकारी न बोलें।',unsupported:'इस ब्राउज़र में आवाज़ से खोज उपलब्ध नहीं है। फ़ोन के कीबोर्ड का माइक्रोफ़ोन इस्तेमाल करें या विषय चुनें।',listening:'सुन रहा है… रद्द करने के लिए माइक्रोफ़ोन फिर दबाएँ।',review:'पहचाना गया पाठ जाँचें, फिर विकल्प खोजें चुनें।',cancelled:'रिकॉर्डिंग रद्द हुई। टाइप करें या फिर कोशिश करें।',blocked:'माइक्रोफ़ोन की अनुमति नहीं है। ब्राउज़र की अनुमति जाँचें या कीबोर्ड का माइक्रोफ़ोन इस्तेमाल करें।',failed:'आवाज़ समझ नहीं आई। फिर कोशिश करें, कीबोर्ड का माइक्रोफ़ोन इस्तेमाल करें या विषय चुनें।',speak:'अपना सवाल बोलें',cancel:'रिकॉर्डिंग रद्द करें'}
};
export function createVoiceSearch({Recognition,getLanguage,onState,onTranscript,maxLength=300,timeoutMs=20000,schedule=setTimeout,unschedule=clearTimeout}){
 let active=null,mode='ready',deadline=null;
 const clearDeadline=()=>{if(deadline!==null){unschedule(deadline);deadline=null}};
 const retire=()=>{const current=active;active=null;clearDeadline();if(current)try{current.abort()}catch{}};
 const supported=typeof Recognition==='function';
 const publish=next=>{mode=next;const lang=languageCode(getLanguage());onState({mode,message:copy[lang][mode],label:copy[lang][next==='listening'?'cancel':'speak'],supported,listening:next==='listening'});};
 function cancel(next='cancelled'){
  retire();
  publish(supported?next:'unsupported');
 }
 function start(){
  if(!supported){publish('unsupported');return;}
  if(active){cancel();return;}
  const selected=languageCode(getLanguage());
  let recognition;try{recognition=new Recognition();recognition.lang=LANGUAGE_TAGS[selected];recognition.continuous=false;recognition.interimResults=false;recognition.maxAlternatives=1;}catch{publish('failed');return;}
  active=recognition;
  const isCurrent=()=>active===recognition&&languageCode(getLanguage())===selected;
  const finish=next=>{if(!isCurrent())return;retire();publish(next);};
  recognition.onresult=event=>{
   if(!isCurrent())return;
   const result=event.results?.[event.resultIndex??0];if(!result||result.isFinal!==true)return;
   const raw=result[0]?.transcript;if(typeof raw!=='string'||!raw.trim()){finish('failed');return;}
   const final=raw.trim().slice(0,maxLength).replace(/[\uD800-\uDBFF]$/u,'');
   if(!final){finish('failed');return;}
   // Abort after obtaining a final result; ignore callbacks from the retired instance.
   retire();
   onTranscript(final);publish('review');
  };
  recognition.onerror=event=>finish(['not-allowed','service-not-allowed','audio-capture'].includes(event.error)?'blocked':'failed');
  recognition.onend=()=>finish('failed');
  publish('listening');
  // Some browsers never emit onend after a permission/service failure. Bound recording.
  deadline=schedule(()=>finish('failed'),timeoutMs);
  try{recognition.start()}catch{finish('failed')}
 }
 return {start,cancel,syncLocale(){if(active)cancel('ready');else publish(supported?(mode==='ready'||mode==='unsupported'?'ready':mode):'unsupported')},isListening:()=>active!==null};
}
