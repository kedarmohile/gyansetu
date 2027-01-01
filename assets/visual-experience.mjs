// Presentation-only, accessible React visuals using the existing pathway and
// cost models. No network, storage, additional data or inferred eligibility.
const words={
 en:{timeline:'See the journey at a glance',paths:'Explore connected pathways',pathsNote:'Links in the existing guidance and catalog; not admission rules or course equivalencies.',connections:'Referenced in this journey',neighbors:'Other paths in the same category',current:'You are exploring',funding:'Your estimated funding picture',course:'Full course: confirmed aid and remaining cost',firstYear:'First year: confirmed aid and remaining cost',aid:'Confirmed aid',unfunded:'Remaining cost',deposit:'Refundable deposit (additional cash, not included in cost)',noCost:'Enter expenses to see your funding picture.',estimate:'Planning amounts, not loan offers or scholarship guarantees. Confirm timing of aid.',next:'Open phase',progress:'Your progress',check:'Mark completed',pageOnly:'Only for this page visit. Not saved to your profile.'},
 mr:{timeline:'संपूर्ण प्रवास एका नजरेत',paths:'संबंधित मार्ग पहा',pathsNote:'विद्यमान मार्गदर्शन व सूचीतील दुवे; प्रवेशाचे नियम किंवा अभ्यासक्रम समतुल्यता नाही.',connections:'या प्रवासातील दुवे',neighbors:'याच गटातील इतर मार्ग',current:'तुम्ही पाहत असलेला मार्ग',funding:'अंदाजित आर्थिक नियोजन',course:'संपूर्ण अभ्यासक्रम: निश्चित मदत व उर्वरित खर्च',firstYear:'पहिले वर्ष: निश्चित मदत व उर्वरित खर्च',aid:'निश्चित मदत',unfunded:'उर्वरित खर्च',deposit:'परत मिळणारी ठेव (अतिरिक्त रोख, खर्चात समाविष्ट नाही)',noCost:'आर्थिक नियोजन पाहण्यासाठी खर्च भरा.',estimate:'ही नियोजनाची रक्कम आहे; कर्ज किंवा शिष्यवृत्तीची हमी नाही. मदत मिळण्याची वेळ तपासा.',next:'टप्पा उघडा',progress:'तुमची प्रगती',check:'पूर्ण म्हणून चिन्हांकित करा',pageOnly:'फक्त हे पृष्ठ उघडे असताना. प्रोफाइलमध्ये जतन होत नाही.'},
 hi:{timeline:'पूरी यात्रा एक नज़र में',paths:'संबंधित रास्ते देखें',pathsNote:'मौजूदा मार्गदर्शन और सूची के लिंक; प्रवेश नियम या पाठ्यक्रम की समानता नहीं।',connections:'इस यात्रा में बताए रास्ते',neighbors:'इसी श्रेणी के अन्य रास्ते',current:'आप यह रास्ता देख रहे हैं',funding:'आपकी अनुमानित वित्तीय योजना',course:'पूरा पाठ्यक्रम: निश्चित सहायता और शेष खर्च',firstYear:'पहला वर्ष: निश्चित सहायता और शेष खर्च',aid:'निश्चित सहायता',unfunded:'शेष खर्च',deposit:'वापसी योग्य जमा (अतिरिक्त नकद, खर्च में शामिल नहीं)',noCost:'वित्तीय योजना देखने के लिए खर्च भरें।',estimate:'ये नियोजन की राशियाँ हैं, ऋण या छात्रवृत्ति की गारंटी नहीं। सहायता मिलने का समय जाँचें।',next:'चरण खोलें',progress:'आपकी प्रगति',check:'पूर्ण चिह्नित करें',pageOnly:'केवल इस पृष्ठ की वर्तमान यात्रा के लिए। प्रोफ़ाइल में सुरक्षित नहीं होगा।'}
};
const cleanLang=lang=>Object.hasOwn(words,lang)?lang:'mr';
const local=(label,lang)=>typeof label==='string'?label:(label?.[lang]||label?.en||'');
const idOf=node=>node?.profileId||node?.id;
const href=(id,lang)=>'./index.html?'+new URLSearchParams({path:id,lang}).toString();
function find(nodes,id,parents=[]){
 for(const node of nodes){if(idOf(node)===id)return {node,parents};if(node.children){const found=find(node.children,id,[...parents,node]);if(found)return found}}
 return null;
}
function routeId(route){
 try{const u=new URL(route.url,'https://gyansetuindia.org/journeys/index.html');if(u.origin!=='https://gyansetuindia.org'||u.pathname!=='/journeys/index.html')return null;return u.searchParams.get('path')}catch{return null}
}
// Keep links authoritative: cross-links must be present in the tree; siblings
// are explicitly labelled as taxonomy rather than progression requirements.
export function connectionModel(tree,path,lang,phases=[]){
 lang=cleanLang(lang);const found=find(tree,path);if(!found)return null;
 const {node,parents}=found,seen=new Set([path]),linked=[],peers=[];
 const push=(list,n)=>{const id=idOf(n);if(!id||seen.has(id))return;const label=local(n.label,lang);if(!label)return;seen.add(id);list.push({id,label,href:href(id,lang)})};
 for(const p of phases)for(const route of p.step?.routes||[]){const id=routeId(route);if(id)push(linked,find(tree,id)?.node)}
 for(const n of (node.children||parents.at(-1)?.children||[]))push(peers,n);
 // A sole child still has an accessible parent category link.
 if(!peers.length&&parents.length)push(peers,parents.at(-1));
 return {current:local(node.label,lang),linked,peers,lang};
}
export function fundingModel(r){
 if(!r||!r.first||!Array.isArray(r.years))return null;
 const make=(gross,net)=>Number.isFinite(gross)&&Number.isFinite(net)&&gross>=net&&net>=0?{gross,net,aid:gross-net}:null;
 const first=make(r.first.gross,r.first.net),course=make(r.gross,r.total);
 if(!first||!course||!Number.isFinite(r.deposit)||r.deposit<0)return null;
 return {first,course,deposit:r.deposit};
}
export function percent(part,total){return Number.isFinite(part)&&Number.isFinite(total)&&total>0?Math.min(100,Math.max(0,part/total*100)):0}
export function visualComponents(React){
 const h=React.createElement;
 function Timeline({phases,lang,onJump}){
  const t=words[cleanLang(lang)];if(!phases.length)return null;
  return h('nav',{className:'gs-visual gs-timeline','aria-label':t.timeline,'data-visual':'timeline'},
   h('h3',null,t.timeline),
   h('ol',null,...phases.map((phase,i)=>h('li',{key:i},h('button',{type:'button',onClick:()=>onJump(i),'aria-label':t.next+': '+phase.title},h('span',{className:'gs-phase-index','aria-hidden':true},String(i+1).padStart(2,'0')),h('span',null,phase.title))))));
 }
 function Connections({model}){
  if(!model||!model.linked.length&&!model.peers.length)return null;
  const t=words[model.lang],cluster=(items,label,key)=>items.length?h('section',{className:'gs-connection-cluster',key},h('h4',null,label),h('ul',null,...items.map(it=>h('li',{key:it.id},h('a',{href:it.href},it.label,h('span',{'aria-hidden':true},'↗')))))):null;
  return h('section',{className:'gs-visual gs-constellation','data-visual':'connections'},
    h('h3',null,t.paths),h('p',{className:'gs-visual-note'},t.pathsNote),
    h('div',{className:'gs-constellation-hub'},h('small',null,t.current),h('strong',null,model.current)),
    h('div',{className:'gs-connection-grid'},cluster(model.linked,t.connections,'linked'),cluster(model.peers,t.neighbors,'peers')));
 }
 function Funding({result,lang}){
  const t=words[cleanLang(lang)],m=fundingModel(result);if(!m)return null;
  const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
  function bar(row,label,key){
   if(!row.gross)return h('div',{key,className:'gs-visual-note'},label+': '+money(0));
   return h('div',{key,className:'gs-funding-row'},h('h4',null,label+' · '+money(row.gross)),
     h('div',{className:'gs-funding-bar','aria-hidden':true},
      h('div',{className:'gs-funding-aid',style:{width:percent(row.aid,row.gross)+'%'}}),h('div',{className:'gs-funding-net',style:{width:percent(row.net,row.gross)+'%'}})),
     h('dl',null,h('div',null,h('dt',null,t.aid),h('dd',null,money(row.aid))),h('div',null,h('dt',null,t.unfunded),h('dd',null,money(row.net)))));
  }
  return h('section',{className:'gs-visual gs-funding','data-visual':'funding'},
   h('h3',null,t.funding),m.course.gross?null:h('p',null,t.noCost),
   bar(m.first,t.firstYear,'first'),bar(m.course,t.course,'course'),
   h('p',{className:'gs-visual-deposit'},t.deposit+': '+money(m.deposit)),
   h('p',{className:'gs-visual-note'},t.estimate));
 }
 function ProgressSummary({lang,done,total}){
  const t=words[cleanLang(lang)];return h('div',{className:'gs-visual gs-progress','data-visual':'progress'},h('strong',null,t.progress+': '+done+' / '+total),h('progress',{value:done,max:total,'aria-label':t.progress}),h('p',{className:'gs-visual-note'},t.pageOnly));
 }
 function ProgressCheck({lang,checked,onChange,label}){
  const t=words[cleanLang(lang)];return h('label',{className:'gs-progress-check'},h('input',{type:'checkbox',checked,onChange:e=>onChange(e.target.checked),'aria-label':t.check+': '+label}),t.check);
 }
 return {Timeline,Connections,Funding,ProgressSummary,ProgressCheck};
}
