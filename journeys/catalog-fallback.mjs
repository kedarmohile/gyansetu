import {PROFILES} from '../knowledge/catalog.mjs';
import {roadmapFor} from '../knowledge/roadmaps.mjs';
import {SOURCES} from '../knowledge/sources.mjs';
const langs=['en','mr','hi'];
const tr=(en,mr,hi)=>({en,mr,hi});
const localized=fn=>Object.fromEntries(langs.map(l=>[l,fn(l)]));
const cost=tr('Compare official fees and free alternatives, travel, materials, internet, accommodation and meals where needed. Ask for a written total before paying.','अधिकृत शुल्क, मोफत पर्याय, प्रवास, साहित्य, इंटरनेट आणि आवश्यक असल्यास राहणे व जेवण यांची तुलना करा. पैसे देण्यापूर्वी लेखी एकूण खर्च मागा.','आधिकारिक शुल्क, मुफ्त विकल्प, यात्रा, सामग्री, इंटरनेट और जरूरत होने पर आवास व भोजन की तुलना करें। भुगतान से पहले लिखित कुल खर्च माँगें।');
const next=tr('Review your progress against the official requirements; compare further training, related roles and a lower-cost alternative.','अधिकृत अटींनुसार प्रगती तपासा; पुढील प्रशिक्षण, संबंधित भूमिका व कमी खर्चाचा पर्याय तुलना करा.','आधिकारिक आवश्यकताओं के अनुसार प्रगति देखें; आगे का प्रशिक्षण, संबंधित भूमिकाएँ और कम खर्च वाला विकल्प तुलना करें।');
const names=[tr('Before you begin','सुरुवातीपूर्वी','शुरू करने से पहले'),tr('First action','पहिली कृती','पहला कदम'),tr('Entry and application','प्रवेश व अर्ज','प्रवेश और आवेदन'),tr('Plan expenses','खर्च नियोजन','खर्च की योजना'),tr('Documents and progress','कागदपत्रे व प्रगती','दस्तावेज और प्रगति'),tr('Next opportunities','पुढील संधी','आगे के अवसर')];
export const CATALOG_FALLBACK=Object.fromEntries(PROFILES.map(p=>{
 const r=key=>localized(l=>roadmapFor(p,l)[key]);
 return [p.id,{id:p.id,title:p.label,overview:p.overview,phases:[r('prepare'),p.action,r('process'),cost,r('docs'),next].map((body,i)=>({title:names[i],body})),sources:p.sources.filter(id=>SOURCES[id]).map(id=>({label:SOURCES[id].name,url:SOURCES[id].url})),alternatives:next}];
}));
