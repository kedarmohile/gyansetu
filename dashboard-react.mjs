import {PROFILES} from './knowledge/catalog.mjs';
import {SOURCES} from './knowledge/sources.mjs';
import {validSnapshot} from './ticketing/metrics-policy.mjs';
const copy={
mr:{tag:"ज्ञान, संधी आणि प्रगती.",title:"उपक्रमाची प्रगती",intro:"मोफत मार्गदर्शन, शिक्षण व संधी यासाठीचा समुदाय उपक्रम.",paths:"मार्गदर्शनाचे पर्याय",sources:"माहितीचे संदर्भ",languages:"भाषा","impact-title":"समुदायाची प्रगती","impact-status":"उपक्रम सुरू आहे. पुरेशी आणि गोपनीयता जपणारी एकत्रित माहिती मिळाल्यानंतर प्रगती प्रकाशित केली जाईल.",reported:"एकत्रित प्रगती अहवाल — ",requests:"नोंदलेल्या विनंत्या","resolved-label":"सोडविलेल्या विनंत्या",privacy:"व्यक्तिगत तिकीट क्रमांक, प्रश्न, संपर्क किंवा ओळख दर्शवणारी माहिती सार्वजनिक केली जात नाही.",start:"मार्गदर्शन सुरू करा",credit:"Shantiniketan Education Society — ज्ञानसेतू हा समुदायाच्या प्रगतीसाठी मोफत उपक्रम आहे.",owner:"मालकाचे डॅशबोर्ड स्वतंत्र व खाजगी आहे."},
hi:{tag:"ज्ञान, अवसर और प्रगति।",title:"पहल की प्रगति",intro:"निःशुल्क मार्गदर्शन, शिक्षा और अवसरों के लिए सामुदायिक पहल।",paths:"मार्गदर्शन के रास्ते",sources:"जानकारी के स्रोत",languages:"भाषाएँ","impact-title":"समुदाय की प्रगति","impact-status":"पहल शुरू हो गई है। पर्याप्त और गोपनीयता-सुरक्षित सामूहिक जानकारी उपलब्ध होने पर प्रगति प्रकाशित होगी।",reported:"सामूहिक प्रगति रिपोर्ट — ",requests:"दर्ज अनुरोध","resolved-label":"सुलझाए गए अनुरोध",privacy:"व्यक्तिगत टिकट, सवाल, संपर्क या पहचान की जानकारी सार्वजनिक नहीं होती।",start:"मार्गदर्शन शुरू करें",credit:"Shantiniketan Education Society — ज्ञानसेतु समुदाय की प्रगति के लिए निःशुल्क पहल है।",owner:"मालिक का डैशबोर्ड अलग और निजी है।"},
en:{tag:"Knowledge, Opportunity and Progress.",title:"Community progress",intro:"A free community initiative for practical guidance, education and opportunity.",paths:"Guidance pathways",sources:"Knowledge references",languages:"Languages","impact-title":"Community outcomes","impact-status":"Public reporting will begin when enough privacy-safe aggregate data is available. Individual requests remain private.",reported:"Aggregate progress report — ",requests:"Registered requests","resolved-label":"Resolved requests",privacy:"Individual ticket IDs, questions, contact details and identifying information are never published.",start:"Start guided help",credit:"Powered by Shantiniketan Education Society — a free initiative for community progress.",owner:"The owner dashboard is separate and private."}
};

import {React,createRoot,flushSync} from './assets/react-runtime.mjs';
const h=React.createElement;
function Dashboard(){
 const [lang,setLang]=React.useState(()=>{const l=new URL(location.href).searchParams.get('lang');return copy[l]?l:'mr'}),[snapshot,setSnapshot]=React.useState(null);
 const c=copy[lang],valid=snapshot?.state==='reported';
 React.useEffect(()=>{document.documentElement.lang=lang},[lang]);
 React.useEffect(()=>{const controller=new AbortController();fetch('./public-progress.json',{cache:'no-cache',signal:controller.signal}).then(r=>r.ok?r.json():null).then(s=>{if(validSnapshot(s))setSnapshot(s)}).catch(()=>{});return()=>controller.abort()},[]);
 const stat=(value,id,label,labelId,hidden=false,cardId)=>h('div',{className:'stat',hidden,id:cardId},h('strong',{id},value),h('span',{id:labelId},label));
 return h(React.Fragment,null,h('header',null,h('a',{className:'identity',href:'./'},h('img',{src:'assets/gyansetu-logo.webp',alt:'GyanSetu',width:62,height:62}),h('span',null,'ज्ञानसेतू',h('small',null,'GyanSetu'))),h('nav',{'aria-label':'Language'},[['mr','मराठी'],['hi','हिंदी'],['en','English']].map(([l,name])=>h('button',{key:l,type:'button','data-lang':l,'aria-pressed':l===lang,onClick:()=>setLang(l)},name)))),
 h('section',{className:'intro'},h('p',{className:'tag',id:'tag'},c.tag),h('h1',{id:'title'},c.title),h('p',{id:'intro'},c.intro)),
 h('section',{className:'stats','aria-label':'Guidance coverage'},stat(PROFILES.length,'path-count',c.paths,'paths'),stat(Object.keys(SOURCES).length,'sources-count',c.sources,'sources'),stat(3,undefined,c.languages,'languages')),
 h('section',{className:'card impact'},h('h2',{id:'impact-title'},c['impact-title']),h('p',{id:'impact-status'},valid?c.reported+snapshot.period:c['impact-status']),h('div',{id:'impact-stats',className:'stats',hidden:!valid},stat(valid?snapshot.requests:'','total',c.requests,'requests'),stat(valid?snapshot.resolved??'':'','resolved',c['resolved-label'],'resolved-label',!valid||snapshot.resolved===null,'resolved-card')),h('p',{className:'smallprint',id:'privacy'},c.privacy)),
 h('p',null,h('a',{id:'start',className:'action primary',href:'guide.html?lang='+lang},c.start)),h('footer',null,h('p',{id:'credit'},c.credit),h('p',{id:'owner'},c.owner)));
}
const fallback=document.querySelector('main'),node=document.createElement('main');node.hidden=true;fallback.after(node);
class Boundary extends React.Component {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){if(node.isConnected)node.replaceWith(fallback);fallback.hidden=false;import('./dashboard.mjs')}
 componentDidMount(){if(!this.state.failed){fallback.remove();node.hidden=false;node.dataset.react='dashboard'}}
 render(){return this.state.failed?null:this.props.children}
}
flushSync(()=>createRoot(node).render(h(Boundary,null,h(Dashboard))));
