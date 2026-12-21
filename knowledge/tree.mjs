// A presentation-only hierarchy. The catalog remains the authoritative set of pathways.
import {GROUPS,PROFILES} from './catalog.mjs';
const labels=(mr,hi,en)=>({mr,hi,en});
const sub=(id,label,profiles)=>({id,label,profiles});
export const SUBGROUPS={
  careers:[
    sub('health',labels('आरोग्य व जीवनविज्ञान','स्वास्थ्य और जीवन विज्ञान','Health & life sciences'),['doctor','nurse','veterinary','scientist']),
    sub('engineering-research',labels('अभियांत्रिकी, रचना व संशोधन','इंजीनियरिंग, डिज़ाइन और शोध','Engineering, design & research'),['engineer','architecture-design','professor','phd']),
    sub('government-law',labels('शासन, कायदा व संरक्षण','शासन, कानून और रक्षा','Government, law & defence'),['collector-professor','collector','law','military']),
    sub('transport',labels('विमानसेवा व सागरी क्षेत्र','विमानन और समुद्री क्षेत्र','Aviation & maritime'),['pilot','cabin-crew','merchant-navy']),
    sub('hospitality-business',labels('व्यवसाय, आदरातिथ्य व पर्यटन','व्यवसाय, आतिथ्य और पर्यटन','Business, hospitality & tourism'),['ca','hotel','tourism','adventure-career','chef','events'])
  ],
  exams:[
    sub('admissions',labels('प्रवेश परीक्षा','प्रवेश परीक्षाएँ','Entrance exams'),['jee','neet','mhtcet','cuet','iit','iim']),
    sub('public-jobs',labels('सरकारी व बँक भरती','सरकारी और बैंक भर्ती','Government & bank recruitment'),['upsc','mpsc','ssc','bank','railway','police','defence']),
    sub('research-exams',labels('संशोधन व अध्यापन परीक्षा','शोध और अध्यापन परीक्षाएँ','Research & teaching exams'),['net'])
  ]
};
const leaf=p=>({id:'profile-'+p.id,profileId:p.id,kind:'leaf',label:p.label});
export function buildTree(groups=GROUPS,profiles=PROFILES){
  return groups.map(g=>{
    const members=profiles.filter(p=>p.group===g.id);
    const children=[],used=new Set();
    for(const s of SUBGROUPS[g.id]||[]){
      const nodes=s.profiles.map(id=>members.find(p=>p.id===id)).filter(p=>p&&!used.has(p.id)).map(p=>{used.add(p.id);return leaf(p)});
      if(nodes.length)children.push({id:'sub-'+g.id+'-'+s.id,kind:'branch',label:s.label,children:nodes});
    }
    // New catalog entries never disappear when the tree taxonomy is not yet updated.
    children.push(...members.filter(p=>!used.has(p.id)).map(leaf));
    return {id:'group-'+g.id,kind:'branch',label:g.label,children};
  });
}
export function pathForProfile(tree,profileId){
  function walk(nodes,path=[]){for(const node of nodes){const next=[...path,node];if(node.kind==='leaf'&&node.profileId===profileId)return next;if(node.children){const match=walk(node.children,next);if(match)return match}}return null}
  return walk(tree)||[];
}
export function leafCount(node){return node.kind==='leaf'?1:node.children.reduce((total,child)=>total+leafCount(child),0)}

// Expand each original pathway into its own navigable preview tree.
import {SOURCES} from './sources.mjs';
const viewLabels={
 overview:labels('ओळख','परिचय','Overview'),
 regional:labels('परिसरातील महाविद्यालये व प्रवेश माहिती','क्षेत्रीय कॉलेज और प्रवेश जानकारी','Regional colleges & admission evidence'),
 scholarships:labels('शिष्यवृत्ती व शुल्क मदत शोधा','छात्रवृत्ति और शुल्क सहायता खोजें','Scholarship & fee-support finder'),
 fundcompare:labels('शिक्षणासाठी आर्थिक मदतीची तुलना','शिक्षा वित्त सहायता की तुलना','Education funding comparison'),
 study:labels('माझ्यासाठी पर्याय शोधा','मेरे लिए विकल्प खोजें','Find options for me'),
 plan:labels('कृती आराखडा','कार्य योजना','Action plan'),
 step:labels('आजचे पहिले पाऊल','आज का पहला कदम','First step today'),
 prepare:labels('तयारी व पात्रता','तैयारी और पात्रता','Preparation & eligibility'),
 process:labels('पुढील प्रक्रिया','आगे की प्रक्रिया','Application / practical route'),
 docs:labels('कागदपत्रे व तपासणी यादी','दस्तावेज़ और जाँच सूची','Documents & checklist'),
 sources:labels('अधिकृत माहिती व संदर्भ','आधिकारिक जानकारी और स्रोत','Official documents & references'),
 help:labels('वैयक्तिक मदत','व्यक्तिगत सहायता','Request personalized help')
};
export const contentId=(profileId,view,sourceId=null)=>'content-'+profileId+'-'+view+(sourceId?'-'+sourceId:'');
const content=(p,view)=>({id:contentId(p.id,view),kind:'content',profileId:p.id,view,label:viewLabels[view]});
const section=(p,view,children)=>({id:contentId(p.id,view),kind:'section',profileId:p.id,view,label:viewLabels[view],children});
export function buildPreviewTree(groups=GROUPS,profiles=PROFILES){
 const base=buildTree(groups,profiles),byId=new Map(profiles.map(p=>[p.id,p]));
 return base.map(function expand(n){
  if(n.kind!=='leaf')return {...n,children:n.children.map(expand)};
  const p=byId.get(n.profileId);
  const refs=[...new Set(p.sources)].filter(id=>SOURCES[id]).map(id=>({id:contentId(p.id,'source',id),kind:'content',profileId:p.id,view:'source',sourceId:id,label:labels(SOURCES[id].name,SOURCES[id].name,SOURCES[id].name)}));
  return {...n,kind:'profile',view:'overview',children:[
   content(p,'overview'),
   ...(p.group==='study'?[content(p,'study')]:[]),
   ...(p.id==='college'?[content(p,'regional')]:[]),
   ...(p.id==='scholarship'?[content(p,'scholarships')]:[]),
   ...(['funding','abroad'].includes(p.id)?[content(p,'fundcompare')]:[]),
   section(p,'plan',['step','prepare','process','docs'].map(v=>content(p,v))),
   section(p,'sources',refs),
   content(p,'help')
  ]};
 });
}
export function pathForNode(tree,nodeId){
 function walk(nodes,path=[]){for(const node of nodes){const next=[...path,node];if(node.id===nodeId)return next;if(node.children){const match=walk(node.children,next);if(match)return match}}return null}
 return walk(tree)||[];
}
export function pathwayCount(node){
 if(node.kind==='profile')return 1;
 if(node.kind==='content'||node.kind==='section')return 0;
 return (node.children||[]).reduce((n,x)=>n+pathwayCount(x),0);
}
